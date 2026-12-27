<?php

namespace Tests\Feature;

use App\Actions\CreateCustomerAndCarAction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GeneratedUsernameTest extends TestCase
{
    use RefreshDatabase;

    private function create(string $name, string $plate): User
    {
        return (new CreateCustomerAndCarAction)->execute([
            'nama_pelanggan' => $name,
            'no_telp' => '0812',
            'merk' => 'Toyota',
            'no_polisi' => $plate,
        ])->pelanggan;
    }

    public function test_a_username_that_is_taken_is_never_generated(): void
    {
        // Every number the old range had, half of them on deleted accounts.
        foreach (array_chunk(range(100, 999), 100) as $numbers) {
            User::insert(array_map(fn (int $number) => [
                'name' => 'Budi Santoso',
                'username' => "budisantoso{$number}",
                'role' => $number % 3 ? 'customer' : 'mekanik',
                'deleted_at' => $number % 2 ? now() : null,
            ], $numbers));
        }

        $this->assertMatchesRegularExpression('/^budisantoso\d{4,}$/', $this->create('Budi Santoso', 'BE 1 A')->username);
        $this->assertMatchesRegularExpression('/^siti\d{3}$/', $this->create('Siti', 'BE 2 A')->username);
    }

    public function test_a_long_name_still_fits_the_column(): void
    {
        $this->assertLessThanOrEqual(255, mb_strlen($this->create(str_repeat('é', 255), 'BE 1 A')->username));
    }
}
