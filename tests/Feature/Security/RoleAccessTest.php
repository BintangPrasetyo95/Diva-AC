<?php

namespace Tests\Feature\Security;

use App\Models\Booking;
use App\Models\GalleryItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route;
use Illuminate\Support\Str;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

/** Who may open which admin route. Written out by hand, so loosening a route by accident fails here. */
class RoleAccessTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    /** For every logged-in user; the controllers check whose record it is. */
    private const EVERYONE = [
        'GET admin/dashboard',
        'GET admin/my-account',
        'GET admin/services/{id}',
        'GET admin/invoice',
    ];

    private const STAFF = [
        'GET admin/inventory',
        'POST admin/inventory',
        'PUT admin/inventory/{sparepart}',
        'DELETE admin/inventory/{sparepart}',
        'GET admin/inventory/{sparepart}/history',
        'GET admin/services',
        'POST admin/services',
        'POST admin/services/with-car',
        'PUT admin/services/{service}',
        'PATCH admin/services/{service}/pay',
        'DELETE admin/services/{service}',
        'GET admin/booking-queue',
        'POST admin/booking-queue',
        'PATCH admin/booking-queue/{booking}/status',
        'PATCH admin/booking-queue/{booking}/reschedule',
        'GET admin/customers',
        'POST admin/customers',
        'PUT admin/customers/{customer}',
        'DELETE admin/customers/{customer}',
        'POST admin/customers/{customer}/mobils',
        'GET admin/cars',
        'POST admin/cars',
        'PUT admin/cars/{car}',
        'POST admin/cars/with-user',
    ];

    private const ADMIN = [
        'GET admin/spareparts/sell',
        'PUT admin/spareparts/sell/{id}',
        'PATCH admin/spareparts/sell/{id}/verify',
        'PATCH admin/spareparts/sell/{id}/cancel',
        'POST admin/store-status',
        'DELETE admin/store-status',
        'GET admin/gallery',
        'POST admin/gallery',
        'PATCH admin/gallery/{id}',
        'DELETE admin/gallery/{id}',
        'GET admin/users',
        'POST admin/users',
        'PUT admin/users/{user}',
        'DELETE admin/users/{user}',
        'GET admin/income',
        'GET admin/backups',
        'POST admin/backups',
        'GET admin/backups/{file}',
        'GET admin/landing-services',
        'PATCH admin/landing-services',
        'GET admin/workshop-settings',
        'PATCH admin/workshop-settings',
    ];

    public function test_every_admin_route_is_listed_here(): void
    {
        $routes = collect(app('router')->getRoutes()->getRoutes())
            ->filter(fn (Route $route) => Str::startsWith($route->uri(), 'admin/'))
            ->map(fn (Route $route) => $route->methods()[0].' '.$route->uri());

        $this->assertEqualsCanonicalizing([...self::EVERYONE, ...self::STAFF, ...self::ADMIN], $routes->values()->all());
    }

    public function test_guests_are_sent_to_the_login_page(): void
    {
        foreach ([...self::EVERYONE, ...self::STAFF, ...self::ADMIN] as $route) {
            [$method, $uri] = explode(' ', $route);

            $response = $this->call($method, '/'.preg_replace('/\{\w+\}/', '1', str_replace('{file}', '1.zip', $uri)));

            $this->assertTrue($response->isRedirect(route('login')), "A guest got {$response->status()} from {$route}.");
        }
    }

    public function test_customers_cannot_use_the_staff_and_admin_routes(): void
    {
        $this->assertAllForbidden($this->makeCustomer('Siti'), [...self::STAFF, ...self::ADMIN]);
    }

    public function test_mechanics_cannot_use_the_admin_routes(): void
    {
        $this->assertAllForbidden($this->makeMekanik('Joko')->user, self::ADMIN);
    }

    public function test_mechanics_can_open_the_staff_pages(): void
    {
        $this->actingAs($this->makeMekanik()->user);

        foreach (['inventory', 'services', 'admin.booking-queue', 'customers', 'cars'] as $name) {
            $this->get(route($name))->assertOk();
        }
    }

    public function test_a_mechanic_cannot_change_or_delete_an_admin_through_the_customers_page(): void
    {
        $admin = $this->makeAdmin();
        $this->actingAs($this->makeMekanik()->user);

        $this->put(route('customers.update', $admin->id), [
            'nama_pelanggan' => 'Taken over',
            'no_telp' => '0812',
            'email' => 'taken@example.com',
            'jenis_kelamin' => 'L',
            'alamat' => 'Jl. Satu',
        ])->assertNotFound();
        $this->delete(route('customers.destroy', $admin->id))->assertNotFound();

        $this->assertSame($admin->email, User::findOrFail($admin->id)->email);
    }

    public function test_only_the_owner_can_see_a_service_and_its_invoice(): void
    {
        $owner = $this->makeCustomer('Andi');
        $service = $this->makeService($this->makeCar($owner, 'BE 1 AA'), $this->makeMekanik());
        $urls = [route('services.details', $service->id), route('invoice.show', ['type' => 'service', 'id' => $service->id])];

        $this->actingAs($owner);
        foreach ($urls as $url) {
            $this->get($url)->assertOk();
        }

        $this->actingAs($this->makeCustomer('Siti'));
        foreach ($urls as $url) {
            $this->get($url)->assertForbidden();
        }

        // Deleting a customer deletes their cars, but not the services.
        $this->actingAs($this->makeAdmin())->delete(route('customers.destroy', $owner->id));

        $this->actingAs($this->makeCustomer('Dewi'));
        foreach ($urls as $url) {
            $this->get($url)->assertForbidden();
        }
    }

    /**
     * Uses records that exist: a missing one gives a 404 before the role is checked.
     *
     * @param  list<string>  $routes
     */
    private function assertAllForbidden(User $user, array $routes): void
    {
        $customer = $this->makeCustomer('Andi');
        $car = $this->makeCar($customer, 'BE 1 AA');
        $ids = [
            '{sparepart}' => $this->makeSparepart('Filter', 5)->id,
            '{service}' => $this->makeService($car, $this->makeMekanik())->id,
            '{booking}' => Booking::create([
                'customer_name' => 'Andi',
                'customer_phone' => '0812',
                'car_model' => 'Avanza',
                'booking_date' => now()->toDateString(),
                'booking_time' => '10:00',
                'service_type' => 'freon',
                'queue_order' => 1,
            ])->id,
            '{customer}' => $customer->id,
            '{car}' => $car->id,
            '{user}' => $customer->id,
            '{file}' => '2026-01-01-12-00-00.zip',
        ];
        $sale = $this->makeSale()->id;
        $image = GalleryItem::create(['image_path' => '/img/a.png', 'order' => 1])->id;

        $this->actingAs($user);

        foreach ($routes as $route) {
            [$method, $uri] = explode(' ', $route);
            $id = str_contains($uri, 'gallery') ? $image : $sale;

            $status = $this->call($method, '/'.strtr($uri, [...$ids, '{id}' => $id]))->status();

            $this->assertSame(403, $status, "A {$user->role} got {$status} from {$route}.");
        }
    }
}
