<?php

namespace Tests\Feature;

use App\Models\PenjualanSparepart;
use App\Models\Sparepart;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class SparepartOrderVerifyTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs($this->makeAdmin());
    }

    /** @param  array<int, array{Sparepart, int}>  $lines */
    private function order(array $lines, array $attrs = []): PenjualanSparepart
    {
        $order = $this->makeSale(['total_harga' => 5000, ...$attrs]);

        foreach ($lines as [$part, $qty]) {
            $order->spareparts()->attach($part->id, ['jumlah' => $qty, 'harga_satuan' => 1000]);
        }

        return $order;
    }

    private function verify(PenjualanSparepart $order)
    {
        return $this->from(route('spareparts.sell'))->patch(route('spareparts.sell.verify', $order->id));
    }

    /** Follow the redirect: the toast must reach the page, not just the session. */
    private function assertRefused($response, string $key, array $params = []): void
    {
        $response->assertRedirect(route('spareparts.sell'));

        $this->get(route('spareparts.sell'))->assertInertia(fn (Assert $page) => $page
            ->hasFlash('toast.type', 'error')
            ->hasFlash('toast.key', $key)
            ->hasFlash('toast.params', $params));
    }

    private function assertUntouched(PenjualanSparepart $order): void
    {
        $order->refresh();
        $this->assertSame('pending', $order->status);
        $this->assertEquals(0, $order->bayar);
    }

    public function test_verifying_deducts_stock_and_counts_as_income(): void
    {
        $a = $this->makeSparepart('Filter', 10);
        $b = $this->makeSparepart('Freon', 3);
        $order = $this->order([[$a, 2], [$b, 3]], ['kembali' => 100]);

        $this->verify($order)->assertRedirect();

        $order->refresh();
        $this->assertSame('selesai', $order->status);
        $this->assertEquals(5000, $order->bayar);
        $this->assertEquals(0, $order->kembali);
        $this->assertSame(8, $a->fresh()->stock_sparepart);
        $this->assertSame(0, $b->fresh()->stock_sparepart); // exactly enough is allowed

        $this->get(route('admin.income'))->assertInertia(fn (Assert $page) => $page
            ->where('spareTotal', fn ($v) => (float) $v === 5000.0));
    }

    public function test_short_stock_is_refused_and_changes_nothing(): void
    {
        $enough = $this->makeSparepart('Filter', 10);
        $short = $this->makeSparepart('Kompresor', 1);
        $order = $this->order([[$enough, 2], [$short, 3]]);

        $this->assertRefused($this->verify($order), 'sell_err_short_stock', [
            'name' => 'Kompresor', 'available' => 1, 'requested' => 3,
        ]);

        $this->assertUntouched($order);
        $this->assertSame(10, $enough->fresh()->stock_sparepart);
        $this->assertSame(1, $short->fresh()->stock_sparepart);
    }

    public function test_an_order_with_a_deleted_part_is_refused(): void
    {
        $kept = $this->makeSparepart('Filter', 10);
        $deleted = $this->makeSparepart('Kompresor', 10);
        $order = $this->order([[$kept, 1], [$deleted, 1]]);
        $deleted->delete();

        $this->assertRefused($this->verify($order), 'sell_err_part_deleted', ['name' => 'Kompresor']);

        $this->assertUntouched($order);
        $this->assertSame(10, $kept->fresh()->stock_sparepart);
        $this->assertSame(10, Sparepart::withTrashed()->find($deleted->id)->stock_sparepart);
    }

    public function test_saving_the_order_drops_a_deleted_part_so_it_can_be_verified(): void
    {
        $kept = $this->makeSparepart('Filter', 10);
        $deleted = $this->makeSparepart('Kompresor', 10);
        $order = $this->order([[$kept, 2], [$deleted, 3]]);
        $deleted->delete();

        // The edit form only lists the parts that still exist.
        $this->put(route('spareparts.sell.update', $order->id), [
            'customer_name' => 'X',
            'customer_phone' => '1',
            'address' => 'Y',
            'items' => [['id' => $kept->id, 'jumlah' => 2, 'harga_satuan' => 1000]],
        ])->assertSessionHasNoErrors();
        $this->verify($order);

        $order->refresh();
        $this->assertSame('selesai', $order->status);
        $this->assertEquals(2000, $order->bayar);
        $this->assertSame([$kept->id], $order->spareparts()->withTrashed()->pluck('sparepart.id')->all());
    }

    public function test_verifying_twice_does_not_deduct_twice(): void
    {
        $part = $this->makeSparepart('Filter', 10);
        $order = $this->order([[$part, 2]]);

        $this->verify($order);
        $this->assertRefused($this->verify($order), 'sell_err_verify_pending');

        $this->assertSame(8, $part->fresh()->stock_sparepart);
    }

    public function test_a_verified_order_can_be_neither_cancelled_nor_edited(): void
    {
        $part = $this->makeSparepart('Filter', 10);
        $order = $this->order([[$part, 2]]);
        $this->verify($order);
        $this->from(route('spareparts.sell'));

        $this->assertRefused(
            $this->patch(route('spareparts.sell.cancel', $order->id)),
            'sell_err_cancel_pending',
        );
        $this->assertRefused($this->from(route('spareparts.sell'))->put(route('spareparts.sell.update', $order->id), [
            'customer_name' => 'X',
            'customer_phone' => '1',
            'address' => 'Y',
            'items' => [['id' => $part->id, 'jumlah' => 9, 'harga_satuan' => 1]],
        ]), 'sell_err_update_pending');

        $order->refresh();
        $this->assertSame('selesai', $order->status);
        $this->assertEquals(5000, $order->total_harga);
        $this->assertEquals(2, $order->spareparts->sole()->pivot->jumlah);
    }

    public function test_a_pending_order_can_still_be_cancelled(): void
    {
        $order = $this->order([[$this->makeSparepart('Filter', 10), 2]]);

        $this->patch(route('spareparts.sell.cancel', $order->id))->assertRedirect();

        $this->assertSame('batal', $order->fresh()->status);
    }
}
