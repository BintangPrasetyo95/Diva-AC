<?php

namespace Tests\Feature;

use App\Models\Mekanik;
use App\Models\Mobil;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class ServicePaymentAndLabourTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private User $admin;

    private Mobil $car;

    private Mekanik $mekanik;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = $this->makeAdmin();
        $this->car = $this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA');
        $this->mekanik = $this->makeMekanik();
    }

    /** What the service form sends. It never includes bayar_service. */
    private function payload(array $attrs = []): array
    {
        return [
            'id_mobil' => $this->car->id,
            'id_mekanik' => $this->mekanik->id,
            'tanggal_service' => '2026-01-10',
            'tipe_service' => 'Cuci AC',
            'harga_service' => 200000,
            'status_service' => 'selesai',
            'catatan' => '',
            'spareparts' => [],
            'jasas' => [['nama_jasa' => 'Cuci AC', 'harga_jasa' => 100000, 'jumlah' => 2]],
            ...$attrs,
        ];
    }

    private function newCarPayload(array $attrs = []): array
    {
        return $this->payload([
            'id_pelanggan' => $this->car->id_pelanggan,
            'no_polisi' => 'BE 2 BB',
            'merk' => 'Honda',
            'tipe' => 'Jazz',
            ...$attrs,
        ]);
    }

    private function paidService(): Service
    {
        return $this->makeService($this->car, $this->mekanik, [
            'harga_service' => 200000, 'total_service' => 200000, 'bayar_service' => 200000,
        ]);
    }

    private function edit(Service $service, array $attrs = []): Service
    {
        $this->actingAs($this->admin)
            ->put(route('services.update', $service), $this->payload($attrs))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        return $service->fresh('jasas');
    }

    public function test_editing_a_paid_service_keeps_its_payment(): void
    {
        $service = $this->edit($this->paidService(), ['catatan' => 'edited']);

        $this->assertSame('edited', $service->catatan);
        $this->assertEquals(200000, $service->bayar_service);
    }

    public function test_editing_with_a_null_payment_keeps_the_stored_one(): void
    {
        $this->assertEquals(200000, $this->edit($this->paidService(), ['bayar_service' => null])->bayar_service);
    }

    public function test_an_explicit_payment_change_is_saved_including_zero(): void
    {
        $service = $this->edit($this->paidService(), ['bayar_service' => 50000]);
        $this->assertEquals(50000, $service->bayar_service);

        $this->assertEquals(0, $this->edit($service, ['bayar_service' => 0])->bayar_service);
    }

    public function test_creating_with_a_new_car_saves_the_payment(): void
    {
        $this->actingAs($this->admin)
            ->post(route('services.store-with-car'), $this->newCarPayload(['bayar_service' => 150000]))
            ->assertSessionHasNoErrors();

        $service = Service::sole();
        $this->assertSame('BE 2 BB', $service->mobil->no_polisi);
        $this->assertEquals(150000, $service->bayar_service);
        $this->assertEquals(2, $service->jasas()->sole()->jumlah);
    }

    public function test_creating_with_a_null_payment_stores_zero(): void
    {
        $this->actingAs($this->admin)
            ->post(route('services.store'), $this->payload(['bayar_service' => null]))
            ->assertSessionHasNoErrors()
            ->assertRedirect();
        $this->post(route('services.store-with-car'), $this->newCarPayload(['bayar_service' => null]))
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $this->assertSame([0.0, 0.0], Service::pluck('bayar_service')->map(fn ($v) => (float) $v)->all());
    }

    public function test_labour_quantity_survives_reopening_and_saving(): void
    {
        $part = $this->makeSparepart('Freon', 5);
        $parts = [['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 50000]];

        $this->actingAs($this->admin)
            ->post(route('services.store'), $this->payload(['spareparts' => $parts]))
            ->assertSessionHasNoErrors();

        // Reopen: rebuild the form from what the page receives, as ServiceFormModal does.
        $row = $this->get(route('services'))->viewData('page')['props']['services']['data'][0];
        $jasas = array_map(fn ($j) => [
            'nama_jasa' => $j['nama_jasa'],
            'harga_jasa' => $j['harga_jasa'],
            'jumlah' => $j['jumlah'],
        ], $row['jasas']);

        $service = $this->edit(Service::sole(), [
            'spareparts' => $parts,
            'jasas' => $jasas,
            'harga_service' => array_sum(array_map(fn ($j) => $j['harga_jasa'] * $j['jumlah'], $jasas)),
        ]);

        $this->assertEquals(2, $service->jasas->sole()->jumlah);
        $this->assertEquals(100000, $service->jasas->sole()->harga_jasa);
        $this->assertEquals(200000, $service->harga_service);
        $this->assertEquals(250000, $service->total_service);
        $this->assertSame(4, $part->fresh()->stock_sparepart); // taken once, not again by the edit
    }

    public function test_labour_quantity_defaults_to_one(): void
    {
        $service = $this->edit($this->paidService(), ['jasas' => [
            ['nama_jasa' => 'Cek', 'harga_jasa' => 1000],
            ['nama_jasa' => 'Cuci', 'harga_jasa' => 2000, 'jumlah' => null],
        ]]);

        $this->assertEquals([1, 1], $service->jasas->pluck('jumlah')->all());
        $this->assertEquals(3000, $service->total_service);
    }

    public function test_totals_come_from_the_labour_lines_not_the_submitted_total(): void
    {
        $wrong = ['harga_service' => 1]; // the lines add up to 2 x 100000
        $this->actingAs($this->admin);

        $this->post(route('services.store'), $this->payload($wrong))->assertSessionHasNoErrors();
        $this->post(route('services.store-with-car'), $this->newCarPayload($wrong))->assertSessionHasNoErrors();
        $this->edit($this->paidService(), $wrong);

        $this->assertSame(3, Service::where('harga_service', 200000)->where('total_service', 200000)->count());
    }

    public function test_a_service_without_labour_lines_keeps_the_submitted_price(): void
    {
        $service = $this->edit($this->paidService(), ['jasas' => [], 'harga_service' => 75000]);

        $this->assertEquals(75000, $service->harga_service);
        $this->assertEquals(75000, $service->total_service);
    }

    public function test_labour_quantity_must_be_a_positive_integer(): void
    {
        $bad = ['jasas' => [['nama_jasa' => 'Cuci', 'harga_jasa' => 1000, 'jumlah' => 0]]];
        $this->actingAs($this->admin);

        $this->post(route('services.store'), $this->payload($bad))->assertSessionHasErrors('jasas.0.jumlah');
        $this->post(route('services.store-with-car'), $this->newCarPayload($bad))->assertSessionHasErrors('jasas.0.jumlah');
        $this->put(route('services.update', $this->paidService()), $this->payload($bad))->assertSessionHasErrors('jasas.0.jumlah');
    }
}
