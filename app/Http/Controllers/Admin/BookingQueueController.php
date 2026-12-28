<?php

namespace App\Http\Controllers\Admin;

use App\Actions\CreateBookingAction;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingQueueController extends Controller
{
    public function index()
    {
        // Get bookings for the next 14 days
        $startDate = now()->toDateString();
        $endDate = now()->addDays(14)->toDateString();

        $bookings = Booking::whereBetween('booking_date', [$startDate, $endDate])
            ->orderBy('booking_date')
            ->orderBy('queue_order')
            ->get();

        return Inertia::render('admin/booking-queue', [
            'bookings' => $bookings,
        ]);
    }

    /** Like the public form, but staff are logged in and need no bot check. */
    public function store(Request $request)
    {
        (new CreateBookingAction)->execute($request->validate(CreateBookingAction::rules()));

        return back()->with('success', 'Booking created.');
    }

    public function updateStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,confirmed,cancelled,completed',
        ]);

        $booking->update($validated);

        return back()->with('success', 'Booking status updated.');
    }

    public function reschedule(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            // The queue page starts at today, so an earlier date would make the booking disappear.
            'booking_date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'queue_order' => 'required|integer|min:0|max:1000000',
        ]);

        $booking->update($validated);

        return back()->with('success', 'Booking rescheduled.');
    }
}
