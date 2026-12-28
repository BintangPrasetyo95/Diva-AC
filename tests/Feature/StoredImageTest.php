<?php

namespace Tests\Feature;

use App\Models\GalleryItem;
use App\Models\ServiceItem;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Mockery\MockInterface;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** Uploaded images are removed with (or replaced in) the record that used them. */
class StoredImageTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    // 1x1 transparent PNG
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('google');
        Storage::fake('public');
        Storage::fake('local');
        $this->actingAs($this->makeAdmin());
    }

    private function onDrive(string $path): string
    {
        Storage::disk('google')->put($path, base64_decode(self::PNG));

        return "google:{$path}";
    }

    private function png(string $name = 'new.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, base64_decode(self::PNG));
    }

    private function service(string $slug, ?string $image): ServiceItem
    {
        return ServiceItem::create(['slug' => $slug, ...$this->texts(), 'image' => $image]);
    }

    private function texts(): array
    {
        return [
            'title_id' => 'Cuci AC',
            'title_en' => 'AC Cleaning',
            'description_id' => 'Bersih',
            'description_en' => 'Clean',
            'icon' => 'Wind',
            'is_active' => true,
        ];
    }

    private function saveServices(array $services)
    {
        return $this->patch(route('services.settings.update'), ['services' => $services]);
    }

    /** Make the google disk misbehave. Storage::set() keeps the real one from ever being built. */
    private function brokenDrive(callable $expectations): void
    {
        Storage::set('google', $this->mock(FilesystemAdapter::class, $expectations));
    }

    public function test_deleting_a_gallery_item_removes_the_drive_file_and_the_public_copy(): void
    {
        $item = GalleryItem::create(['image_path' => $this->onDrive('gallery/a.png')]);
        $url = route('drive.image', ['path' => 'gallery/a.png']);
        $this->get($url)->assertOk();
        $this->assertNotEmpty(Storage::disk('local')->allFiles('drive-cache'));

        $this->delete(route('admin.gallery.destroy', $item->id))->assertSessionHas('success');

        $this->assertSoftDeleted($item);
        Storage::disk('google')->assertMissing('gallery/a.png');
        $this->assertEmpty(Storage::disk('local')->allFiles('drive-cache'));
        $this->get($url)->assertNotFound();
    }

    public function test_a_gallery_image_from_before_google_drive_is_still_removed(): void
    {
        Storage::disk('public')->put('gallery/old.png', 'x');
        $item = GalleryItem::create(['image_path' => 'gallery/old.png']);

        $this->delete(route('admin.gallery.destroy', $item->id));

        Storage::disk('public')->assertMissing('gallery/old.png');
    }

    public function test_a_drive_failure_is_logged_and_does_not_block_deleting(): void
    {
        $failures = [
            fn (MockInterface $disk) => $disk->shouldReceive('exists')->andThrow(new \RuntimeException('Drive is down')),
            // The Drive disk does not throw when a delete is refused.
            fn (MockInterface $disk) => $disk->shouldReceive(['exists' => true, 'delete' => false]),
        ];

        foreach ($failures as $failure) {
            $item = GalleryItem::create(['image_path' => $this->onDrive('gallery/a.png')]);
            $this->get(route('drive.image', ['path' => 'gallery/a.png']))->assertOk();
            $this->brokenDrive($failure);
            Log::shouldReceive('error')->once()->withArgs(fn (string $message) => str_contains($message, 'gallery/a.png'));

            $this->delete(route('admin.gallery.destroy', $item->id))->assertSessionHas('success');

            $this->assertSoftDeleted($item);
            $this->assertEmpty(Storage::disk('local')->allFiles('drive-cache'));
            Storage::fake('google');
        }
    }

    public function test_an_image_that_another_record_uses_is_kept(): void
    {
        $path = $this->onDrive('gallery/shared.png');
        $item = GalleryItem::create(['image_path' => $path]);
        $other = GalleryItem::create(['image_path' => $path]);
        $service = $this->service('cuci', $path);
        $part = $this->makeSparepart('Filter', 1, ['image' => $path]);
        $settings = StoreSetting::create(['name' => 'Diva', 'logo_path' => $path]);

        $this->delete(route('admin.gallery.destroy', $item->id));

        foreach ([$other, $service, $part, $settings] as $user) {
            Storage::disk('google')->assertExists('gallery/shared.png');
            $user->delete();
        }

        foreach ([$part, $settings] as $deleted) {
            $deleted->forceDelete();
        }

        $last = GalleryItem::create(['image_path' => $path]);
        $this->delete(route('admin.gallery.destroy', $last->id));
        Storage::disk('google')->assertMissing('gallery/shared.png');
    }

    public function test_only_uploaded_images_can_be_deleted(): void
    {
        foreach (['backups/db.zip', 'gallery/../backups/db.zip'] as $path) {
            Storage::disk('google')->put('backups/db.zip', 'x');
            $item = GalleryItem::create(['image_path' => "google:{$path}"]);

            $this->delete(route('admin.gallery.destroy', $item->id))->assertSessionHas('success');

            Storage::disk('google')->assertExists('backups/db.zip');
        }
    }

    public function test_the_image_of_a_deleted_part_or_setting_is_kept_because_those_can_be_restored(): void
    {
        $records = [
            'spareparts/part.png' => fn (string $path) => $this->makeSparepart('Filter', 1, ['image' => $path]),
            'branding/logo.png' => fn (string $path) => StoreSetting::create(['name' => 'Diva', 'logo_path' => $path]),
        ];

        foreach ($records as $file => $create) {
            $path = $this->onDrive($file);
            $create($path)->delete();
            $item = GalleryItem::create(['image_path' => $path]);

            $this->delete(route('admin.gallery.destroy', $item->id));

            Storage::disk('google')->assertExists($file);
        }
    }

    /** Google Drive would delete the folder with everything in it. */
    public function test_a_whole_folder_can_never_be_deleted(): void
    {
        $this->brokenDrive(function (MockInterface $disk) {
            $disk->shouldReceive('exists')->andReturn(true);
            $disk->shouldNotReceive('delete');
        });

        foreach (['gallery', 'gallery/', 'gallery/.', 'gallery//'] as $path) {
            $item = GalleryItem::create(['image_path' => "google:{$path}"]);

            $this->delete(route('admin.gallery.destroy', $item->id))->assertSessionHas('success');
        }
    }

    public function test_replacing_a_service_image_uploads_once_and_removes_the_old_one(): void
    {
        $service = $this->service('cuci', $this->onDrive('services/old.png'));

        $this->saveServices([['id' => $service->id, ...$this->texts(), 'image' => 'google:services/old.png', 'image_file' => $this->png()]])
            ->assertSessionHasNoErrors();

        $files = Storage::disk('google')->allFiles('services');
        $this->assertCount(1, $files);
        $this->assertSame("google:{$files[0]}", $service->fresh()->image);
        $this->assertNotSame('services/old.png', $files[0]);
    }

    public function test_removing_a_service_removes_its_image_and_its_name_can_be_used_again(): void
    {
        $this->service('ac-cleaning', $this->onDrive('services/old.png'));

        $this->saveServices([['id' => 'new-1', ...$this->texts(), 'image_file' => $this->png()]])->assertSessionHasNoErrors();

        Storage::disk('google')->assertMissing('services/old.png');
        $this->assertSame('ac-cleaning-1', ServiceItem::sole()->slug);
        Storage::disk('google')->assertExists(substr(ServiceItem::sole()->image, 7));
    }

    public function test_the_image_path_of_a_service_cannot_be_set_by_the_request(): void
    {
        $service = $this->service('cuci', $this->onDrive('services/mine.png'));
        $this->onDrive('spareparts/other.png');

        $this->saveServices([['id' => $service->id, ...$this->texts(), 'image' => 'google:spareparts/other.png']])->assertSessionHasNoErrors();

        $this->assertSame('google:services/mine.png', $service->fresh()->image);
        Storage::disk('google')->assertExists('services/mine.png');
    }

    public function test_service_images_are_validated(): void
    {
        $service = $this->service('cuci', $this->onDrive('services/mine.png'));

        foreach ([UploadedFile::fake()->create('evil.php', 10, 'text/x-php'), UploadedFile::fake()->create('big.png', 5121, 'image/png'), 'text'] as $file) {
            $this->saveServices([['id' => $service->id, ...$this->texts(), 'image_file' => $file]])
                ->assertSessionHasErrors('services.0.image_file');
        }

        $this->assertSame(['services/mine.png'], Storage::disk('google')->allFiles('services'));
    }

    public function test_a_failed_upload_keeps_the_old_image(): void
    {
        $image = $this->onDrive('spareparts/old.png');
        $part = $this->makeSparepart('Filter', 1, ['image' => $image]);
        $service = $this->service('cuci', 'google:services/old.png');
        // The Drive disk returns false instead of throwing when a write fails.
        $this->brokenDrive(fn (MockInterface $disk) => $disk->shouldReceive('putFileAs')->andReturn(false)->shouldNotReceive('delete'));

        $this->put(route('inventory.update', $part), [
            'nama_sparepart' => 'Filter',
            'tipe_sparepart' => 'General',
            'harga_sparepart' => 1000,
            'stock_sparepart' => 1,
            'is_public' => true,
            'image_file' => $this->png(),
        ])->assertSessionHasErrors('image');
        $this->saveServices([['id' => $service->id, ...$this->texts(), 'image_file' => $this->png()]])->assertSessionHasErrors('image');

        $this->assertSame($image, Sparepart::sole()->image);
        $this->assertSame('google:services/old.png', $service->fresh()->image);
    }

    public function test_replacing_a_part_image_and_the_logo_removes_the_old_ones(): void
    {
        $part = $this->makeSparepart('Filter', 1, ['image' => $this->onDrive('spareparts/old.png')]);
        $settings = StoreSetting::create(['name' => 'Diva', 'logo_path' => $this->onDrive('branding/old.png')]);

        $this->put(route('inventory.update', $part), [
            'nama_sparepart' => 'Filter',
            'tipe_sparepart' => 'General',
            'harga_sparepart' => 1000,
            'stock_sparepart' => 1,
            'is_public' => true,
            'image_file' => $this->png(),
        ])->assertSessionHasNoErrors();
        $this->patch(route('workshop.settings.update'), ['name' => 'Diva', 'opening_hours' => ['Monday' => ['open' => '08:00', 'close' => '17:00']], 'logo' => $this->png()])
            ->assertSessionHasNoErrors();

        Storage::disk('google')->assertMissing(['spareparts/old.png', 'branding/old.png']);
        Storage::disk('google')->assertExists([substr($part->fresh()->image, 7), substr($settings->fresh()->logo_path, 7)]);
    }
}
