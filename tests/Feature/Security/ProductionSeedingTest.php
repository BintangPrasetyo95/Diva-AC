<?php

namespace Tests\Feature\Security;

use App\Models\GalleryItem;
use App\Models\ServiceItem;
use App\Models\StoreSetting;
use Database\Seeders\MekanikSeeder;
use Database\Seeders\MobilSeeder;
use Database\Seeders\PelangganSeeder;
use Database\Seeders\PenjualanSparepartSeeder;
use Database\Seeders\ServiceItemSeeder;
use Database\Seeders\ServiceSeeder;
use Database\Seeders\SparepartSeeder;
use Database\Seeders\UserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProductionSeedingTest extends TestCase
{
    use RefreshDatabase;

    private const DEMO_TABLES = ['users', 'admins', 'mekanik', 'mobil', 'sparepart', 'service', 'penjualan_sparepart'];

    /** Not filled by a plain db:seed anywhere. */
    private const EXAMPLE_TABLES = ['pelanggan', 'mobil', 'sparepart', 'service', 'penjualan_sparepart', 'service_items'];

    private function seedAs(string $env, array $options = []): void
    {
        $this->app['env'] = $env;

        // --force: without it db:seed stops at a confirmation outside local and tests.
        $this->artisan('db:seed', ['--force' => true, ...$options])->assertSuccessful();
    }

    public function test_production_seeding_creates_site_content_but_no_accounts_or_business_data(): void
    {
        $this->seedAs('production');

        foreach (self::DEMO_TABLES as $table) {
            $this->assertDatabaseCount($table, 0);
        }

        $this->assertDatabaseCount('gallery_items', 10);
        $this->assertDatabaseCount('store_settings', 1);
        $this->assertDatabaseCount('service_items', 0);
    }

    /** @return array<string, array{string, class-string}> */
    public static function demoSeeders(): array
    {
        return [
            'admin' => ['production', UserSeeder::class],
            'mekanik' => ['production', MekanikSeeder::class],
            'customers' => ['production', PelangganSeeder::class],
            'cars' => ['production', MobilSeeder::class],
            'parts' => ['production', SparepartSeeder::class],
            'services' => ['production', ServiceSeeder::class],
            'part sales' => ['production', PenjualanSparepartSeeder::class],
            'other environment' => ['staging', UserSeeder::class],
        ];
    }

    #[DataProvider('demoSeeders')]
    public function test_demo_seeders_do_nothing_when_called_directly(string $env, string $seeder): void
    {
        // Existing rows, so a seeder that builds on them would have something to work with.
        $this->app['env'] = 'local';
        $this->seed([UserSeeder::class, PelangganSeeder::class, MekanikSeeder::class, SparepartSeeder::class]);
        $this->seed(MobilSeeder::class);
        DB::table('users')->update(['email' => null, 'username' => null]);
        DB::table('mobil')->pluck('id')->each(fn ($id) => DB::table('mobil')->where('id', $id)->update(['no_polisi' => "OLD {$id}"]));
        $counts = fn () => array_map(fn ($table) => DB::table($table)->count(), self::DEMO_TABLES);
        $before = $counts();

        $this->seedAs($env, ['--class' => $seeder]);
        (new $seeder)->run();

        $this->assertSame($before, $counts());
    }

    public function test_seeding_production_again_keeps_the_workshops_own_content(): void
    {
        $this->seedAs('production');
        StoreSetting::first()->update(['phone' => '0800']);
        $this->seedAs('production', ['--class' => ServiceItemSeeder::class]);
        ServiceItem::firstWhere('slug', 'ac-service')->update(['title_id' => 'Diubah']);
        GalleryItem::first()->delete();

        $this->seedAs('production');
        $this->seedAs('production', ['--class' => ServiceItemSeeder::class]);

        $this->assertSame('0800', StoreSetting::first()->phone);
        $this->assertSame('Diubah', ServiceItem::firstWhere('slug', 'ac-service')->title_id);
        $this->assertSame(9, GalleryItem::count());
    }

    public function test_local_seeding_creates_accounts_and_gallery_but_no_example_data(): void
    {
        $this->seedAs('local');

        $this->assertDatabaseHas('users', ['email' => 'admin@diva-ac.com', 'role' => 'admin']);

        foreach (['users' => 3, 'admins' => 1, 'mekanik' => 2, 'gallery_items' => 10, 'store_settings' => 1, ...array_fill_keys(self::EXAMPLE_TABLES, 0)] as $table => $count) {
            $this->assertDatabaseCount($table, $count);
        }
    }
}
