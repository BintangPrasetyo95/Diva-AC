<?php

namespace Tests\Feature\Pagination;

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class PartialReloadTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    /** SQL of every query run by an Inertia partial reload of $component asking only for $props. */
    private function partialReloadQueries(string $routeName, string $component, string $props): array
    {
        $admin = $this->makeAdmin();
        DB::enableQueryLog();

        $this->actingAs($admin)->get(route($routeName), [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(Request::create('/')),
            'X-Inertia-Partial-Component' => $component,
            'X-Inertia-Partial-Data' => $props,
        ])->assertOk();

        return array_column(DB::getQueryLog(), 'query');
    }

    public function test_services_partial_reload_skips_the_option_lists(): void
    {
        $queries = $this->partialReloadQueries('services', 'services', 'services,filters,stats');

        $this->assertEmpty(preg_grep('/"mekanik" where "aktif"/', $queries), 'mekaniks option list was queried');
        $this->assertEmpty(preg_grep('/from "sparepart" where "stock_sparepart" > ?/', $queries), 'spareparts option list was queried');
    }

    public function test_cars_partial_reload_skips_the_customer_option_list(): void
    {
        $queries = $this->partialReloadQueries('cars', 'cars', 'cars,filters,stats');

        $this->assertEmpty(preg_grep('/order by "name" asc/', $queries), 'customers option list was queried');
    }
}
