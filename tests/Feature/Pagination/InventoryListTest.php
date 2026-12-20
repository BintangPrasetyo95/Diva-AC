<?php

namespace Tests\Feature\Pagination;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class InventoryListTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function visit(array $params = [])
    {
        return $this->actingAs($this->makeAdmin())->get(route('inventory', $params));
    }

    public function test_returns_first_page_of_20_with_totals(): void
    {
        foreach (range(1, 25) as $i) {
            $this->makeSparepart(sprintf('Part %02d', $i), 10);
        }

        $this->visit()->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('inventory')
            ->has('spareparts.data', 20)
            ->where('spareparts.total', 25)
            ->where('spareparts.last_page', 2)
            ->where('spareparts.data.0.nama_sparepart', 'Part 01')
            ->where('filters.sort', 'name')
            ->where('filters.dir', 'asc')
        );
    }

    public function test_search_matches_name_type_and_id_case_insensitively(): void
    {
        $a = $this->makeSparepart('Compressor', 10, ['tipe_sparepart' => 'AC']);
        $this->makeSparepart('Filter', 10, ['tipe_sparepart' => 'Engine']);

        $this->visit(['search' => 'COMPRESS'])->assertInertia(fn (Assert $page) => $page->where('spareparts.total', 1));
        $this->visit(['search' => 'engine'])->assertInertia(fn (Assert $page) => $page->where('spareparts.total', 1)->where('spareparts.data.0.nama_sparepart', 'Filter'));
        $this->visit(['search' => (string) $a->id])->assertInertia(fn (Assert $page) => $page->where('spareparts.data.0.id', $a->id));
    }

    public function test_status_filter(): void
    {
        $this->makeSparepart('Out', 0);
        $this->makeSparepart('Low', 3);
        $this->makeSparepart('Normal', 10);

        $this->visit(['filter' => 'Low'])->assertInertia(fn (Assert $page) => $page->where('spareparts.total', 1)->where('spareparts.data.0.nama_sparepart', 'Low')->where('filters.filter', 'Low'));
        $this->visit(['filter' => 'Out of Stock'])->assertInertia(fn (Assert $page) => $page->where('spareparts.total', 1)->where('spareparts.data.0.nama_sparepart', 'Out'));
        $this->visit(['filter' => 'Normal'])->assertInertia(fn (Assert $page) => $page->where('spareparts.total', 1)->where('spareparts.data.0.nama_sparepart', 'Normal'));
    }

    public function test_sort_by_stock_desc_with_stable_tiebreak(): void
    {
        foreach (range(1, 25) as $i) {
            $this->makeSparepart("Part {$i}", 5);
        }

        $ids = [];

        foreach ([1, 2] as $page) {
            $response = $this->visit(['sort' => 'stock', 'dir' => 'desc', 'page' => $page]);
            $ids = array_merge($ids, collect($response->viewData('page')['props']['spareparts']['data'])->pluck('id')->all());
        }

        $this->assertCount(25, array_unique($ids));
    }

    public function test_invalid_sort_and_page_fall_back(): void
    {
        foreach (range(1, 25) as $i) {
            $this->makeSparepart("Part {$i}", 5);
        }

        $this->visit(['sort' => 'password', 'dir' => 'x', 'page' => 99])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('filters.sort', 'name')
            ->where('filters.dir', 'asc')
            ->where('spareparts.current_page', 2)
        );
    }

    public function test_wildcard_search_is_literal(): void
    {
        $this->makeSparepart('50% off', 1);
        $this->makeSparepart('5000', 1);

        $this->visit(['search' => '50%'])->assertInertia(fn (Assert $page) => $page->where('spareparts.total', 1)->where('spareparts.data.0.nama_sparepart', '50% off'));
    }

    public function test_stats_ignore_search_and_filter(): void
    {
        $this->makeSparepart('Out', 0, ['harga_sparepart' => 100]);
        $this->makeSparepart('Low', 3, ['harga_sparepart' => 200]);
        $this->makeSparepart('Normal', 10, ['harga_sparepart' => 300]);

        $this->visit(['search' => 'zzz', 'filter' => 'Normal'])->assertInertia(fn (Assert $page) => $page
            ->where('stats.totalItems', 3)
            ->where('stats.lowStockItems', 1)
            ->where('stats.totalValue', fn ($v) => (float) $v === 3600.0)
        );
    }

    public function test_empty_result(): void
    {
        $this->makeSparepart('Something', 1);

        $this->visit(['search' => 'nomatch'])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('spareparts.total', 0)
            ->has('spareparts.data', 0)
        );
    }
}
