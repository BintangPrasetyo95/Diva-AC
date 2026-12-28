<?php

namespace App\Actions;

use App\Models\Booking;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

/** Shared by the public booking form and the booking queue of the staff. */
class CreateBookingAction
{
    /** The options of the booking form (pages/booking.tsx and pages/admin/booking-queue.tsx). */
    private const SERVICE_TYPES = ['inspection', 'cleaning', 'freon', 'repair', 'other'];

    /**
     * The public form also needs the Turnstile rule: add it there.
     *
     * @return array<string, mixed>
     */
    public static function rules(): array
    {
        return [
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'required|string|max:20',
            'car_model' => 'required|string|max:255',
            'booking_date' => 'required|date_format:Y-m-d|after_or_equal:today',
            'booking_time' => 'required|date_format:H:i',
            'service_type' => ['required', Rule::in(self::SERVICE_TYPES)],
            'notes' => 'nullable|string|max:1000',
        ];
    }

    /** @param  array<string, mixed>  $validated */
    public function execute(array $validated): void
    {
        $create = function () use ($validated): void {
            $maxOrder = Booking::where('booking_date', $validated['booking_date'])->max('queue_order') ?? 0;

            Booking::create([...$validated, 'queue_order' => $maxOrder + 1]);
        };

        // One booking per date at a time, so two visitors cannot get the same queue number.
        // A cache lock, because a row lock cannot cover the first booking of a day.
        try {
            Cache::lock("booking-queue:{$validated['booking_date']}", 10)->block(5, $create);
        } catch (LockTimeoutException) {
            $create(); // A shared queue number is better than a lost booking.
        }
    }
}
