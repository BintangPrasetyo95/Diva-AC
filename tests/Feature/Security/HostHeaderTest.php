<?php

namespace Tests\Feature\Security;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Vite;
use Tests\TestCase;

class HostHeaderTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['app.url' => 'https://diva.example', 'inertia.ssr.enabled' => false]);
    }

    protected function tearDown(): void
    {
        // Static on the request class, so it would leak into other tests.
        Request::setTrustedHosts([]);

        parent::tearDown();
    }

    public function test_reset_link_uses_app_url_when_the_host_is_forged(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->post('http://evil.example/forgot-password', ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $url = $notification->toMail($user)->actionUrl;

            $this->assertSame(
                'https://diva.example/reset-password/'.$notification->token.'?email='.urlencode($user->email),
                $url,
            );
            $this->get($url)->assertOk();

            return true;
        });
    }

    public function test_verification_link_uses_app_url_and_still_validates(): void
    {
        Notification::fake();
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->post('http://evil.example/email/verification-notification');

        Notification::assertSentTo($user, VerifyEmail::class, function ($notification) use ($user) {
            $url = $notification->toMail($user)->actionUrl;

            $this->assertStringStartsWith('https://diva.example/email/verify/', $url);

            $this->get(str_replace('signature=', 'signature=0', $url))->assertForbidden();
            $this->assertFalse($user->fresh()->hasVerifiedEmail());

            $this->get($url)->assertRedirect();
            $this->assertTrue($user->fresh()->hasVerifiedEmail());

            return true;
        });
    }

    public function test_emailed_links_are_https_in_production_even_if_app_url_is_not(): void
    {
        $this->app['env'] = 'production';
        config(['app.url' => 'http://diva.example']);
        $user = User::factory()->unverified()->create();

        $this->assertStringStartsWith('https://diva.example/reset-password/', (new ResetPassword('token'))->toMail($user)->actionUrl);

        $this->actingAs($user)->get((new VerifyEmail)->toMail($user)->actionUrl)->assertRedirect();
        $this->assertTrue($user->fresh()->hasVerifiedEmail());
    }

    public function test_unknown_hosts_are_rejected_outside_local_and_tests(): void
    {
        $this->app['env'] = 'production';
        config(['app.debug' => false]); // As in production; the debug error page is also very slow to render.

        $this->get('https://diva.example/login')->assertOk();
        $this->get('https://www.diva.example/login')->assertOk();
        $this->get('https://evil.example/login')->assertBadRequest();
        $this->get('https://diva.example.evil.test/login')->assertBadRequest();
    }

    public function test_any_host_is_accepted_in_local_development(): void
    {
        $this->app['env'] = 'local';

        $this->get('http://localhost:8000/login')->assertOk();
        $this->get('http://192.168.1.10:8000/login')->assertOk();
    }

    public function test_asset_urls_do_not_depend_on_the_host(): void
    {
        $public = sys_get_temp_dir().'/diva-vite-'.uniqid();
        File::ensureDirectoryExists($public.'/build');
        File::put($public.'/build/manifest.json', json_encode(['resources/js/app.tsx' => ['file' => 'assets/app-1.js', 'src' => 'resources/js/app.tsx', 'isEntry' => true]]));

        try {
            $this->app->usePublicPath($public);

            $built = Vite::withEntryPoints(['resources/js/app.tsx'])->toHtml();
            $this->assertStringContainsString('src="/build/assets/app-1.js"', $built);

            // A configured CDN still wins, and `npm run dev` still uses the dev server's address.
            config(['app.asset_url' => 'https://cdn.example']);
            url()->useAssetOrigin('https://cdn.example');
            $this->assertStringContainsString('src="https://cdn.example/build/assets/app-1.js"', Vite::withEntryPoints(['resources/js/app.tsx'])->toHtml());

            File::put($public.'/hot', 'http://localhost:5173');
            $this->assertStringContainsString('src="http://localhost:5173/resources/js/app.tsx"', Vite::withEntryPoints(['resources/js/app.tsx'])->toHtml());
        } finally {
            File::deleteDirectory($public);
        }
    }
}
