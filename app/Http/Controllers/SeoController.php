<?php

namespace App\Http\Controllers;

use App\Models\ServiceItem;
use App\Support\Seo;
use Illuminate\Http\Response;

class SeoController extends Controller
{
    public function robots(): Response
    {
        $body = implode("\n", [
            'User-agent: *',
            'Disallow: /admin/',
            'Disallow: /settings/',
            '',
            'Sitemap: '.Seo::url('/sitemap.xml'),
            '',
        ]);

        return response($body, 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    public function sitemap(): Response
    {
        $urls = collect(['/', '/spareparts', '/booking', '/privacy'])
            ->map(fn (string $path) => ['loc' => Seo::url($path), 'lastmod' => null]);

        $services = ServiceItem::where('is_active', true)->orderBy('order')->get(['slug', 'updated_at'])
            ->map(fn (ServiceItem $service) => [
                'loc' => Seo::url('/services/info/'.$service->slug),
                'lastmod' => $service->updated_at?->toAtomString(),
            ]);

        $xml = view('sitemap', ['urls' => $urls->concat($services)])->render();

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
