<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Support\Facades\Http;
use Illuminate\Translation\PotentiallyTranslatedString;

class Turnstile implements ValidationRule
{
    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (empty($value)) {
            $fail('The bot protection token is missing.');

            return;
        }

        $secret = config('services.turnstile.secret');

        if (empty($secret)) {
            report(new \RuntimeException('TURNSTILE_SECRET_KEY is not configured.'));
            $fail('The bot protection check is unavailable. Please try again later.');

            return;
        }

        try {
            $response = Http::asForm()
                ->timeout(5)
                ->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
                    'secret' => $secret,
                    'response' => $value,
                    'remoteip' => request()->ip(),
                ]);
        } catch (HttpClientException $e) { // no answer, or one that was cut off
            report($e);
            $fail('The bot protection check is unavailable. Please try again later.');

            return;
        }

        if (! $response->json('success')) {
            $fail('The bot protection check failed. Please try again.');
        }
    }
}
