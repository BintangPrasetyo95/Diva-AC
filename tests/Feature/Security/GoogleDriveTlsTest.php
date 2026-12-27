<?php

namespace Tests\Feature\Security;

use App\Providers\AppServiceProvider;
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

        AppServiceProvider::googleHttpClient()->get('https://www.googleapis.com/', ['handler' => $handler]);

        $this->assertTrue($handler->getLastOptions()['verify']);
        $this->assertSame(CURL_IPRESOLVE_V4, $handler->getLastOptions()['curl'][CURLOPT_IPRESOLVE]);
    }
}
