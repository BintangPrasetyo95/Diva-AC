<?php

namespace Tests\Feature\Security;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class TrustedProxiesTest extends TestCase
{
    use RefreshDatabase;

    private const PROXY = '10.0.0.5';

    protected function setUp(): void
    {
        parent::setUp();

        config(['app.url' => 'https://diva.example']);
        Route::get('probe', fn (Request $request) => [
            'ip' => $request->ip(),
            'root' => $request->root(),
            'port' => $request->getPort(),
        ]);
    }

    protected function tearDown(): void
    {
        // Static on the request class, so these would leak into other tests.
        Request::setTrustedProxies([], Request::HEADER_X_FORWARDED_FOR);
        Request::setTrustedHosts([]);

        parent::tearDown();
    }

    /** A request that reaches the app over plain http from $from, with the headers a proxy adds. */
    private function forwarded(string $path, string $from = self::PROXY, array $headers = [])
    {
        return $this->call('GET', 'http://diva.example/'.ltrim($path, '/'), server: [
            'REMOTE_ADDR' => $from,
            'HTTP_X_FORWARDED_FOR' => '203.0.113.7',
            'HTTP_X_FORWARDED_PROTO' => 'https',
            'HTTP_X_FORWARDED_PORT' => '443',
            ...$headers,
        ]);
    }

    public function test_no_proxy_is_trusted_by_default(): void
    {
        $this->assertNull(config('trustedproxy.proxies'));

        $this->forwarded('probe')->assertExactJson(['ip' => self::PROXY, 'root' => 'http://diva.example', 'port' => 80]);
    }

    public function test_a_trusted_proxy_sets_the_ip_protocol_and_port(): void
    {
        $https = ['ip' => '203.0.113.7', 'root' => 'https://diva.example', 'port' => 443];

        foreach ([self::PROXY, '192.0.2.1, 10.0.0.0/8', '*'] as $setting) {
            config(['trustedproxy.proxies' => $setting]);
            $this->forwarded('probe')->assertExactJson($https);
        }

        // Someone who reaches the server without the proxy is not believed.
        config(['trustedproxy.proxies' => '10.0.0.0/8']);
        $this->forwarded('probe', '198.51.100.9')->assertExactJson(['ip' => '198.51.100.9', 'root' => 'http://diva.example', 'port' => 80]);
    }

    public function test_a_trusted_proxy_cannot_change_the_host_or_the_path(): void
    {
        config(['trustedproxy.proxies' => self::PROXY]);

        $this->forwarded('probe', headers: ['HTTP_X_FORWARDED_HOST' => 'evil.example', 'HTTP_X_FORWARDED_PREFIX' => '/evil', 'HTTP_FORWARDED' => 'host=evil.example'])
            ->assertJson(['root' => 'https://diva.example']);
    }

    public function test_verification_links_work_behind_a_trusted_proxy_only(): void
    {
        $this->app['env'] = 'production';
        $user = User::factory()->unverified()->create();
        $path = str_replace('https://diva.example', '', (new VerifyEmail)->toMail($user)->actionUrl);
        $this->actingAs($user);

        $this->forwarded($path)->assertForbidden();
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        config(['trustedproxy.proxies' => self::PROXY]);
        $this->forwarded($path)->assertRedirect();
        $this->assertTrue($user->fresh()->hasVerifiedEmail());
    }
}
