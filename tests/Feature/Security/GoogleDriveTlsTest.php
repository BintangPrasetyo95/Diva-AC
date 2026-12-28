<?php

namespace Tests\Feature\Security;

use App\Providers\AppServiceProvider;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\Psr7\Response;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GoogleDriveTlsTest extends TestCase
{
    public function test_client_verifies_certificates_and_uses_ipv4(): void
    {
        // The mock handler receives the options curl would get, without any network call.
        // (The disk itself is not resolved here: doing so contacts Google for a token.)
        $handler = new MockHandler([new Response(200)]);

        AppServiceProvider::googleHttpClient($handler)->get('https://www.googleapis.com/');

        $this->assertTrue($handler->getLastOptions()['verify']);
        $this->assertSame('v4', $handler->getLastOptions()['force_ip_resolve']);
    }

    public function test_curl_accepts_the_client_options(): void
    {
        // Guzzle's real cURL handler rejects unsupported options before connecting, which a mock
        // handler does not show. Port 1 on this machine is closed and any proxy is bypassed, so nothing leaves it.
        $this->expectException(ConnectException::class);

        AppServiceProvider::googleHttpClient()->get('http://127.0.0.1:1/', ['connect_timeout' => 5, 'proxy' => '']);
    }

    /**
     * Storage::fake() replaces the driver, so this is the only test that runs the real one.
     * The closed proxy keeps it off the network: getting as far as connecting means it was built.
     */
    public function test_the_real_drive_disk_can_be_built(): void
    {
        config(['filesystems.disks.google' => [
            'driver' => 'google', 'clientId' => 'x', 'clientSecret' => 'x', 'refreshToken' => 'x', 'folder' => 'x',
        ]]);
        $before = getenv('HTTPS_PROXY');
        putenv('HTTPS_PROXY=http://127.0.0.1:1');

        try {
            $this->expectException(ConnectException::class);
            Storage::disk('google');
        } finally {
            putenv($before === false ? 'HTTPS_PROXY' : "HTTPS_PROXY={$before}");
        }
    }
}
