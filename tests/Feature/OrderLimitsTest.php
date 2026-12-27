<?php

namespace Tests\Feature;

use App\Actions\SyncSparepartsAction;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** Who a public order belongs to, and the limits that keep orders and services within their columns. */
class OrderLimitsTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private const TOO_MANY = SyncSparepartsAction::MAX_QUANTITY + 1;

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.turnstile.secret' => 'test']);
        Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => true])]);
    }

    private function order(array $items, array $attrs = [])
    {
        return $this->postJson(route('spareparts.order'), [
            'customer_name' => 'Budi',
            'customer_phone' => '0812',
            'address' => 'Jl. Satu',
            'items' => $items,
            'cf-turnstile-response' => 'token',
            ...$attrs,
        ]);
    }

    public function test_an_order_belongs_to_the_logged_in_customer(): void
    {
        $part = $this->makeSparepart('Filter', 5);
        $customer = $this->makeCustomer('Budi');

        $this->actingAs($customer);
        $id = $this->order([['partId' => $part->id, 'jumlah' => 1]])->assertOk()->json('order_id');

        $this->assertSame($customer->id, PenjualanSparepart::find($id)->id_user);
        $this->get(route('admin.my-account'))->assertInertia(fn (Assert $page) => $page->where('sparepartOrders.0.id', $id));
        $this->get(route('invoice.show', ['type' => 'sparepart', 'id' => $id]))->assertOk();

        $this->actingAs($this->makeCustomer('Siti'));
        $this->get(route('invoice.show', ['type' => 'sparepart', 'id' => $id]))->assertForbidden();
    }

    public function test_orders_by_guests_and_staff_belong_to_nobody(): void
    {
        $part = $this->makeSparepart('Filter', 5);

        $this->order([['partId' => $part->id]], ['id_user' => User::factory()->create()->id])->assertOk();
        $this->actingAs($this->makeAdmin());
        $this->order([['partId' => $part->id]])->assertOk();

        $this->assertSame([null, null], PenjualanSparepart::pluck('id_user')->all());
    }

    public function test_only_public_parts_that_still_exist_can_be_ordered(): void
    {
        $hidden = $this->makeSparepart('Hidden', 5, ['is_public' => false]);
        $deleted = $this->makeSparepart('Deleted', 5);
        $deleted->delete();

        foreach ([$hidden->id, $deleted->id, 999999, 'abc', ['x']] as $id) {
            $this->order([['partId' => $id, 'jumlah' => 1]])->assertStatus(422)->assertJsonValidationErrors('items.0.partId');
        }

        $this->assertSame(0, PenjualanSparepart::count());
    }

    public function test_public_orders_have_upper_limits(): void
    {
        $part = $this->makeSparepart('Filter', 5);
        $line = ['partId' => $part->id, 'jumlah' => 1];

        $this->order([[...$line, 'jumlah' => self::TOO_MANY]])->assertJsonValidationErrors('items.0.jumlah');
        $this->order(array_fill(0, SyncSparepartsAction::MAX_LINES + 1, $line))->assertJsonValidationErrors('items');
        $this->order([$line], ['address' => str_repeat('x', 1001)])->assertJsonValidationErrors('address');

        $this->assertSame(0, PenjualanSparepart::count());
    }

    public function test_an_order_total_that_does_not_fit_the_column_is_refused_and_not_saved(): void
    {
        $part = $this->makeSparepart('Gold', 5, ['harga_sparepart' => 9000000000]);

        $this->order([['partId' => $part->id, 'jumlah' => 2]])->assertStatus(422)->assertJsonValidationErrors('items');

        $this->assertSame(0, PenjualanSparepart::count());
    }

    public function test_staff_orders_have_the_same_limits(): void
    {
        $part = $this->makeSparepart('Filter', 5);
        $order = $this->makeSale(['customer_name' => 'Budi']);
        $this->actingAs($this->makeAdmin());

        foreach ([['jumlah', self::TOO_MANY], ['harga_satuan', 99999999999]] as [$field, $value]) {
            $this->put(route('spareparts.sell.update', $order->id), [
                'customer_name' => 'Budi',
                'customer_phone' => '0812',
                'address' => 'Jl. Satu',
                'items' => [['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 1000, $field => $value]],
            ])->assertSessionHasErrors("items.0.{$field}");
        }
    }

    public function test_services_have_the_same_limits_on_every_endpoint(): void
    {
        $part = $this->makeSparepart('Filter', 5);
        $car = $this->makeCar($this->makeCustomer('Andi'), 'BE 1 AA');
        $mekanik = $this->makeMekanik();
        $service = $this->makeService($car, $mekanik);
        $this->actingAs($this->makeAdmin());

        $payload = [
            'id_mobil' => $car->id,
            'id_pelanggan' => $car->id_pelanggan,
            'no_polisi' => 'BE 2 BB',
            'merk' => 'Honda',
            'tipe' => 'Jazz',
            'id_mekanik' => $mekanik->id,
            'tanggal_service' => '2026-01-10',
            'tipe_service' => 'Cuci AC',
            'harga_service' => 0,
            'status_service' => 'antri',
            'spareparts' => [],
            'jasas' => [],
        ];
        $partLine = ['id' => $part->id, 'jumlah' => 1, 'harga_satuan' => 1000];
        $jasa = ['nama_jasa' => 'Cuci AC', 'harga_jasa' => 1000, 'jumlah' => 1];

        $cases = [
            'spareparts.0.jumlah' => ['spareparts' => [[...$partLine, 'jumlah' => self::TOO_MANY]]],
            'spareparts.0.harga_satuan' => ['spareparts' => [[...$partLine, 'harga_satuan' => 99999999999]]],
            'jasas.0.jumlah' => ['jasas' => [[...$jasa, 'jumlah' => self::TOO_MANY]]],
            'jasas.0.harga_jasa' => ['jasas' => [[...$jasa, 'harga_jasa' => 3000000000]]],
            // Every line is within its limits, but the total is not.
            'harga_service' => ['jasas' => [[...$jasa, 'harga_jasa' => 2000000000, 'jumlah' => 6]]],
        ];

        foreach ($cases as $field => $attrs) {
            $this->post(route('services.store'), [...$payload, ...$attrs])->assertSessionHasErrors($field);
            $this->post(route('services.store-with-car'), [...$payload, ...$attrs])->assertSessionHasErrors($field);
            $this->put(route('services.update', $service), [...$payload, ...$attrs])->assertSessionHasErrors($field);
        }

        // The columns are shorter than the old limits (100, 100 and 50).
        foreach (['merk' => 51, 'tipe' => 51, 'warna' => 31] as $field => $length) {
            $this->post(route('services.store-with-car'), [...$payload, $field => str_repeat('x', $length)])->assertSessionHasErrors($field);
        }

        $this->assertSame(1, Service::count());
        $this->assertDatabaseMissing('mobil', ['no_polisi' => 'BE 2 BB']);
    }
}
