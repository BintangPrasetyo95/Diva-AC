<?php

namespace Tests\Feature;

use App\Models\Mekanik;
use App\Models\Mobil;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminReportsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private Mobil $mobil;

    private Mekanik $mekanik;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);
        $mechanicUser = User::factory()->create(['role' => 'mekanik']);

        $this->mobil = Mobil::create(['id_pelanggan' => $customer->id, 'merk' => 'Toyota', 'no_polisi' => 'BE 1234 XX']);
        $this->mekanik = Mekanik::create(['user_id' => $mechanicUser->id, 'aktif' => true]);
    }

    private function service(string $date, float $paid): Service
    {
        return Service::create([
            'id_mobil' => $this->mobil->id,
            'id_mekanik' => $this->mekanik->id,
            'tanggal_service' => $date,
            'tipe_service' => 'Test',
            'bayar_service' => $paid,
        ]);
    }

    private function sale(string $date, float $paid): PenjualanSparepart
    {
        return PenjualanSparepart::create([
            'id_user' => $this->admin->id,
            'tanggal_penjualan' => $date,
            'bayar' => $paid,
        ]);
    }

    public function test_income_report_groups_the_year_by_month_and_filters_the_selected_month(): void
    {
        $this->service('2025-01-31', 100);
        $this->service('2025-03-01', 50);
        $this->service('2025-03-31', 30);
        $this->service('2024-03-15', 999); // other year
        $this->sale('2025-03-10', 25);

        $this->actingAs($this->admin)
            ->get(route('admin.income', ['year' => 2025, 'month' => 3]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('income')
                ->has('transactions', 3) // both March services (month edges included) + the sale
                ->where('serviceTotal', fn ($v) => (float) $v === 80.0)
                ->where('spareTotal', fn ($v) => (float) $v === 25.0)
                ->where('monthlyChart.0.service', fn ($v) => (float) $v === 100.0)
                ->where('monthlyChart.2.service', fn ($v) => (float) $v === 80.0)
                ->where('monthlyChart.2.sparepart', fn ($v) => (float) $v === 25.0)
                ->where('monthlyChart.2.total', fn ($v) => (float) $v === 105.0)
                ->where('monthlyChart.3.total', fn ($v) => (float) $v === 0.0)
            );
    }

    public function test_income_shows_who_placed_a_public_order(): void
    {
        $sale = fn (string $date, array $attrs) => $this->sale($date, 25)->update($attrs);
        $sale('2025-03-10', ['id_user' => null, 'customer_name' => 'Budi']);
        $sale('2025-03-09', ['customer_name' => 'Siti']);
        $sale('2025-03-08', []);
        $sale('2025-03-07', ['id_user' => null]);

        $this->actingAs($this->admin)
            ->get(route('admin.income', ['year' => 2025, 'month' => 3]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('transactions.0.customer', 'Budi')
                ->where('transactions.1.customer', 'Siti')
                ->where('transactions.2.customer', $this->admin->name)
                ->where('transactions.3.customer', '-')
            );
    }

    public function test_dashboard_revenue_uses_current_and_previous_month_ranges(): void
    {
        $this->travelTo(now()->setDate(2025, 3, 31)->setTime(12, 0));

        $this->service('2025-03-01', 100); // first day of this month
        $this->service('2025-03-31', 100); // last day of this month
        $this->service('2025-02-28', 100); // previous month (March 31 - 1 month must not overflow)
        $this->sale('2025-02-01', 100);
        $this->service('2025-01-31', 999); // two months ago, excluded

        $this->actingAs($this->admin)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('monthlyRevenue', fn ($v) => (float) $v === 200.0)
                ->where('revenueDelta', fn ($v) => (float) $v === 0.0) // 200 vs 200 previous
            );
    }
}
