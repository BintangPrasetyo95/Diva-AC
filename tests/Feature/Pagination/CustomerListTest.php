<?php

namespace Tests\Feature\Pagination;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class CustomerListTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function visit(array $params = [])
    {
        return $this->actingAs($this->makeAdmin())->get(route('customers', $params));
    }

    private function ids($response, string $prop = 'customers'): array
    {
        return collect($response->viewData('page')['props'][$prop]['data'])->pluck('id')->all();
    }

    public function test_returns_first_page_of_20_with_cars_loaded(): void
    {
        $first = null;

        foreach (range(1, 25) as $i) {
            $c = $this->makeCustomer("Customer {$i}");
            $first ??= $c;
        }

        $this->makeCar($first, 'BE 1 AA');

        $this->visit(['sort' => 'id', 'dir' => 'asc'])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('customers')
            ->has('customers.data', 20)
            ->where('customers.total', 25)
            ->has('customers.data.0.mobils', 1)
            ->where('filters.sort', 'id')
        );
    }

    public function test_search_matches_name_phone_email_and_id(): void
    {
        $a = $this->makeCustomer('Siti Aminah', ['no_telp' => '0811111', 'email' => 'siti@example.com']);
        $this->makeCustomer('Joko', ['no_telp' => '0822222', 'email' => 'joko@example.com']);

        $this->visit(['search' => 'AMINAH'])->assertInertia(fn (Assert $page) => $page->where('customers.total', 1));
        $this->visit(['search' => '0822'])->assertInertia(fn (Assert $page) => $page->where('customers.total', 1)->where('customers.data.0.name', 'Joko'));
        $this->visit(['search' => 'siti@'])->assertInertia(fn (Assert $page) => $page->where('customers.total', 1));
        $this->visit(['search' => (string) $a->id])->assertInertia(fn (Assert $page) => $page->where('customers.data.0.id', $a->id));
    }

    public function test_gender_filter(): void
    {
        $this->makeCustomer('Pria', ['jenis_kelamin' => 'L']);
        $this->makeCustomer('Wanita', ['jenis_kelamin' => 'P']);

        $this->visit(['filter' => 'L'])->assertInertia(fn (Assert $page) => $page->where('customers.total', 1)->where('customers.data.0.name', 'Pria'));
        $this->visit(['filter' => 'P'])->assertInertia(fn (Assert $page) => $page->where('customers.total', 1)->where('customers.data.0.name', 'Wanita'));
    }

    public function test_sort_by_cars_desc_puts_the_customer_with_most_cars_first(): void
    {
        $few = $this->makeCustomer('Few');
        $many = $this->makeCustomer('Many');
        $this->makeCar($few, 'BE 1 AA');
        $this->makeCar($many, 'BE 2 AA');
        $this->makeCar($many, 'BE 3 AA');

        $this->visit(['sort' => 'cars', 'dir' => 'desc'])->assertInertia(fn (Assert $page) => $page
            ->where('customers.data.0.name', 'Many')
            ->has('customers.data.0.mobils', 2)
        );
    }

    public function test_default_sort_is_newest_first_and_ties_are_stable_across_pages(): void
    {
        foreach (range(1, 25) as $i) {
            $this->makeCustomer("Same {$i}", ['created_at' => '2025-01-01 10:00:00']);
        }

        $ids = array_merge($this->ids($this->visit(['page' => 1])), $this->ids($this->visit(['page' => 2])));

        $this->assertCount(25, array_unique($ids));
    }

    public function test_invalid_sort_falls_back_to_default(): void
    {
        $this->makeCustomer('One');

        $this->visit(['sort' => 'password', 'dir' => 'x', 'filter' => 'zzz'])->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('filters.sort', 'joined')
            ->where('filters.dir', 'desc')
            ->where('filters.filter', '')
        );
    }

    public function test_stats_cover_all_customers_regardless_of_search(): void
    {
        $this->travelTo(now()->setDate(2025, 6, 15)->setTime(12, 0));

        $a = $this->makeCustomer('This month');
        $this->makeCustomer('Last month', ['created_at' => '2025-05-20 10:00:00']);
        $this->makeCar($a, 'BE 1 AA');
        $this->makeCar($a, 'BE 2 AA');

        $this->visit(['search' => 'zzz'])->assertInertia(fn (Assert $page) => $page
            ->where('stats.totalCustomers', 2)
            ->where('stats.totalVehicles', 2)
            ->where('stats.newThisMonth', 1)
        );
    }

    public function test_wildcard_search_is_literal(): void
    {
        $this->makeCustomer('100% Real');
        $this->makeCustomer('1000 Fake');

        $this->visit(['search' => '100%'])->assertInertia(fn (Assert $page) => $page->where('customers.total', 1)->where('customers.data.0.name', '100% Real'));
    }
}
