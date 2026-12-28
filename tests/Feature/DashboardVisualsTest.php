<?php

namespace Tests\Feature;

use App\Models\StoreSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class DashboardVisualsTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    /** Open on weekdays; Saturday has impossible times and Sunday is closed. */
    private function store(): StoreSetting
    {
        $weekday = ['open' => '08:00', 'close' => '17:00', 'is_closed' => false];

        return StoreSetting::create(['name' => 'Diva AC', 'opening_hours' => [
            ...array_fill_keys(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], $weekday),
            'Saturday' => ['open' => '17:00', 'close' => '08:00', 'is_closed' => false],
            'Sunday' => ['open' => null, 'close' => null, 'is_closed' => true],
        ]]);
    }

    /** 2025-03-03 is a Monday. */
    public static function moments(): array
    {
        return [
            'before opening' => ['2025-03-03 07:59', false, 0, 'monday'],
            'opening time' => ['2025-03-03 08:00', true, 1, 'tuesday'],
            'closing time' => ['2025-03-03 17:00', true, 1, 'tuesday'],
            'after closing' => ['2025-03-03 17:01', false, 1, 'tuesday'],
            'friday evening' => ['2025-03-07 18:00', false, 3, 'monday'],
            'times that make no sense' => ['2025-03-08 12:00', false, 2, 'monday'],
            'closed day' => ['2025-03-09 12:00', false, 1, 'monday'],
        ];
    }

    #[DataProvider('moments')]
    public function test_the_store_status_follows_the_opening_hours(string $moment, bool $isOpen, int $inDays, string $day): void
    {
        $store = $this->store();
        $this->travelTo($moment);

        $status = $store->status();

        $this->assertSame($isOpen, $status['is_open']);
        $this->assertSame($isOpen, $store->isOpenNow());
        $this->assertFalse($status['is_manual']);
        $this->assertSame(['in_days' => $inDays, 'day' => $day, 'time' => '08:00'], $status['next']);
    }

    public function test_a_store_without_opening_hours_is_closed(): void
    {
        $status = (new StoreSetting)->status();

        $this->assertFalse($status['is_open']);
        $this->assertNull($status['hours']);
        $this->assertNull($status['next']);
    }

    public function test_a_manual_status_can_be_undone_and_ends_at_midnight(): void
    {
        $store = $this->store();
        $this->travelTo('2025-03-03 12:00');
        $this->actingAs($this->makeAdmin());

        $this->post(route('store-status.toggle'), ['is_open' => false]);
        $this->assertFalse($store->status()['is_open']);
        $this->assertTrue($store->status()['is_manual']);

        $this->delete(route('store-status.reset'))->assertRedirect();
        $this->assertTrue($store->status()['is_open']);
        $this->assertFalse($store->status()['is_manual']);

        $this->post(route('store-status.toggle'), ['is_open' => false]);
        $this->travelTo('2025-03-04 12:00');
        $this->assertTrue($store->status()['is_open']);
    }

    public function test_open_services_always_count_and_finished_ones_only_this_month(): void
    {
        $this->travelTo('2025-03-31 12:00');
        $car = $this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();
        foreach ([['antri', '2024-01-01'], ['antri', '2025-03-31'], ['proses', '2025-02-28'], ['selesai', '2025-03-01'], ['selesai', '2025-02-28'], ['batal', '2025-03-31']] as [$status, $date]) {
            $this->makeService($car, $mekanik, ['status_service' => $status, 'tanggal_service' => $date]);
        }

        $this->actingAs($this->makeAdmin())->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->where('serviceCounts', ['antri' => 2, 'proses' => 1, 'selesai' => 1]));
    }

    public function test_the_income_of_six_months_crosses_the_year(): void
    {
        $this->travelTo('2025-03-31 12:00');
        $car = $this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();
        foreach (['2024-09-30' => 999, '2024-10-01' => 10, '2025-03-31' => 60] as $date => $paid) {
            $this->makeService($car, $mekanik, ['tanggal_service' => $date, 'bayar_service' => $paid]);
        }
        $this->makeSale(['tanggal_penjualan' => '2024-12-31', 'bayar' => 25]);

        $this->actingAs($this->makeAdmin())->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->has('incomeMonths', 6)
            ->where('incomeMonths.0.year', 2024)
            ->where('incomeMonths.0.month', 10)
            ->where('incomeMonths.0.total', fn ($total) => (float) $total === 10.0)
            ->where('incomeMonths.2.sparepart', fn ($total) => (float) $total === 25.0)
            ->where('incomeMonths.5.month', 3)
            ->where('incomeMonths.5.service', fn ($total) => (float) $total === 60.0));
    }

    public function test_mechanics_get_no_income(): void
    {
        $this->actingAs($this->makeMekanik()->user)->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->has('serviceCounts')
            ->missing('monthlyRevenue')
            ->missing('revenueDelta')
            ->missing('incomeMonths')
            ->missing('storeStatus'));
    }
}
