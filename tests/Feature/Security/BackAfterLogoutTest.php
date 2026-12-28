<?php

namespace Tests\Feature\Security;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** On a shared computer, Back after logging out must not show customer data. */
class BackAfterLogoutTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('privatePages')]
    public function test_private_pages_are_encrypted_in_the_history_and_not_stored(string $url): void
    {
        $response = $this->actingAs(User::factory()->create(['role' => 'admin']))->get($url)->assertOk();

        $this->assertTrue($this->pageOf($response)['encryptHistory'] ?? false);
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
    }

    public static function privatePages(): array
    {
        return [['/admin/customers'], ['/settings/profile'], ['/settings/appearance'], ['/admin/workshop-settings']];
    }

    public function test_public_pages_stay_as_they_were(): void
    {
        $response = $this->get('/booking')->assertOk();

        $this->assertArrayNotHasKey('encryptHistory', $this->pageOf($response));
        $this->assertArrayNotHasKey('clearHistory', $this->pageOf($response));
        $this->assertStringNotContainsString('no-store', $response->headers->get('Cache-Control'));
    }

    public function test_logging_out_clears_the_history(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']))->post('/logout')->assertRedirect('/');

        $this->assertTrue($this->pageOf($this->get('/'))['clearHistory'] ?? false);
    }

    public function test_deleting_the_account_clears_the_history(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'customer', 'password' => 'password']))
            ->delete('/settings/profile', ['password' => 'password'])
            ->assertRedirect('/');

        $this->assertGuest();
        $this->assertTrue($this->pageOf($this->get('/'))['clearHistory'] ?? false);
    }

    public function test_an_ended_session_clears_the_history_at_the_login_page(): void
    {
        $this->get('/admin/customers')->assertRedirect('/login');

        $this->assertTrue($this->pageOf($this->get('/login'))['clearHistory'] ?? false);
    }

    /** What the browser gets: the history flags are not props. */
    private function pageOf(TestResponse $response): array
    {
        return AssertableInertia::fromTestResponse($response)->toArray();
    }
}
