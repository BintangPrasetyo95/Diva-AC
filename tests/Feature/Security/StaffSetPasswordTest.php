<?php

namespace Tests\Feature\Security;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\Rules\Password;
use Tests\TestCase;

/** Passwords that staff set follow the same rule as sign-up. */
class StaffSetPasswordTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{string, string, array<string, string>}> method, URL and data without a password */
    private function endpoints(): array
    {
        $user = User::factory()->create(['role' => 'mekanik']);
        $customer = User::factory()->create(['role' => 'customer']);
        $staff = fn (string $id) => ['name' => 'Budi', 'email' => "{$id}@example.test", 'username' => $id, 'role' => 'mekanik'];
        $client = fn (string $id) => ['nama_pelanggan' => 'Budi', 'email' => "{$id}@example.test", 'username' => $id, 'no_telp' => '0812', 'jenis_kelamin' => 'L', 'alamat' => 'Jl. Satu'];

        return [
            'new user' => ['post', route('admin.users.store'), $staff('a')],
            'user' => ['put', route('admin.users.update', $user), $staff('b')],
            'new customer' => ['post', route('customers.store'), $client('c')],
            'customer' => ['put', route('customers.update', $customer), $client('d')],
        ];
    }

    private function save(array $endpoint, string $password)
    {
        [$method, $url, $data] = $endpoint;

        return $this->{$method}($url, [...$data, 'password' => $password, 'password_confirmation' => $password]);
    }

    public function test_the_production_rule_applies(): void
    {
        Password::defaults(fn () => Password::min(12)->mixedCase()->numbers()->symbols());
        $this->actingAs(User::factory()->create(['role' => 'admin']));

        foreach ($this->endpoints() as $endpoint) {
            $this->save($endpoint, 'password')->assertSessionHasErrors('password');
            $this->save($endpoint, 'Kunci-Rahasia-99')->assertSessionHasNoErrors();
        }
    }

    public function test_eight_characters_are_still_enough_locally(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));

        foreach ($this->endpoints() as $endpoint) {
            $this->save($endpoint, '1234567')->assertSessionHasErrors('password');
            $this->save($endpoint, '12345678')->assertSessionHasNoErrors();
        }
    }
}
