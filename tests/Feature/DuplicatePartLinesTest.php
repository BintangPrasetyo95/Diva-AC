<?php

namespace Tests\Feature;

use App\Models\Mobil;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** The pivot holds one row per part, so repeated lines must be merged or refused. */
class DuplicatePartLinesTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function publicOrder(array $items): PenjualanSparepart
    {
        config(['services.turnstile.secret' => 'test']);
        Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => true])]);

        $this->postJson(route('spareparts.order'), [
            'customer_name' => 'X',
            'customer_phone' => '1',
            'address' => 'Y',
            'items' => $items,
            'cf-turnstile-response' => 'token',
        ])->assertOk();

        return PenjualanSparepart::sole();
    }

    private function updateOrder(PenjualanSparepart $order, array $items)
    {
        return $this->actingAs($this->makeAdmin())->put(route('spareparts.sell.update', $order->id), [
            'customer_name' => 'Changed',
            'customer_phone' => '1',
            'address' => 'Y',
            'items' => $items,
        ]);
    }

    private function servicePayload(array $spareparts): array
    {
        return [
            'id_mobil' => $this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA')->id,
            'id_mekanik' => $this->makeMekanik()->id,
            'tanggal_service' => '2026-01-10',
            'tipe_service' => 'Cuci AC',
            'harga_service' => 0,
            'status_service' => 'antri',
            'spareparts' => $spareparts,
        ];
    }

    private function assertLines(array $expected, Model $model): void
    {
        $this->assertEquals($expected, $model->spareparts()->get()
            ->mapWithKeys(fn ($part) => [$part->id => [$part->pivot->jumlah, (float) $part->pivot->harga_satuan]])->all());
    }

    public function test_a_public_order_merges_repeated_parts_and_income_matches_the_stock_sold(): void
    {
        $filter = $this->makeSparepart('Filter', 10);
        $freon = $this->makeSparepart('Freon', 10, ['harga_sparepart' => 500]);

        $order = $this->publicOrder([
            ['partId' => (string) $filter->id, 'jumlah' => 2, 'harga_satuan' => 1], // the price is the server's
            ['partId' => $freon->id],
            ['partId' => $filter->id, 'jumlah' => 3],
        ]);

        $this->assertLines([$filter->id => [5, 1000.0], $freon->id => [1, 500.0]], $order);
        $this->assertEquals(5500, $order->total_harga);

        $this->actingAs($this->makeAdmin())->patch(route('spareparts.sell.verify', $order->id));

        $this->assertEquals(5500, $order->fresh()->bayar);
        $this->assertSame(5, $filter->fresh()->stock_sparepart);
        $this->assertSame(9, $freon->fresh()->stock_sparepart);
    }

    public function test_an_order_edit_merges_repeated_parts_with_the_same_price(): void
    {
        $part = $this->makeSparepart('Filter', 10);
        $order = $this->makeSale();

        $this->updateOrder($order, [
            ['id' => $part->id, 'jumlah' => 2, 'harga_satuan' => 900],
            ['id' => (string) $part->id, 'jumlah' => 1, 'harga_satuan' => '900.00'],
        ])->assertSessionHasNoErrors();

        $this->assertLines([$part->id => [3, 900.0]], $order);
        $this->assertEquals(2700, $order->fresh()->total_harga);
    }

    public function test_an_order_edit_with_two_prices_for_a_part_is_refused_and_changes_nothing(): void
    {
        $part = $this->makeSparepart('Filter', 10);
        $order = $this->makeSale(['customer_name' => 'Original', 'total_harga' => 900]);
        $order->spareparts()->attach($part->id, ['jumlah' => 1, 'harga_satuan' => 900]);

        $this->updateOrder($order, [
            ['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 900],
            ['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 1000],
        ])->assertSessionHasErrors('items');

        $order->refresh();
        $this->assertSame('Original', $order->customer_name);
        $this->assertEquals(900, $order->total_harga);
        $this->assertLines([$part->id => [1, 900.0]], $order);
    }

    public function test_a_service_merges_repeated_parts_with_the_same_price(): void
    {
        $part = $this->makeSparepart('Filter', 10);
        $line = ['id' => $part->id, 'jumlah' => 2, 'harga_satuan' => 1000];

        $this->actingAs($this->makeAdmin())
            ->post(route('services.store'), $this->servicePayload([$line, $line]))
            ->assertSessionHasNoErrors();

        $this->assertLines([$part->id => [4, 1000.0]], Service::sole());
        $this->assertEquals(4000, Service::sole()->total_service);
    }

    public function test_a_service_with_two_prices_for_a_part_is_refused_and_saves_nothing(): void
    {
        $part = $this->makeSparepart('Filter', 10);
        $payload = $this->servicePayload([
            ['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 900],
            ['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 1000],
        ]);
        $this->actingAs($this->makeAdmin());

        $this->post(route('services.store'), $payload)->assertSessionHasErrors('spareparts');
        $this->post(route('services.store-with-car'), [
            ...$payload,
            'id_pelanggan' => Mobil::sole()->id_pelanggan,
            'no_polisi' => 'BE 2 BB',
            'merk' => 'Honda',
            'tipe' => 'Jazz',
        ])->assertSessionHasErrors('spareparts');

        $this->assertSame(0, Service::count());
        $this->assertSame(1, Mobil::count()); // the new car is rolled back too
    }
}
