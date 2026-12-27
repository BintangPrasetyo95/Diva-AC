<?php

namespace Tests\Feature\Security;

use App\Providers\AppServiceProvider;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\Psr7\Response;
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
}
