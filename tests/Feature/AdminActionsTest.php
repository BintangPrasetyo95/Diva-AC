<?php

namespace Tests\Feature;

use App\Actions\SyncSparepartsAction;
use App\Models\Booking;
use App\Models\GalleryItem;
use App\Models\Mobil;
use App\Models\Sparepart;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** The everyday buttons and forms of the admin pages that no other test uses. */
class AdminActionsTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('google');
        $this->admin = $this->makeAdmin();
        $this->actingAs($this->admin);
    }

    private function part(array $attrs = []): array
    {
        return [
            'nama_sparepart' => 'Filter',
            'tipe_sparepart' => 'General',
            'harga_sparepart' => 1000,
            'stock_sparepart' => 5,
            'is_public' => true,
            ...$attrs,
        ];
    }

    public function test_a_service_can_be_marked_paid_and_unpaid(): void
    {
        $service = $this->makeService($this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA'), $this->makeMekanik(), ['total_service' => 150000]);

        $this->patch(route('services.pay', $service), ['is_paid' => true])->assertSessionHasNoErrors();
        $this->assertEquals(150000, $service->fresh()->bayar_service);

        $this->patch(route('services.pay', $service), ['is_paid' => false])->assertSessionHasNoErrors();
        $this->assertEquals(0, $service->fresh()->bayar_service);

        $this->patch(route('services.pay', $service))->assertSessionHasErrors('is_paid');
    }

    public function test_a_service_can_be_deleted(): void
    {
        $service = $this->makeService($this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA'), $this->makeMekanik());

        $this->delete(route('services.destroy', $service))->assertRedirect();

        $this->assertSoftDeleted($service);
    }

    public function test_a_car_can_be_added_and_changed(): void
    {
        $owner = $this->makeCustomer('Andi');
        $payload = ['id_pelanggan' => $owner->id, 'merk' => 'Honda', 'no_polisi' => 'BE 1 AA'];

        $this->post(route('cars.store'), $payload)->assertSessionHasNoErrors();
        $car = Mobil::where('no_polisi', 'BE 1 AA')->firstOrFail();
        $this->assertSame($owner->id, $car->id_pelanggan);

        $this->post(route('cars.store'), $payload)->assertSessionHasErrors('no_polisi');

        // Keeping its own plate is allowed.
        $this->put(route('cars.update', $car), [...$payload, 'merk' => 'Toyota'])->assertSessionHasNoErrors();
        $this->assertSame('Toyota', $car->fresh()->merk);
    }

    public function test_a_car_can_be_added_from_the_customer_page(): void
    {
        $owner = $this->makeCustomer('Andi');

        $this->post(route('customers.mobils.store', $owner->id), ['merk' => 'Honda', 'no_polisi' => 'BE 1 AA'])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('mobil', ['id_pelanggan' => $owner->id, 'no_polisi' => 'BE 1 AA']);
    }

    public function test_deleting_a_customer_also_deletes_their_cars(): void
    {
        $owner = $this->makeCustomer('Andi');
        $car = $this->makeCar($owner, 'BE 1 AA');
        $other = $this->makeCar($this->makeCustomer('Siti'), 'BE 2 BB');

        $this->delete(route('customers.destroy', $owner->id))->assertRedirect();

        $this->assertSoftDeleted($owner);
        $this->assertSoftDeleted($car);
        $this->assertNotSoftDeleted($other);
    }

    public function test_a_part_can_be_added_and_deleted(): void
    {
        $this->post(route('inventory.store'), $this->part())->assertSessionHasNoErrors();
        $part = Sparepart::where('nama_sparepart', 'Filter')->firstOrFail();
        $this->assertSame(5, (int) $part->stock_sparepart);

        $this->delete(route('inventory.destroy', $part))->assertRedirect();
        $this->assertSoftDeleted($part);
    }

    public function test_the_price_and_stock_of_a_part_must_fit_their_columns(): void
    {
        $part = $this->makeSparepart('Old', 1);
        $limits = ['harga_sparepart' => SyncSparepartsAction::MAX_AMOUNT, 'stock_sparepart' => 2147483647];

        foreach ($limits as $field => $max) {
            $this->post(route('inventory.store'), $this->part([$field => $max + 1]))->assertSessionHasErrors($field);
            $this->put(route('inventory.update', $part), $this->part([$field => $max + 1]))->assertSessionHasErrors($field);
        }
        $this->assertSame(['Old'], Sparepart::pluck('nama_sparepart')->all());

        $this->post(route('inventory.store'), $this->part($limits))->assertSessionHasNoErrors();
        $this->put(route('inventory.update', $part), $this->part($limits))->assertSessionHasNoErrors();
        $this->assertSame(2, Sparepart::where('stock_sparepart', 2147483647)->count());
    }

    public function test_the_booking_queue_shows_bookings_and_changes_their_status(): void
    {
        $booking = Booking::create([
            'customer_name' => 'Andi',
            'customer_phone' => '0812',
            'car_model' => 'Avanza',
            'booking_date' => now()->toDateString(),
            'booking_time' => '10:00',
            'service_type' => 'freon',
            'queue_order' => 1,
        ]);

        $this->get(route('admin.booking-queue'))->assertInertia(fn (Assert $page) => $page
            ->component('admin/booking-queue')->has('bookings', 1)->where('bookings.0.id', $booking->id));

        $this->patch(route('admin.booking-queue.status', $booking), ['status' => 'confirmed'])->assertSessionHasNoErrors();
        $this->patch(route('admin.booking-queue.status', $booking), ['status' => 'bogus'])->assertSessionHasErrors('status');
        $this->assertSame('confirmed', $booking->fresh()->status);
    }

    public function test_a_gallery_image_can_be_uploaded_and_renamed(): void
    {
        $this->post(route('admin.gallery.store'), ['image' => UploadedFile::fake()->image('a.png'), 'title' => 'Old'])->assertSessionHasNoErrors();
        $item = GalleryItem::firstOrFail();
        Storage::disk('google')->assertExists(substr($item->image_path, strlen('google:')));

        $this->patch(route('admin.gallery.update', $item->id), ['title' => 'New'])->assertSessionHasNoErrors();
        $this->get(route('admin.gallery'))->assertInertia(fn (Assert $page) => $page
            ->component('admin/gallery')->has('images', 1)->where('images.0.title', 'New'));

        $this->post(route('admin.gallery.store'), ['image' => UploadedFile::fake()->create('a.php', 1)])->assertSessionHasErrors('image');
        $this->assertSame(1, GalleryItem::count());
    }

    public function test_the_landing_services_page_opens(): void
    {
        $this->get(route('services.settings.edit'))->assertInertia(fn (Assert $page) => $page->component('admin/landing-services')->has('services'));
    }

    public function test_the_store_can_be_opened_and_closed(): void
    {
        $this->post(route('store-status.toggle'), ['is_open' => false])->assertSessionHasNoErrors();
        $this->assertSame('closed', Cache::get('store_status_override'));

        $this->post(route('store-status.toggle'), ['is_open' => true])->assertSessionHasNoErrors();
        $this->assertSame('open', Cache::get('store_status_override'));
    }

    public function test_an_admin_can_delete_others_but_not_themselves(): void
    {
        $mechanic = $this->makeMekanik()->user;

        $this->delete(route('admin.users.destroy', $mechanic))->assertSessionHasNoErrors();
        $this->assertSoftDeleted($mechanic);

        $this->delete(route('admin.users.destroy', $this->admin))->assertSessionHasErrors('error');
        $this->assertNotSoftDeleted($this->admin);
    }
}
