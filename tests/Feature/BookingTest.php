<?php

namespace Tests\Feature;

use App\Models\Booking;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.turnstile.secret' => 'test']);
        Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => true])]);
    }

    /** What pages/booking.tsx sends. */
    private function payload(array $attrs = []): array
    {
        return [
            'customer_name' => 'Budi',
            'customer_phone' => '0812',
            'car_model' => 'Ayla 2022',
            'booking_date' => now()->addDay()->toDateString(),
            'booking_time' => '09:30',
            'service_type' => 'inspection',
            'notes' => '',
            'cf-turnstile-response' => 'token',
            ...$attrs,
        ];
    }

    public function test_the_form_is_accepted_and_each_date_has_its_own_queue(): void
    {
        $tomorrow = now()->addDay()->toDateString();

        foreach (['inspection', 'cleaning', 'freon', 'repair', 'other'] as $type) {
            $this->post(route('booking.store'), $this->payload(['service_type' => $type]))->assertSessionHasNoErrors();
        }
        $this->post(route('booking.store'), $this->payload(['booking_date' => now()->addDays(2)->toDateString()]))->assertSessionHasNoErrors();

        $this->assertSame([1, 2, 3, 4, 5], Booking::where('booking_date', $tomorrow)->orderBy('id')->pluck('queue_order')->all());
        $this->assertSame(1, Booking::latest('id')->first()->queue_order);
    }

    public function test_staff_can_book_without_the_bot_check_and_share_the_rules_and_the_queue(): void
    {
        $url = route('admin.booking-queue.store');
        $payload = $this->payload();
        unset($payload['cf-turnstile-response']);
        $this->post(route('booking.store'), $this->payload())->assertSessionHasNoErrors();
        $this->post($url, $payload)->assertRedirect(route('login'));

        $this->actingAs($this->makeCustomer('Siti'))->post($url, $payload);
        $this->assertSame(1, Booking::count());

        foreach ([$this->makeAdmin(), $this->makeMekanik()->user] as $staff) {
            $this->actingAs($staff)->post($url, $payload)->assertSessionHasNoErrors()->assertSessionHas('success');
        }
        $this->assertSame([1, 2, 3], Booking::orderBy('id')->pluck('queue_order')->all());

        $this->post($url, [...$payload, 'service_type' => 'anything'])->assertSessionHasErrors('service_type');
        $this->post($url, [...$payload, 'booking_date' => now()->subDay()->toDateString()])->assertSessionHasErrors('booking_date');
        Http::assertSentCount(1);

        // Being logged in does not open the public form.
        $this->post(route('booking.store'), $payload)->assertSessionHasErrors('cf-turnstile-response');
        $this->assertSame(3, Booking::count());
    }

    public function test_values_the_database_could_refuse_are_validation_errors(): void
    {
        foreach ([
            'booking_time' => ['besok pagi', '25:00', '9', ['09:00']],
            'booking_date' => ['tomorrow', '2026-13-40', now()->subDay()->toDateString()],
            'service_type' => ['anything', str_repeat('x', 300)],
            'notes' => [str_repeat('x', 1001)],
        ] as $field => $values) {
            foreach ($values as $value) {
                $this->post(route('booking.store'), $this->payload([$field => $value]))->assertSessionHasErrors($field);
            }
        }

        $this->assertSame(0, Booking::count());
    }

    public function test_a_stuck_queue_lock_does_not_lose_the_booking(): void
    {
        Sleep::fake(syncWithCarbon: true);
        $date = now()->addDay()->toDateString();
        Cache::lock("booking-queue:{$date}", 60)->get();

        $this->post(route('booking.store'), $this->payload())->assertSessionHasNoErrors();

        Sleep::assertSlept(fn () => true, 19);
        $this->assertSame(1, Booking::count());
    }

    public function test_rescheduling_is_limited_to_valid_dates_and_queue_numbers(): void
    {
        $this->actingAs($this->makeAdmin());
        $booking = Booking::create($this->payload(['queue_order' => 1]));
        $url = route('admin.booking-queue.reschedule', $booking);
        $today = now()->toDateString();

        foreach (['kapan saja', now()->subDay()->toDateString()] as $date) {
            $this->patch($url, ['booking_date' => $date, 'queue_order' => 1])->assertSessionHasErrors('booking_date');
        }
        foreach ([-1, 99999999999] as $order) {
            $this->patch($url, ['booking_date' => $today, 'queue_order' => $order])->assertSessionHasErrors('queue_order');
        }

        $this->patch($url, ['booking_date' => $today, 'queue_order' => 0])->assertSessionHasNoErrors();
        $this->assertSame($today, $booking->fresh()->booking_date);
    }
}
