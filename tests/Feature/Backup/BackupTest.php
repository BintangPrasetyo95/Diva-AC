<?php

namespace Tests\Feature\Backup;

use App\Support\ArchiveIsEncrypted;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Spatie\Backup\Config\Config;
use Spatie\Backup\Events\BackupHasFailed;
use Tests\TestCase;
use ZipArchive;

class BackupTest extends TestCase
{
    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();

        // Nothing here may reach Google Drive, the database or the real files.
        Storage::fake('google');
        config(['logging.default' => 'null']);
        $this->dir = storage_path('framework/testing/backup-source');
        File::deleteDirectory($this->dir);
        File::ensureDirectoryExists("{$this->dir}/files/gallery/empty");
        File::put("{$this->dir}/files/gallery/photo.jpg", 'photo');
        File::put("{$this->dir}/files/readme.txt", 'text');

        $this->configure([
            'backup.source.databases' => [],
            'backup.source.files.include' => ["{$this->dir}/files"],
            'backup.source.files.exclude' => [],
            'backup.temporary_directory' => "{$this->dir}/temp",
            'backup.password' => 'test-password',
            'notifications.mail.to' => 'owner@example.test',
        ]);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->dir);

        parent::tearDown();
    }

    /** @param array<string, mixed> $settings */
    private function configure(array $settings): void
    {
        foreach ($settings as $key => $value) {
            config(["backup.{$key}" => $value]);
        }

        // The package keeps one parsed copy of its configuration.
        app()->forgetInstance(Config::class);
    }

    /** @return array<int, string> "recipient: subject" of every mail that was sent */
    private function sentMails(): array
    {
        return Mail::mailer('array')->getSymfonyTransport()->messages()
            ->map(fn ($sent) => $sent->getEnvelope()->getRecipients()[0]->getAddress().': '.$sent->getOriginalMessage()->getSubject())
            ->all();
    }

    private function putBackup(string $folder, int $daysOld): string
    {
        $path = "{$folder}/".now()->subDays($daysOld)->format('Y-m-d-H-i-s').'.zip';
        Storage::disk('google')->put($path, 'zip');

        return $path;
    }

    /** @return array<string, array{?string, mixed}> */
    public static function addresses(): array
    {
        return [
            'valid' => ['owner@example.test', 'owner@example.test'],
            'empty' => ['', []],
            'mistyped' => ['owner@', []],
            'missing' => [null, []],
        ];
    }

    #[DataProvider('addresses')]
    public function test_alert_address_comes_from_the_environment_and_never_breaks_the_package(?string $value, mixed $expected): void
    {
        $key = 'BACKUP_NOTIFICATION_EMAIL';
        [$env, $server, $process] = [$_ENV[$key] ?? null, $_SERVER[$key] ?? null, getenv($key)];
        unset($_ENV[$key], $_SERVER[$key]);
        putenv($key);

        if ($value !== null) {
            $_ENV[$key] = $_SERVER[$key] = $value;
        }

        try {
            $config = require config_path('backup.php');
        } finally {
            unset($_ENV[$key], $_SERVER[$key]);
            $env === null ?: $_ENV[$key] = $env;
            $server === null ?: $_SERVER[$key] = $server;
            $process === false ?: putenv("{$key}={$process}");
        }

        $this->assertSame($expected, $config['notifications']['mail']['to']);
        $this->assertSame($expected, Config::fromArray($config)->notifications->mail->to);
    }

    public function test_backup_succeeds_encrypted_and_sends_no_mail(): void
    {
        $this->artisan('backup:run')->assertSuccessful();

        $files = Storage::disk('google')->allFiles();
        $this->assertCount(1, $files);
        $this->assertStringStartsWith('diva-ac-backups/', $files[0]);

        $zip = new ZipArchive;
        $zip->open(Storage::disk('google')->path($files[0]));
        $names = array_map(fn (int $i): array => $zip->statIndex($i), range(0, $zip->numFiles - 1));
        $photo = collect($names)->first(fn (array $entry): bool => str_ends_with($entry['name'], 'photo.jpg'));
        $this->assertSame(ZipArchive::EM_AES_256, $photo['encryption_method']);
        $zip->close();

        $this->assertSame([], $this->sentMails());
    }

    public function test_backup_without_password_or_address_still_runs_but_warns(): void
    {
        $this->configure(['backup.password' => '', 'notifications.mail.to' => []]);
        Log::spy();

        $this->artisan('backup:run')
            ->expectsOutputToContain('NOT encrypted')
            ->expectsOutputToContain('nobody is emailed')
            ->assertSuccessful();

        $this->assertCount(1, Storage::disk('google')->allFiles('diva-ac-backups'));
        Log::shouldHaveReceived('log')->with('warning', '[backup] '.ArchiveIsEncrypted::MESSAGE)->once();
    }

    public function test_failed_backup_is_mailed(): void
    {
        event(new BackupHasFailed(new RuntimeException('disk full')));

        $this->assertCount(1, $this->sentMails());
        $this->assertStringStartsWith('owner@example.test: ', $this->sentMails()[0]);
    }

    #[DataProvider('commands')]
    public function test_unreachable_drive_is_logged_and_mailed(string $command): void
    {
        // What an expired or revoked Google token looks like: the disk cannot even be created.
        Storage::forgetDisk('google');
        Storage::extend('google', fn () => throw new RuntimeException('token revoked'));
        config(['filesystems.disks.google' => ['driver' => 'google']]);
        $logged = [];
        Log::listen(function ($log) use (&$logged): void {
            $logged[] = $log->level.' '.$log->message.json_encode($log->context);
        });

        $this->artisan($command)->assertFailed();

        $this->assertCount(1, $this->sentMails());
        $this->assertNotEmpty(preg_grep('/^error \[backup\].*token revoked/s', $logged));
    }

    /** @return array<string, array{string}> */
    public static function commands(): array
    {
        return ['run' => ['backup:run'], 'clean' => ['backup:clean'], 'monitor' => ['backup:monitor']];
    }

    public function test_failed_backup_without_an_address_is_not_mailed_and_does_not_throw(): void
    {
        $this->configure(['notifications.mail.to' => []]);

        event(new BackupHasFailed(new RuntimeException('disk full')));

        $this->assertSame([], $this->sentMails());
    }

    public function test_failed_backup_reaches_the_log_when_the_mailer_is_broken(): void
    {
        $this->breakMailer();
        Exceptions::fake();
        Log::spy();
        $this->configure(['backup.source.databases' => ['no-such-connection']]);

        try {
            $this->artisan('backup:run')->run();
            $this->fail('The broken mailer should have thrown.');
        } catch (RuntimeException $e) {
            $this->assertSame('mail server down', $e->getMessage());
        }

        Log::shouldHaveReceived('log')->withArgs(fn ($level, $message) => $level === 'error' && str_contains($message, 'Backup failed because'))->once();
    }

    public function test_monitor_watches_the_folder_and_disk_that_backups_are_written_to(): void
    {
        $this->assertNotSame('', config('backup.backup.name'));
        $this->assertCount(1, config('backup.monitor_backups'));
        $this->assertSame(config('backup.backup.name'), config('backup.monitor_backups.0.name'));
        $this->assertSame(config('backup.backup.destination.disks'), config('backup.monitor_backups.0.disks'));

        $this->artisan('backup:run')->assertSuccessful();
        $this->artisan('backup:monitor')->assertSuccessful();
        $this->assertSame([], $this->sentMails());

        $this->travel(25)->hours();
        $this->artisan('backup:monitor')->assertFailed();
        $this->assertCount(1, $this->sentMails());
    }

    public function test_monitor_reports_unencrypted_backups(): void
    {
        $this->configure(['backup.password' => null]);
        $this->putBackup('diva-ac-backups', 0);

        $this->artisan('backup:monitor')->expectsOutputToContain('NOT encrypted')->assertFailed();

        $this->assertCount(1, $this->sentMails());
    }

    public function test_unhealthy_backup_reaches_the_log_when_the_mailer_is_broken(): void
    {
        $this->breakMailer();
        Log::spy();

        try {
            $this->artisan('backup:monitor')->run();
            $this->fail('The broken mailer should have thrown.');
        } catch (RuntimeException $e) {
            $this->assertSame('mail server down', $e->getMessage());
        }

        Log::shouldHaveReceived('error')->withArgs(fn ($message) => str_contains($message, 'are unhealthy'))->once();
    }

    private function breakMailer(): void
    {
        Mail::extend('broken', fn () => throw new RuntimeException('mail server down'));
        config(['mail.mailers.broken' => ['transport' => 'broken'], 'mail.default' => 'broken']);
    }

    public function test_cleanup_removes_old_backups_but_never_touches_uploaded_files(): void
    {
        // Named like old backups, so cleanup would delete them if it looked outside its own folder.
        $uploads = array_map(fn (string $folder): string => $this->putBackup($folder, 400), ['gallery', 'spareparts', 'branding', 'services']);
        // The readme promises about 28 days.
        $old = $this->putBackup('diva-ac-backups', 30);
        $recent = $this->putBackup('diva-ac-backups', 27);
        $newest = $this->putBackup('diva-ac-backups', 0);

        $this->artisan('backup:clean')->assertSuccessful();

        Storage::disk('google')->assertExists([...$uploads, $recent, $newest]);
        Storage::disk('google')->assertMissing($old);
    }

    public function test_backup_then_clean_then_monitor_are_scheduled_daily(): void
    {
        $times = [];

        foreach (app(Schedule::class)->events() as $event) {
            if (preg_match('/backup:\w+/', (string) $event->command, $match)) {
                [$minute, $hour] = explode(' ', $event->expression);
                $times[$match[0]] = sprintf('%02d:%02d', $hour, $minute);

                $this->assertStringEndsWith(' * * *', $event->expression);
                $this->assertSame(config('app.timezone'), $event->timezone);
                $this->assertTrue($event->withoutOverlapping);
                $this->assertLessThan(1440, $event->expiresAt);
                // Laravel only reports a failing command that runs in the foreground.
                $this->assertFalse($event->runInBackground);
            }
        }

        asort($times);
        $this->assertSame(['backup:run', 'backup:clean', 'backup:monitor'], array_keys($times));
    }
}
