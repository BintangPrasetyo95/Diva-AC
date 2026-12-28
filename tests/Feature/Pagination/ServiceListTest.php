<?php

namespace Tests\Feature\Pagination;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class ServiceListTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function visit(array $params = [])
    {
        return $this->actingAs($this->makeAdmin())->get(route('services', $params));
    }

    private function ids($response): array
    {
        return collect($response->viewData('page')['props']['services']['data'])->pluck('id')->all();
    }

    public function test_returns_first_page_of_20_with_relations_loaded(): void
    {
        $car = $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');
        $mekanik = $this->makeMekanik('Budi');

        foreach (range(1, 25) as $i) {
            $this->makeService($car, $mekanik);
        }

        $this->visit()->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('services')
            ->has('services.data', 20)
            ->where('services.total', 25)
            ->where('services.data.0.mobil.pelanggan.name', 'Owner')
            ->where('services.data.0.mekanik.user.name', 'Budi')
            ->has('services.data.0.spareparts', 0)
            ->has('services.data.0.jasas', 0)
        );
    }

    public function test_search_matches_customer_plate_and_id(): void
    {
        $mekanik = $this->makeMekanik();
        $a = $this->makeService($this->makeCar($this->makeCustomer('Siti Aminah'), 'BE 1111 AA'), $mekanik);
        $this->makeService($this->makeCar($this->makeCustomer('Joko'), 'BE 2222 BB'), $mekanik);

        $this->visit(['search' => 'AMINAH'])->assertInertia(fn (Assert $page) => $page->where('services.total', 1)->where('services.data.0.id', $a->id));
        $this->visit(['search' => 'be 2222'])->assertInertia(fn (Assert $page) => $page->where('services.total', 1));
        $this->visit(['search' => (string) $a->id])->assertInertia(fn (Assert $page) => $page->where('services.data.0.id', $a->id));
    }

    public function test_search_matches_phone_car_mechanic_job_and_number_with_prefix(): void
    {
        $siti = $this->makeCar($this->makeCustomer('Siti', ['no_telp' => '081234567890']), 'BE 1111 AA', ['model' => 'Avanza']);
        $joko = $this->makeCar($this->makeCustomer('Joko', ['no_telp' => '085700000000']), 'BE 2222 BB', ['merk' => 'Honda', 'model' => 'Jazz']);
        $a = $this->makeService($siti, $this->makeMekanik('Andi'), ['tipe_service' => 'Isi freon']);
        $b = $this->makeService($joko, $this->makeMekanik('Yudi'), ['tipe_service' => 'Cuci evaporator']);
        $a->jasas()->create(['nama_jasa' => 'Ganti selang', 'harga_jasa' => 1000, 'jumlah' => 1]);

        foreach (['0812345', 'avanza', 'toyota avanza', 'andi', 'FREON', 'selang', 'be1111aa', 'siti freon', "SRV-{$a->id}"] as $term) {
            $this->assertSame([$a->id], $this->ids($this->visit(['search' => $term])), $term);
        }

        $this->assertSame([$b->id], $this->ids($this->visit(['search' => 'jazz yudi'])));
        $this->assertSame([], $this->ids($this->visit(['search' => 'siti yudi'])));
    }

    public function test_date_range_includes_both_days_and_combines_with_the_status(): void
    {
        $car = $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();
        [$before, $first, $last, $after] = array_map(
            fn (string $date) => $this->makeService($car, $mekanik, ['tanggal_service' => $date])->id,
            ['2026-11-30', '2026-12-01', '2026-12-31', '2027-01-01'],
        );

        $this->assertSame([$last, $first], $this->ids($this->visit(['from' => '2026-12-01', 'to' => '2026-12-31'])));
        $this->assertSame([$after, $last], $this->ids($this->visit(['from' => '2026-12-31'])));
        $this->assertSame([$before], $this->ids($this->visit(['to' => '2026-11-30'])));
        $this->assertSame([], $this->ids($this->visit(['from' => '2026-12-01', 'filter' => 'selesai'])));
        $this->visit(['from' => 'x'])->assertInertia(fn (Assert $page) => $page->where('services.total', 4)->where('filters.from', ''));
    }

    public function test_status_filter(): void
    {
        $car = $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();

        foreach (['antri', 'proses', 'selesai', 'batal'] as $status) {
            $this->makeService($car, $mekanik, ['status_service' => $status]);
        }

        foreach (['antri', 'proses', 'selesai', 'batal'] as $status) {
            $this->visit(['filter' => $status])->assertInertia(fn (Assert $page) => $page
                ->where('services.total', 1)
                ->where('services.data.0.status_service', $status)
                ->where('filters.filter', $status));
        }
    }

    public function test_sorts_by_customer_mechanic_car_and_total(): void
    {
        $amy = $this->makeCustomer('Amy');
        $zed = $this->makeCustomer('Zed');
        $andi = $this->makeMekanik('Andi');
        $yudi = $this->makeMekanik('Yudi');
        $first = $this->makeService($this->makeCar($amy, 'BE 9 AA'), $yudi, ['total_service' => 100]);
        $second = $this->makeService($this->makeCar($zed, 'BE 1 AA'), $andi, ['total_service' => 500]);

        $this->visit(['sort' => 'customer', 'dir' => 'asc'])->assertInertia(fn (Assert $page) => $page->where('services.data.0.id', $first->id));
        $this->visit(['sort' => 'customer', 'dir' => 'desc'])->assertInertia(fn (Assert $page) => $page->where('services.data.0.id', $second->id));
        $this->visit(['sort' => 'mechanic', 'dir' => 'asc'])->assertInertia(fn (Assert $page) => $page->where('services.data.0.id', $second->id));
        $this->visit(['sort' => 'car', 'dir' => 'asc'])->assertInertia(fn (Assert $page) => $page->where('services.data.0.id', $second->id));
        $this->visit(['sort' => 'total', 'dir' => 'desc'])->assertInertia(fn (Assert $page) => $page->where('services.data.0.id', $second->id));
    }

    public function test_service_whose_car_was_deleted_is_still_listed_when_sorting_by_relations(): void
    {
        $car = $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');
        $service = $this->makeService($car, $this->makeMekanik());
        $car->delete();

        foreach (['customer', 'car', 'mechanic'] as $sort) {
            $this->visit(['sort' => $sort])->assertOk()->assertInertia(fn (Assert $page) => $page->where('services.total', 1)->where('services.data.0.id', $service->id));
        }
    }

    public function test_ties_are_stable_across_pages(): void
    {
        $car = $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();

        foreach (range(1, 25) as $i) {
            $this->makeService($car, $mekanik, ['tanggal_service' => '2025-01-01']);
        }

        $ids = array_merge($this->ids($this->visit(['page' => 1])), $this->ids($this->visit(['page' => 2])));

        $this->assertCount(25, array_unique($ids));
    }

    public function test_stats_cover_all_services_regardless_of_filter_and_search(): void
    {
        $car = $this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();
        $this->makeService($car, $mekanik, ['status_service' => 'antri']);
        $this->makeService($car, $mekanik, ['status_service' => 'antri']);
        $this->makeService($car, $mekanik, ['status_service' => 'proses']);
        $this->makeService($car, $mekanik, ['status_service' => 'selesai']);
        $this->makeService($car, $mekanik, ['status_service' => 'batal']);

        $this->visit(['filter' => 'selesai', 'search' => 'zzz'])->assertInertia(fn (Assert $page) => $page
            ->where('stats.total', 5)
            ->where('stats.pending', 2)
            ->where('stats.inProgress', 1)
            ->where('stats.completed', 1)
        );
    }

    public function test_invalid_sort_filter_and_page_fall_back(): void
    {
        $this->makeService($this->makeCar($this->makeCustomer('Owner'), 'BE 1 AA'), $this->makeMekanik());

        $this->visit(['sort' => 'password', 'dir' => 'x', 'filter' => 'bogus', 'page' => '-1'])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('filters.sort', 'date')
            ->where('filters.dir', 'desc')
            ->where('filters.filter', '')
            ->where('services.current_page', 1)
        );
    }

    public function test_wildcard_search_is_literal(): void
    {
        $mekanik = $this->makeMekanik();
        $this->makeService($this->makeCar($this->makeCustomer('100% Real'), 'BE 1 AA'), $mekanik);
        $this->makeService($this->makeCar($this->makeCustomer('1000 Fake'), 'BE 2 AA'), $mekanik);

        $this->visit(['search' => '100%'])->assertInertia(fn (Assert $page) => $page->where('services.total', 1));
    }
}
