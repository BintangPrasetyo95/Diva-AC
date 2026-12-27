<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Seeders\Concerns\GuardsProduction;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    use GuardsProduction;

    public function run(): void
    {
        if ($this->skipDemoData()) {
            return;
        }

        $admin = User::create([
            'name' => 'Admin Diva',
            'email' => 'admin@diva-ac.com',
            'username' => 'admin',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);
        $admin->admin()->create();
    }
}
