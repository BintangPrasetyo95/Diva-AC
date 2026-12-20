<?php

namespace Tests\Feature\Pagination;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class CarListTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function visit(array $params = [])
    {
        return $this->actingAs($this->makeAdmin())->get(route('cars', $params));
    }

    private function ids($response): array
    {
        return collect($response->viewData('page')['props']['cars']['data'])->pluck('id')->all();
    }

    public function test_returns_first_page_of_20_with_owner_and_services_loaded(): void
    {
        $owner = $this->makeCustomer('Owner');
        $first = null;

        foreach (range(1, 25) as $i) {
            $car = $this->makeCar($owner, sprintf('BE %04d AA', $i));
            $first ??= $car;
        }

        $this->makeService($first, $this->makeMekanik());

        $this->visit(['sort' => 'plate', 'dir' => 'asc'])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('cars')
            ->has('cars.data', 20)
            ->where('cars.total', 25)
            ->where('cars.data.0.no_polisi', 'BE 0001 AA')
            ->where('cars.data.0.pelanggan.name', 'Owner')
            ->has('cars.data.0.services', 1)
        );
    }

    public function test_search_matches_plate_brand_model_id_and_owner_name(): void
    {
        $siti = $this->makeCustomer('Siti Aminah');
        $joko = $this->makeCustomer('Joko');
        $a = $this->makeCar($siti, 'BE 1111 AA', ['merk' => 'Honda', 'model' => 'Jazz']);
        $this->makeCar($joko, 'BE 2222 BB', ['merk' => 'Suzuki', 'model' => 'Ertiga']);

        $this->visit(['search' => 'be 1111'])->assertInertia(fn (Assert $page) => $page->where('cars.total', 1));
        $this->visit(['search' => 'SUZUKI'])->assertInertia(fn (Assert $page) => $page->where('cars.total', 1)->where('cars.data.0.merk', 'Suzuki'));
        $this->visit(['search' => 'jazz'])->assertInertia(fn (Assert $page) => $page->where('cars.total', 1)->where('cars.data.0.id', $a->id));
        $this->visit(['search' => 'aminah'])->assertInertia(fn (Assert $page) => $page->where('cars.total', 1)->where('cars.data.0.id', $a->id));
        $this->visit(['search' => (string) $a->id])->assertInertia(fn (Assert $page) => $page->where('cars.data.0.id', $a->id));
    }

    public function test_owner_search_lists_each_matching_car_once(): void
    {
        $owner = $this->makeCustomer('Same Owner');
        $this->makeCar($owner, 'BE 1 AA');
        $this->makeCar($owner, 'BE 2 AA');

        $this->visit(['search' => 'same owner'])->assertInertia(fn (Assert $page) => $page->where('cars.total', 2)->has('cars.data', 2));
    }

    public function test_sort_by_customer_and_plate(): void
    {
        $zed = $this->makeCustomer('Zed');
        $amy = $this->makeCustomer('Amy');
        $this->makeCar($zed, 'BE 1 AA');
        $this->makeCar($amy, 'BE 9 AA');

        $this->visit(['sort' => 'customer', 'dir' => 'asc'])->assertInertia(fn (Assert $page) => $page->where('cars.data.0.pelanggan.name', 'Amy'));
        $this->visit(['sort' => 'customer', 'dir' => 'desc'])->assertInertia(fn (Assert $page) => $page->where('cars.data.0.pelanggan.name', 'Zed'));
        $this->visit(['sort' => 'plate', 'dir' => 'desc'])->assertInertia(fn (Assert $page) => $page->where('cars.data.0.no_polisi', 'BE 9 AA'));
    }

    public function test_default_sort_is_newest_first_and_ties_are_stable_across_pages(): void
    {
        $owner = $this->makeCustomer('Owner');

        foreach (range(1, 25) as $i) {
            $this->makeCar($owner, "BE {$i} AA", ['created_at' => '2025-01-01 10:00:00']);
        }

        $ids = array_merge($this->ids($this->visit(['page' => 1])), $this->ids($this->visit(['page' => 2])));

        $this->assertCount(25, array_unique($ids));
    }

    public function test_invalid_sort_and_page_fall_back(): void
    {
        $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');

        $this->visit(['sort' => 'password', 'dir' => 'x', 'page' => 'abc'])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('filters.sort', 'date')
            ->where('filters.dir', 'desc')
            ->where('cars.current_page', 1)
        );
    }

    public function test_stats_cover_all_cars_regardless_of_search(): void
    {
        $owner = $this->makeCustomer('Owner');
        $serviced = $this->makeCar($owner, 'BE 1 AA');
        $this->makeCar($owner, 'BE 2 AA');
        $this->makeService($serviced, $this->makeMekanik());
        $this->makeService($serviced, $this->makeMekanik('Andi'));

        $this->visit(['search' => 'zzz'])->assertInertia(fn (Assert $page) => $page
            ->where('stats.totalCars', 2)
            ->where('stats.carsWithService', 1)
        );
    }

    public function test_wildcard_search_is_literal(): void
    {
        $owner = $this->makeCustomer('Owner');
        $this->makeCar($owner, 'BE 1 AA', ['merk' => '100% Real']);
        $this->makeCar($owner, 'BE 2 AA', ['merk' => '1000 Fake']);

        $this->visit(['search' => '100%'])->assertInertia(fn (Assert $page) => $page->where('cars.total', 1)->where('cars.data.0.merk', '100% Real'));
    }
}
