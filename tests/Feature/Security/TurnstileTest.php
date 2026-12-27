<?php

namespace Tests\Feature\Security;

use App\Rules\Turnstile;
use Closure;
use GuzzleHttp\Psr7\Response as PsrResponse;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class TurnstileTest extends TestCase
{
    private function errorFor(Closure $reply): string
    {
        config(['services.turnstile.secret' => 'test']);
        Http::fake($reply);

        return Validator::make(['token' => 'abc'], ['token' => [new Turnstile]])->errors()->first('token');
    }

    public function test_a_confirmed_token_passes(): void
    {
        $this->assertSame('', $this->errorFor(fn () => Http::response(['success' => true])));

        Http::assertSent(fn ($request) => $request['secret'] === 'test' && $request['response'] === 'abc');
    }

    /** @return array<string, array{mixed, int}> */
    public static function refusals(): array
    {
        return [
            'refused' => [['success' => false], 200],
            'not JSON' => ['<html>', 200],
            'JSON without the field' => ['"text"', 200],
            'server error' => ['', 500],
        ];
    }

    #[DataProvider('refusals')]
    public function test_any_other_answer_is_refused(mixed $body, int $status): void
    {
        $this->assertStringContainsString('failed', $this->errorFor(fn () => Http::response($body, $status)));
    }

    /** @return array<string, array{Closure}> */
    public static function transportErrors(): array
    {
        return [
            'timeout' => [fn () => throw new ConnectionException('timed out')],
            // What Laravel throws when an error response is cut off halfway.
            'cut-off error response' => [fn () => throw new RequestException(new Response(new PsrResponse(502)))],
        ];
    }

    #[DataProvider('transportErrors')]
    public function test_a_transport_error_is_refused_instead_of_crashing(Closure $reply): void
    {
        Exceptions::fake();

        $this->assertStringContainsString('unavailable', $this->errorFor($reply));
        Exceptions::assertReportedCount(1);
    }
}
