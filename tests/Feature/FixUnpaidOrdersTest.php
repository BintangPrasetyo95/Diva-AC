<?php

namespace Tests\Feature;

use App\Models\PenjualanSparepart;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class FixUnpaidOrdersTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private PenjualanSparepart $first;

    private PenjualanSparepart $second;

    private Service $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->first = $this->makeSale(['status' => 'selesai', 'total_harga' => 150000, 'customer_name' => 'Budi']);
        $this->second = $this->makeSale(['status' => 'selesai', 'total_harga' => 75000, 'customer_name' => 'Siti']);
        $this->service = $this->makeService($this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA'), $this->makeMekanik(), ['status_service' => 'selesai', 'total_service' => 200000]);
    }

    private function assertPaid(float $first, float $second): void
    {
        $this->assertEquals([$first, $second], [$this->first->fresh()->bayar, $this->second->fresh()->bayar]);
        $this->assertEquals(0, $this->service->fresh()->bayar_service);
    }

    public function test_it_only_previews_by_default(): void
    {
        $this->artisan('orders:fix-unpaid')
            ->expectsOutputToContain('2 verified order(s) with 0 paid, Rp 225.000')
            ->expectsOutputToContain('1 completed service(s) with 0 paid')
            ->expectsOutputToContain('Preview only, nothing was changed.')
            ->assertSuccessful();

        $this->assertPaid(0, 0);
    }

    public function test_apply_pays_the_orders_once_and_never_the_services(): void
    {
        $pending = $this->makeSale(['total_harga' => 5000]);
        $cancelled = $this->makeSale(['status' => 'batal', 'total_harga' => 5000]);
        $deleted = $this->makeSale(['status' => 'selesai', 'total_harga' => 5000]);
        $deleted->delete();
        $partly = $this->makeSale(['status' => 'selesai', 'total_harga' => 5000, 'bayar' => 2000]);

        $this->artisan('orders:fix-unpaid', ['--apply' => true])->expectsOutputToContain('2 order(s) marked as fully paid')->assertSuccessful();
        $this->assertPaid(150000, 75000);

        // Safe to run twice, also when a total changed in between.
        $this->first->update(['total_harga' => 1]);
        $this->artisan('orders:fix-unpaid', ['--apply' => true])->expectsOutputToContain('0 order(s) marked as fully paid')->assertSuccessful();
        $this->assertPaid(150000, 75000);

        $this->assertEquals([0, 0, 2000, 0], [$pending->fresh()->bayar, $cancelled->fresh()->bayar, $partly->fresh()->bayar, $deleted->fresh()->bayar]);
    }

    public function test_it_can_be_limited_to_some_orders(): void
    {
        $this->artisan('orders:fix-unpaid', ['ids' => [$this->second->id, 999999], '--apply' => true])
            ->expectsOutputToContain('skipped: 999999')
            ->expectsOutputToContain('1 order(s) marked as fully paid')
            ->assertSuccessful();

        $this->assertPaid(0, 75000);
    }

    public function test_wrong_ids_never_select_every_order(): void
    {
        $this->artisan('orders:fix-unpaid', ['ids' => ['999999'], '--apply' => true])->assertSuccessful();
        $this->artisan('orders:fix-unpaid', ['ids' => [$this->first->id, 'all'], '--apply' => true])->assertFailed();

        $this->assertPaid(0, 0);
    }
}
