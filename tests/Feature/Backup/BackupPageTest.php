<?php

namespace Tests\Feature\Backup;

use App\Models\User;
use Illuminate\Console\CacheCommandMutex;
use Illuminate\Console\Command;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Spatie\Backup\Config\Config;
use Tests\TestCase;
use ZipArchive;

class BackupPageTest extends TestCase
{
    use RefreshDatabase;

    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();

        // Nothing here may reach Google Drive or the real files.
        Storage::fake('google');
        $this->dir = storage_path('framework/testing/backup-page');
        File::deleteDirectory($this->dir);
        File::ensureDirectoryExists("{$this->dir}/files");
        File::put("{$this->dir}/files/readme.txt", 'text');

        config([
            'logging.default' => 'null',
            'backup.backup.source.databases' => [],
            'backup.backup.source.files.include' => ["{$this->dir}/files"],
            'backup.backup.source.files.exclude' => [],
            'backup.backup.temporary_directory' => "{$this->dir}/temp",
        ]);
        $this->usePassword('test-password');

        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->dir);

        parent::tearDown();
    }

    private function usePassword(?string $password): void
    {
        config(['backup.backup.password' => $password]);
        $this->app->forgetInstance(Config::class); // the package keeps one parsed copy
        $this->app->forgetScopedInstances();
    }

    private function backUp(string $toastType, string $toastKey): void
    {
        $this->post(route('admin.backups.store'))->assertRedirect(route('admin.backups'));
        $this->get(route('admin.backups'))->assertInertia(fn (Assert $page) => $page
            ->hasFlash('toast.type', $toastType)->hasFlash('toast.key', $toastKey));
    }

    /** @return array<int, string> */
    private function files(): array
    {
        return Storage::disk('google')->allFiles('diva-ac-backups');
    }

    public function test_an_admin_makes_a_backup_sees_it_and_downloads_it_encrypted(): void
    {
        $this->backUp('success', 'bak_done');

        $file = basename($this->files()[0]);
        $this->get(route('admin.backups'))->assertInertia(fn (Assert $page) => $page
            ->component('admin/backups')->missing('backups')
            ->loadDeferredProps(fn (Assert $page) => $page
                ->where('problems', [])
                ->has('backups', 1)
                ->where('backups.0.file', $file)
                ->where('backups.0.size', fn ($size) => $size > 0)));

        $response = $this->get(route('admin.backups.download', $file))->assertOk()->assertDownload("diva-ac-{$file}");
        $zip = new ZipArchive;
        $this->assertTrue($zip->open($response->baseResponse->getFile()->getPathname()));
        $this->assertSame(ZipArchive::EM_AES_256, $zip->statIndex(0)['encryption_method']);
        $zip->close();
    }

    public function test_programs_started_by_the_page_get_the_windows_folder(): void
    {
        [$server, $value] = [$_SERVER, getenv('SystemRoot')];
        $_SERVER = array_filter($_SERVER, fn ($key) => strcasecmp((string) $key, 'SystemRoot') !== 0, ARRAY_FILTER_USE_KEY);
        putenv('SystemRoot=C:\\Windows');

        try {
            $this->backUp('success', 'bak_done');
            $this->assertSame('C:\\Windows', $_SERVER['SystemRoot'] ?? null);
        } finally {
            $_SERVER = $server;
            putenv($value === false ? 'SystemRoot' : "SystemRoot={$value}");
        }
    }

    public function test_the_newest_backup_is_first(): void
    {
        foreach (['2026-01-02-12-00-00', '2026-01-03-12-00-00', '2026-01-01-12-00-00'] as $name) {
            Storage::disk('google')->put("diva-ac-backups/{$name}.zip", 'x');
        }

        $this->get(route('admin.backups'))->assertInertia(fn (Assert $page) => $page
            ->loadDeferredProps(fn (Assert $page) => $page
                ->where('backups.0.file', '2026-01-03-12-00-00.zip')
                ->where('backups.2.file', '2026-01-01-12-00-00.zip')));
    }

    public function test_a_backup_without_a_password_cannot_be_downloaded(): void
    {
        $this->usePassword(null);
        $this->backUp('success', 'bak_done');
        $this->usePassword('set-later');

        $this->get(route('admin.backups.download', basename($this->files()[0])))->assertRedirect(route('admin.backups'));
        $this->get(route('admin.backups'))->assertInertia(fn (Assert $page) => $page->where('downloadError', 'unencrypted'));
    }

    public function test_only_files_in_the_backup_folder_can_be_downloaded(): void
    {
        Storage::disk('google')->put('gallery/1.zip', 'x');

        foreach (['1.zip', '../gallery/1.zip', '..%2Fgallery%2F1.zip', 'readme.txt'] as $file) {
            $this->get("/admin/backups/{$file}")->assertNotFound();
        }
    }

    public function test_no_second_backup_starts_while_one_is_running(): void
    {
        $this->assertTrue(app(CacheCommandMutex::class)->create($this->command())); // as the daily backup does

        $this->backUp('error', 'bak_busy');
        $this->assertSame([], $this->files());

        app(CacheCommandMutex::class)->forget($this->command());
        $this->backUp('success', 'bak_done');
    }

    public function test_a_failed_backup_is_reported_and_does_not_block_the_next_one(): void
    {
        config(['backup.backup.source.databases' => ['missing']]);
        $this->app->forgetInstance(Config::class);

        $this->backUp('error', 'bak_failed');

        $this->assertSame([], $this->files());
        $this->assertFalse(app(CacheCommandMutex::class)->exists($this->command()));
    }

    /** Has the name that the lock is made of. */
    private function command(): Command
    {
        return new class extends Command
        {
            protected $name = 'backup:run';
        };
    }

    public function test_the_page_opens_when_google_drive_does_not_answer(): void
    {
        Storage::shouldReceive('disk')->with('google')->andThrow(new RuntimeException('invalid_grant'));
        Cache::flush();

        $this->get(route('admin.backups'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->loadDeferredProps(fn (Assert $page) => $page
                ->where('backups', null)
                ->where('problems', [['problem' => 'drive']])));

        $this->get(route('admin.backups.download', '2026-01-01-12-00-00.zip'))->assertRedirect(route('admin.backups'));
    }
}
