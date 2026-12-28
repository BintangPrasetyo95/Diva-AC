<?php

namespace Tests\Feature;

use App\Models\Mobil;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** SQLite accepts any value where an id belongs; PostgreSQL stops with an error. */
class RecordIdTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    /** @return array<string, array{string, string}> */
    public static function urls(): array
    {
        $urls = [];

        foreach (['abc', '1x', '-1', '99999999999999999999'] as $id) {
            $urls["service {$id}"] = ['get', "/admin/services/{$id}"];
            $urls["service invoice {$id}"] = ['get', "/admin/invoice?type=service&id={$id}"];
            $urls["order invoice {$id}"] = ['get', "/admin/invoice?type=sparepart&id={$id}"];
            $urls["payment {$id}"] = ['patch', "/admin/services/{$id}/pay"];
            $urls["order {$id}"] = ['patch', "/admin/spareparts/sell/{$id}/verify"];
            $urls["booking {$id}"] = ['patch', "/admin/booking-queue/{$id}/status"];
        }

        return [...$urls, 'invoice array' => ['get', '/admin/invoice?type=service&id[]=1'], 'invoice without id' => ['get', '/admin/invoice?type=service']];
    }

    #[DataProvider('urls')]
    public function test_a_wrong_id_is_not_found_and_never_reaches_the_database(string $method, string $url): void
    {
        $this->actingAs($this->makeAdmin());
        DB::enableQueryLog();

        $this->{$method}($url)->assertNotFound();

        $this->assertEmpty(preg_grep('/"(service|penjualan_sparepart|bookings)"/', array_column(DB::getQueryLog(), 'query')));
    }

    public function test_a_real_id_still_works(): void
    {
        $service = $this->makeService($this->makeCar($this->makeCustomer('Siti'), 'BE 1 AA'), $this->makeMekanik());
        $this->actingAs($this->makeAdmin());

        $this->get("/admin/services/{$service->id}")->assertOk();
        $this->get("/admin/invoice?type=service&id={$service->id}")->assertOk();
    }

    public function test_a_service_with_a_new_car_needs_an_existing_customer(): void
    {
        $customer = $this->makeCustomer('Siti');
        $deleted = $this->makeCustomer('Andi');
        $deleted->delete();
        $mekanik = $this->makeMekanik();
        $payload = [
            'no_polisi' => 'BE 1 AA', 'merk' => 'Toyota', 'tipe' => 'Avanza', 'id_mekanik' => $mekanik->id,
            'tanggal_service' => now()->toDateString(), 'tipe_service' => 'Cuci', 'harga_service' => 1000, 'status_service' => 'antri',
        ];
        $this->actingAs($this->makeAdmin());

        foreach (['abc', 999999, $deleted->id, $mekanik->user_id, [$customer->id], null] as $id) {
            $this->post(route('services.store-with-car'), [...$payload, 'id_pelanggan' => $id])->assertSessionHasErrors('id_pelanggan');
        }
        $this->assertSame([0, 0], [Mobil::count(), Service::count()]);

        $this->post(route('services.store-with-car'), [...$payload, 'id_pelanggan' => (string) $customer->id])->assertSessionHasNoErrors();
        $this->assertSame($customer->id, Mobil::sole()->id_pelanggan);
    }
}
