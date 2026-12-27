<?php

namespace App\Http\Controllers;

use App\Actions\CreateBookingAction;
use App\Rules\Turnstile;
use App\Support\Seo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingController extends Controller
{
    public function index()
    {
        return Inertia::render('booking')->withViewData(['seo' => Seo::page(
            'Booking Servis AC Mobil - Diva AC',
            'Booking jadwal servis AC mobil di Diva AC secara online, tanpa antre lama.',
            '/booking',
        )]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            ...CreateBookingAction::rules(),
            'cf-turnstile-response' => ['required', 'string', new Turnstile],
        ]);

        (new CreateBookingAction)->execute($validated);

        return back()->with('success', 'Booking submitted successfully. We will contact you soon!');
    }
}
