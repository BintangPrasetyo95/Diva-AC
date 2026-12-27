<?php

namespace App\Providers;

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
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use League\Flysystem\Filesystem;
use Masbug\Flysystem\GoogleDriveAdapter;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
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

            $client->setHttpClient(self::googleHttpClient());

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
