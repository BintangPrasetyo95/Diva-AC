<?php

namespace Tests\Feature\Pagination;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class SparepartOrderListTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function visit(array $params = [])
    {
        return $this->actingAs($this->makeAdmin())->get(route('spareparts.sell', $params));
    }

    private function ids($response): array
    {
        return collect($response->viewData('page')['props']['orders']['data'])->pluck('id')->all();
    }

    public function test_returns_first_page_of_20_and_keeps_the_row_shape(): void
    {
        $part = $this->makeSparepart('Compressor', 10);

        foreach (range(1, 25) as $i) {
            $sale = $this->makeSale(['customer_name' => "Buyer {$i}"]);
            $sale->spareparts()->attach($part->id, ['jumlah' => 2, 'harga_satuan' => 1000]);
        }

        $this->visit()->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('spareparts/sell')
            ->has('orders.data', 20)
            ->where('orders.total', 25)
            ->where('orders.last_page', 2)
            ->has('orders.data.0', fn (Assert $row) => $row
                ->hasAll(['id', 'customer_name', 'customer_phone', 'address', 'tanggal_penjualan', 'total_harga', 'status', 'created_at', 'items'])
                ->has('items', 1)
                ->where('items.0.nama_sparepart', 'Compressor')
                ->where('items.0.jumlah', 2)
            )
        );
    }

    public function test_second_page_has_the_rest_without_overlap_and_garbage_pages_fall_back(): void
    {
        foreach (range(1, 25) as $i) {
            $this->makeSale();
        }

        $first = $this->ids($this->visit(['page' => 1]));
        $second = $this->ids($this->visit(['page' => 2]));

        $this->assertCount(20, $first);
        $this->assertCount(5, $second);
        $this->assertEmpty(array_intersect($first, $second));

        $this->visit(['page' => 99])->assertInertia(fn (Assert $page) => $page->where('orders.current_page', 2)->has('orders.data', 5));
        $this->visit(['page' => 'abc'])->assertInertia(fn (Assert $page) => $page->where('orders.current_page', 1));
    }

    public function test_empty_list(): void
    {
        $this->visit()->assertOk()->assertInertia(fn (Assert $page) => $page->where('orders.total', 0)->has('orders.data', 0));
    }
}
