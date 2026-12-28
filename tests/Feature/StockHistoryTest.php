<?php

namespace Tests\Feature;

use App\Models\Mekanik;
use App\Models\Mobil;
use App\Models\Service;
use App\Models\Sparepart;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** Services take their parts from the stock, and every change of the stock is in the history. */
class StockHistoryTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private User $admin;

    private Mobil $car;

    private Mekanik $mekanik;

    private Sparepart $part;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('google');
        $this->admin = $this->makeAdmin();
        $this->car = $this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA');
        $this->mekanik = $this->makeMekanik();
        $this->part = $this->makeSparepart('Filter', 10);
        $this->actingAs($this->admin);
    }

    /** @param  array<int, int>  $parts  Part id => quantity. */
    private function payload(array $parts, array $attrs = []): array
    {
        return [
            'id_mobil' => $this->car->id,
            'id_mekanik' => $this->mekanik->id,
            'tanggal_service' => '2026-01-10',
            'tipe_service' => 'Cuci AC',
            'harga_service' => 0,
            'status_service' => 'antri',
            'spareparts' => array_map(fn ($id) => ['id' => $id, 'jumlah' => $parts[$id], 'harga_satuan' => 1000], array_keys($parts)),
            ...$attrs,
        ];
    }

    private function create(array $parts, array $attrs = []): Service
    {
        $this->post(route('services.store'), $this->payload($parts, $attrs))->assertSessionHasNoErrors();

        return Service::latest('id')->firstOrFail();
    }

    private function edit(Service $service, array $parts, array $attrs = []): void
    {
        $this->put(route('services.update', $service), $this->payload($parts, $attrs))->assertSessionHasNoErrors();
    }

    private function editPart(array $attrs)
    {
        return $this->put(route('inventory.update', $this->part), [
            'nama_sparepart' => 'Filter',
            'tipe_sparepart' => 'General',
            'harga_sparepart' => 1000,
            'is_public' => true,
            ...$attrs,
        ]);
    }

    /** The stock now, and the changes in the history, oldest first. */
    private function assertStock(int $stock, array $changes, ?Sparepart $part = null): void
    {
        $part ??= $this->part;

        $this->assertSame($stock, (int) Sparepart::withTrashed()->findOrFail($part->id)->stock_sparepart);
        $this->assertSame($changes, $part->stockMovements()->orderBy('id')->pluck('change')->all());
    }

    public function test_a_new_service_takes_its_parts(): void
    {
        $service = $this->create([$this->part->id => 3]);

        $this->assertStock(7, [-3]);
        $this->assertDatabaseHas('stock_movements', [
            'id_sparepart' => $this->part->id,
            'stock_after' => 7,
            'reason' => 'service',
            'id_service' => $service->id,
            'id_user' => $this->admin->id,
        ]);
    }

    public function test_an_edit_moves_only_the_difference(): void
    {
        $other = $this->makeSparepart('Freon', 5);
        $service = $this->create([$this->part->id => 3]);

        $this->edit($service, [$this->part->id => 3], ['catatan' => 'Only a note']);
        $this->assertStock(7, [-3]);

        $this->edit($service, [$this->part->id => 5]);
        $this->edit($service, [$this->part->id => 4]);
        $this->assertStock(6, [-3, -2, 1]);

        $this->edit($service, [$other->id => 2]);
        $this->assertStock(10, [-3, -2, 1, 4]);
        $this->assertStock(3, [-2], $other);
    }

    public function test_cancelling_and_deleting_give_the_parts_back_once(): void
    {
        $service = $this->create([$this->part->id => 3]);

        $this->edit($service, [$this->part->id => 3], ['status_service' => 'batal']);
        $this->assertStock(10, [-3, 3]);

        $this->edit($service, [$this->part->id => 3], ['status_service' => 'proses']);
        $this->assertStock(7, [-3, 3, -3]);

        $this->edit($service, [$this->part->id => 3], ['status_service' => 'batal']);
        $this->delete(route('services.destroy', $service));
        $this->assertStock(10, [-3, 3, -3, 3]);

        $this->delete(route('services.destroy', $this->create([$this->part->id => 2])));
        $this->assertStock(10, [-3, 3, -3, 3, -2, 2]);
    }

    public function test_short_stock_is_refused_and_saves_nothing(): void
    {
        $message = 'Not enough stock for Filter: 10 available, 11 requested.';

        $this->post(route('services.store'), $this->payload([$this->part->id => 11]))->assertSessionHasErrors(['spareparts' => $message]);
        $this->post(route('services.store-with-car'), [
            ...$this->payload([$this->part->id => 11]),
            'id_pelanggan' => $this->car->id_pelanggan,
            'no_polisi' => 'BE 2 BB',
            'merk' => 'Honda',
            'tipe' => 'Jazz',
        ])->assertSessionHasErrors(['spareparts' => $message]);
        $this->assertSame([0, 1], [Service::count(), Mobil::count()]);
        $this->assertStock(10, []);

        // What the service already has counts as available.
        $service = $this->create([$this->part->id => 10]);
        $this->put(route('services.update', $service), $this->payload([$this->part->id => 11], ['catatan' => 'X']))
            ->assertSessionHasErrors(['spareparts' => $message]);
        $this->assertNull($service->fresh()->catatan);
        $this->edit($service, [$this->part->id => 10]);
        $this->assertStock(0, [-10]);
    }

    public function test_a_service_for_a_new_car_takes_its_parts(): void
    {
        $this->post(route('services.store-with-car'), [
            ...$this->payload([$this->part->id => 2]),
            'id_pelanggan' => $this->car->id_pelanggan,
            'no_polisi' => 'BE 2 BB',
            'merk' => 'Honda',
            'tipe' => 'Jazz',
        ])->assertSessionHasNoErrors();

        $this->assertStock(8, [-2]);
    }

    public function test_a_service_from_before_the_history_gives_back_only_what_was_taken(): void
    {
        $service = $this->makeService($this->car, $this->mekanik);
        $service->spareparts()->attach($this->part->id, ['jumlah' => 2, 'harga_satuan' => 1000]);
        // As the migration copies it: shown, but it never changed the stock.
        $this->part->stockMovements()->create(['change' => -2, 'reason' => 'service', 'id_service' => $service->id]);

        $this->edit($service, [$this->part->id => 2]);
        $this->assertStock(10, [-2]);

        $this->edit($service, [$this->part->id => 3]);
        $this->assertStock(9, [-2, -1]);

        $this->delete(route('services.destroy', $service));
        $this->assertStock(10, [-2, -1, 1]);
    }

    public function test_verifying_an_order_is_in_the_history(): void
    {
        $order = $this->makeSale(['customer_name' => 'Siti']);
        $order->spareparts()->attach($this->part->id, ['jumlah' => 4, 'harga_satuan' => 1000]);

        $this->patch(route('spareparts.sell.verify', $order->id));
        $this->patch(route('spareparts.sell.verify', $order->id));

        $this->assertStock(6, [-4]);
        $this->assertSame($order->id, StockMovement::sole()->id_penjualan);
    }

    public function test_the_part_form_records_new_and_changed_stock(): void
    {
        $this->post(route('inventory.store'), [
            'nama_sparepart' => 'Freon',
            'tipe_sparepart' => 'General',
            'harga_sparepart' => 1000,
            'stock_sparepart' => 8,
            'is_public' => true,
        ])->assertSessionHasNoErrors();
        $this->assertStock(8, [8], Sparepart::where('nama_sparepart', 'Freon')->sole());

        $this->editPart(['stock_sparepart' => 12, 'opened_stock' => 10])->assertSessionHasNoErrors();
        $this->editPart(['stock_sparepart' => 12, 'opened_stock' => 12, 'harga_sparepart' => 2000])->assertSessionHasNoErrors();
        $this->assertStock(12, [2]);
        $this->assertEquals(2000, $this->part->fresh()->harga_sparepart);
    }

    public function test_a_part_form_that_was_open_for_a_while_does_not_undo_a_service(): void
    {
        $this->create([$this->part->id => 3]); // while the form shows 10

        $this->editPart(['stock_sparepart' => 10, 'opened_stock' => 10, 'harga_sparepart' => 2000])->assertSessionHasNoErrors();
        $this->assertStock(7, [-3]);
        $this->assertEquals(2000, $this->part->fresh()->harga_sparepart);

        $this->editPart([
            'stock_sparepart' => 20,
            'opened_stock' => 10,
            'harga_sparepart' => 3000,
            'image_file' => UploadedFile::fake()->image('new.png'),
        ])->assertSessionHasErrors(['stock_sparepart' => 'The stock changed to 7 while this form was open.']);
        $this->assertStock(7, [-3]);
        $this->assertEquals(2000, $this->part->fresh()->harga_sparepart);
        $this->assertSame([], Storage::disk('google')->allFiles());
    }

    public function test_the_history_page_shows_where_a_part_was_used(): void
    {
        $service = $this->create([$this->part->id => 3]);
        $this->delete(route('services.destroy', $service));
        $this->car->pelanggan->delete();
        $this->car->delete();
        $this->makeSparepart('Other', 5)->moveStock(1, StockMovement::MANUAL);

        $this->actingAs($this->mekanik->user)->get(route('inventory.history', $this->part))
            ->assertInertia(fn (Assert $page) => $page
                ->component('inventory-history')
                ->where('part.stock_sparepart', 10)
                ->has('movements.data', 2)
                ->where('movements.data.0.change', 3)
                ->where('movements.data.1.change', -3)
                ->where('movements.data.1.stock_after', 7)
                ->where('movements.data.1.user', $this->admin->name)
                ->where('movements.data.1.service', [
                    'id' => $service->id,
                    'deleted' => true,
                    'plate' => 'BE 1 AA',
                    'customer' => 'Andi',
                ]));
    }
}
