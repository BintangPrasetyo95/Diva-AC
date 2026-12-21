<?php

namespace App\Http\Controllers;

use App\Models\GalleryItem;
use App\Models\ServiceItem;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    /**
     * Display the landing page.
     */
    public function index(): Response
    {
        return Inertia::render('welcome', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
            'services' => ServiceItem::where('is_active', true)->orderBy('order')->get(),
            'gallery' => GalleryItem::where('is_active', true)->orderBy('order')->get(),
            'settings' => StoreSetting::first(),
        ]);
    }

    /**
     * Display the spareparts landing page.
     */
    public function spareparts(): Response
    {
        return Inertia::render('spareparts', [
            'spareparts' => Sparepart::where('is_public', true)->get(),
        ]);
    }

    /**
     * Display the privacy policy (public contact details only).
     */
    public function privacy(): Response
    {
        return Inertia::render('privacy', [
            'settings' => StoreSetting::first()?->only(['name', 'email', 'phone', 'whatsapp', 'address']),
        ]);
    }

    /**
     * Display the public detail page of a landing service.
     */
    public function serviceInfo(string $slug): Response
    {
        return Inertia::render('services/info', [
            'service' => ServiceItem::query()->where('slug', '=', $slug)->firstOrFail(),
            'settings' => StoreSetting::first(),
        ]);
    }
}
