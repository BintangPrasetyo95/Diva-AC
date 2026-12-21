<?php

namespace App\Http\Controllers;

use App\Models\GalleryItem;
use App\Models\ServiceItem;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use App\Support\Seo;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    /**
     * Display the landing page.
     */
    public function index(): Response
    {
        $settings = StoreSetting::first();

        return Inertia::render('welcome', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
            'services' => ServiceItem::where('is_active', true)->orderBy('order')->get(),
            'gallery' => GalleryItem::where('is_active', true)->orderBy('order')->get(),
            'settings' => $settings,
        ])->withViewData(['seo' => Seo::page(
            'Diva AC',
            'Diva AC, bengkel AC mobil di Lampung Tengah. Servis, cuci, isi freon, dan perbaikan AC mobil dengan harga terjangkau dan hasil berkualitas.',
            '/',
            Seo::workshop($settings),
        )]);
    }

    /**
     * Display the spareparts landing page.
     */
    public function spareparts(): Response
    {
        return Inertia::render('spareparts', [
            'spareparts' => Sparepart::where('is_public', true)->get(),
        ])->withViewData(['seo' => Seo::page(
            'Suku Cadang AC Mobil - Diva AC',
            'Beli suku cadang AC mobil langsung dari bengkel Diva AC di Lampung Tengah.',
            '/spareparts',
        )]);
    }

    /**
     * Display the privacy policy (public contact details only).
     */
    public function privacy(): Response
    {
        return Inertia::render('privacy', [
            'settings' => StoreSetting::first()?->only(['name', 'email', 'phone', 'whatsapp', 'address']),
        ])->withViewData(['seo' => Seo::page(
            'Kebijakan Privasi - Diva AC',
            'Data pribadi apa yang dikumpulkan Diva AC, untuk apa digunakan, dan hak Anda atas data tersebut.',
            '/privacy',
        )]);
    }

    /**
     * Display the public detail page of a landing service.
     */
    public function serviceInfo(string $slug): Response
    {
        $service = ServiceItem::query()->where('slug', '=', $slug)->firstOrFail();

        return Inertia::render('services/info', [
            'service' => $service,
            'settings' => StoreSetting::first(),
        ])->withViewData(['seo' => Seo::page(
            "{$service->title_id} - Diva AC",
            Str::limit(trim(strip_tags((string) $service->description_id)), 155) ?: "{$service->title_id} di bengkel AC mobil Diva AC.",
            '/services/info/'.$service->slug,
        )]);
    }
}
