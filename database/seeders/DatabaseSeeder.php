<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Login accounts (local only), the gallery and the workshop's own details.
     * The other seeders hold example data; run one with: php artisan db:seed --class=ServiceItemSeeder
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            MekanikSeeder::class,
            GalleryItemSeeder::class,
            StoreSettingSeeder::class,
        ]);
    }
}
