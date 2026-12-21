<?php

namespace Tests\Feature;

use App\Models\StoreSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PrivacyPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_can_view_the_privacy_policy(): void
    {
        $this->get(route('privacy'))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('privacy')
            ->where('settings', null)
        );
    }

    public function test_privacy_page_receives_the_workshop_contact_settings(): void
    {
        StoreSetting::create(['name' => 'Diva AC', 'email' => 'hello@example.test', 'phone' => '0800', 'whatsapp' => '62800', 'address' => 'Jl. Contoh 1']);

        $this->get(route('privacy'))->assertInertia(fn (Assert $page) => $page
            ->where('settings.name', 'Diva AC')
            ->where('settings.email', 'hello@example.test')
            ->where('settings.address', 'Jl. Contoh 1')
        );
    }
}
