<?php

namespace App\Providers;

use App\Support\ArchiveIsEncrypted;
use Carbon\CarbonImmutable;
use Google\Client;
use Google\Service\Drive;
use GuzzleHttp\Client as HttpClient;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\Request;
use Illuminate\Routing\UrlGenerator;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use League\Flysystem\Filesystem;
use Masbug\Flysystem\GoogleDriveAdapter;
use Spatie\Backup\Events\BackupZipWasCreated;
use Spatie\Backup\Events\UnhealthyBackupWasFound;
use Throwable;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Here rather than in boot(), so these run before the package's own listener, which sends the mail.
        $this->configureBackups();
    }

    /**
     * Fill the gaps in laravel-backup: a missing Drive folder, and problems that would go unnoticed.
     */
    protected function configureBackups(): void
    {
        Event::listen(function (BackupZipWasCreated $event): void {
            if (! ArchiveIsEncrypted::isConfigured()) {
                backupLogger()->warn(ArchiveIsEncrypted::MESSAGE);
            }

            if (! config('backup.notifications.mail.to')) {
                backupLogger()->warn('BACKUP_NOTIFICATION_EMAIL is empty or invalid, so nobody is emailed when a backup fails.');
            }

            // The package lists this folder before it writes, and Google Drive reports an error for a
            // folder that does not exist, so without this the first backup could never succeed.
            foreach (config('backup.backup.destination.disks') as $disk) {
                try {
                    Storage::disk($disk)->makeDirectory(config('backup.backup.name'));
                } catch (Throwable $e) {
                    report($e); // the backup itself then fails and sends the alert
                }
            }
        });

        // backup:monitor only prints the reasons; log them in case the mail does not arrive.
        Event::listen(function (UnhealthyBackupWasFound $event): void {
            Log::error("[backup] The {$event->backupName} backups on the {$event->diskName} disk are unhealthy.", $event->failureMessages->all());
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureUrls();

        Storage::extend('google', function ($app, $config) {
            $options = [];
            $client = new Client;

            // Not self::, because Laravel runs this closure as part of another class.
            $client->setHttpClient(AppServiceProvider::googleHttpClient());

            $client->setClientId($config['clientId']);
            $client->setClientSecret($config['clientSecret']);
            $client->refreshToken($config['refreshToken']);

            $service = new Drive($client);
            $adapter = new GoogleDriveAdapter($service, $config['folder'] ?? '/', $options);
            $driver = new Filesystem($adapter);

            return new FilesystemAdapter($driver, $adapter);
        });
    }

    /**
     * HTTP client for Google Drive. Certificates are verified (Guzzle's default); if that fails,
     * point curl.cainfo in php.ini at a CA bundle instead of turning verification off.
     * Tests pass a handler to stay off the network.
     */
    public static function googleHttpClient(?callable $handler = null): HttpClient
    {
        return new HttpClient([
            // Force IPv4 to prevent hanging on Windows/certain networks
            'force_ip_resolve' => 'v4',
            'connect_timeout' => 10,
            'handler' => $handler,
        ]);
    }

    /**
     * Keep the request's Host header, which a client can forge, out of emailed links and asset URLs.
     */
    protected function configureUrls(): void
    {
        ResetPassword::createUrlUsing(fn ($user, string $token): string => $this->appUrlGenerator()->route('password.reset', [
            'token' => $token,
            'email' => $user->getEmailForPasswordReset(),
        ]));

        VerifyEmail::createUrlUsing(fn ($user): string => $this->appUrlGenerator()->temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(config('auth.verification.expire', 60)),
            ['id' => $user->getKey(), 'hash' => sha1($user->getEmailForVerification())],
        ));

        // Root-relative, so assets load from whichever address the page was opened on.
        Vite::createAssetPathsUsing(fn (string $path, ?bool $secure = null): string => config('app.asset_url')
            ? asset($path, $secure)
            : '/'.ltrim($path, '/'));
    }

    /**
     * A URL generator rooted at APP_URL. It is separate from the shared one, whose scheme and
     * host follow the current request, so signatures cover the APP_URL form of the link.
     */
    private function appUrlGenerator(): UrlGenerator
    {
        $url = new UrlGenerator(app('router')->getRoutes(), Request::create(config('app.url')));
        $url->useOrigin(config('app.url'));
        $url->setKeyResolver(fn (): string => config('app.key'));

        if (app()->isProduction()) {
            $url->forceScheme('https');
        }

        return $url;
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        if (app()->isProduction()) {
            URL::forceScheme('https');
        }

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
