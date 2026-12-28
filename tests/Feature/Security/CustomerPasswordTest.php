<?php

namespace Tests\Feature\Security;

use App\Models\Mekanik;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class CustomerPasswordTest extends TestCase
{
    use RefreshDatabase;

    private function createWithCar(string $email, string $plate): User
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->post(route('cars.store-with-user'), [
                'nama_pelanggan' => 'Budi Baru',
                'no_telp' => '0812',
                'email' => $email,
                'jenis_kelamin' => 'L',
                'alamat' => 'Jl. Satu',
                'merk' => 'Toyota',
                'model' => 'Avanza',
                'no_polisi' => $plate,
            ])->assertRedirect()->assertSessionHasNoErrors();
        auth()->logout();

        return User::where('email', $email)->firstOrFail();
    }

    private function assertNoDefaultLogin(string $email): void
    {
        foreach (['password123', 'password'] as $password) {
            $this->post(route('login.store'), ['email' => $email, 'password' => $password]);
            $this->assertGuest();
        }
    }

    public function test_customer_created_with_a_car_has_no_known_password(): void
    {
        $first = $this->createWithCar('budi@example.test', 'BE 1 A');
        $second = $this->createWithCar('siti@example.test', 'BE 2 A');

        $this->assertNotEmpty($first->password);
        $this->assertNotSame($first->password, $second->password);
        $this->assertNoDefaultLogin('budi@example.test');
    }

    public function test_optional_car_fields_can_be_missing_and_the_note_is_saved(): void
    {
        $customer = [
            'nama_pelanggan' => 'Budi Baru',
            'no_telp' => '0812',
            'jenis_kelamin' => 'L',
            'alamat' => 'Jl. Satu',
            'merk' => 'Toyota',
        ];
        $this->actingAs(User::factory()->create(['role' => 'admin']));

        $this->post(route('cars.store-with-user'), [...$customer, 'email' => 'a@example.test', 'no_polisi' => 'BE 1 A'])
            ->assertRedirect()->assertSessionHasNoErrors();
        $this->post(route('cars.store-with-user'), [...$customer, 'email' => 'b@example.test', 'no_polisi' => 'BE 2 A', 'keterangan' => 'AC bocor'])
            ->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('mobil', ['no_polisi' => 'BE 1 A', 'model' => null, 'keterangan' => null]);
        $this->assertDatabaseHas('mobil', ['no_polisi' => 'BE 2 A', 'keterangan' => 'AC bocor']);
    }

    public function test_customer_created_with_a_service_has_no_known_password(): void
    {
        $mekanik = Mekanik::create(['user_id' => User::factory()->create(['role' => 'mekanik'])->id, 'aktif' => true]);

        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->post(route('services.store-with-car'), [
                'id_pelanggan' => 'new',
                'customer_name' => 'Budi Servis',
                'customer_email' => 'servis@example.test',
                'customer_phone' => '0812',
                'merk' => 'Toyota',
                'tipe' => 'Avanza',
                'no_polisi' => 'BE 3 A',
                'id_mekanik' => $mekanik->id,
                'tanggal_service' => '2026-12-26',
                'tipe_service' => 'Cuci AC',
                'harga_service' => 100000,
                'status_service' => 'proses',
                'bayar_service' => 0,
            ])->assertRedirect()->assertSessionHasNoErrors();
        auth()->logout();

        $this->assertDatabaseHas('users', ['email' => 'servis@example.test', 'role' => 'customer']);
        $this->assertNoDefaultLogin('servis@example.test');
    }

    public function test_new_customer_can_set_a_password_through_forgot_password(): void
    {
        Notification::fake();
        $user = $this->createWithCar('budi@example.test', 'BE 1 A');

        $this->post(route('password.email'), ['email' => $user->email])->assertRedirect()->assertSessionHasNoErrors();

        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $this->post(route('password.update'), [
                'token' => $notification->token,
                'email' => $user->email,
                'password' => 'milik-saya-sendiri',
                'password_confirmation' => 'milik-saya-sendiri',
            ])->assertRedirect()->assertSessionHasNoErrors();

            return true;
        });

        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'milik-saya-sendiri']);
        $this->assertAuthenticatedAs($user);
    }
}
