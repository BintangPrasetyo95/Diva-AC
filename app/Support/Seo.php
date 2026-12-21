<?php

namespace App\Support;

use App\Models\StoreSetting;

/**
 * Builds the server-rendered SEO data for a public page. Pages that pass this to
 * the root view (via `->withViewData(['seo' => ...])`) are indexable; every other
 * page is rendered with `noindex`.
 */
class Seo
{
    public const SITE_NAME = 'Diva AC';

    /** Absolute URL built from APP_URL, never from the request's Host header (which a client can forge). */
    public static function url(string $path = '/'): string
    {
        $base = rtrim((string) config('app.url'), '/');

        return $path === '/' ? $base : $base.'/'.ltrim($path, '/');
    }

    /** @return array{title: string, description: string, canonical: string, image: string, schema: array<string, mixed>|null} */
    public static function page(string $title, string $description, string $path = '/', ?array $schema = null): array
    {
        return [
            'title' => $title,
            'description' => $description,
            'canonical' => self::url($path),
            'image' => self::url('/logo-optimized.png'),
            'schema' => $schema,
        ];
    }

    /** schema.org AutoRepair description of the workshop; only fields that are filled in are included. */
    public static function workshop(?StoreSetting $settings): ?array
    {
        if (! $settings || blank($settings->name)) {
            return null;
        }

        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'AutoRepair',
            'name' => $settings->name,
            'url' => self::url('/'),
            'image' => self::url('/logo-optimized.png'),
            'telephone' => $settings->phone ?: ($settings->whatsapp ? '+'.ltrim($settings->whatsapp, '+') : null),
            'email' => $settings->email,
            'hasMap' => $settings->maps_link,
        ];

        if (filled($settings->address)) {
            $schema['address'] = ['@type' => 'PostalAddress', 'streetAddress' => $settings->address, 'addressCountry' => 'ID'];
        }

        $sameAs = array_values(array_filter([$settings->instagram_link, $settings->facebook_link, $settings->tiktok_link]));

        if ($sameAs) {
            $schema['sameAs'] = $sameAs;
        }

        $hours = [];

        foreach ((array) $settings->opening_hours as $day => $time) {
            if (! empty($time['is_closed']) || blank($time['open'] ?? null) || blank($time['close'] ?? null)) {
                continue;
            }

            $hours[] = ['@type' => 'OpeningHoursSpecification', 'dayOfWeek' => [$day], 'opens' => $time['open'], 'closes' => $time['close']];
        }

        if ($hours) {
            $schema['openingHoursSpecification'] = $hours;
        }

        return array_filter($schema, fn ($value) => filled($value));
    }
}
