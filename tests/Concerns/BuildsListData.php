<?php

namespace Tests\Concerns;

use App\Models\Mekanik;
use App\Models\Mobil;
use App\Models\PenjualanSparepart;
use App\Models\Service;
use App\Models\Sparepart;
use App\Models\User;

trait BuildsListData
{
    protected function makeAdmin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    protected function makeCustomer(string $name, array $attrs = []): User
    {
        return User::factory()->create(['name' => $name, 'role' => 'customer', ...$attrs]);
    }

    protected function makeCar(User $owner, string $plate, array $attrs = []): Mobil
    {
        return Mobil::create(['id_pelanggan' => $owner->id, 'merk' => 'Toyota', 'no_polisi' => $plate, ...$attrs]);
    }

    protected function makeMekanik(string $name = 'Budi'): Mekanik
    {
        $user = User::factory()->create(['name' => $name, 'role' => 'mekanik']);

        return Mekanik::create(['user_id' => $user->id, 'aktif' => true]);
    }

    protected function makeService(Mobil $car, Mekanik $mekanik, array $attrs = []): Service
    {
        return Service::create([
            'id_mobil' => $car->id,
            'id_mekanik' => $mekanik->id,
            'tanggal_service' => now()->toDateString(),
            'tipe_service' => 'Test',
            'status_service' => 'antri',
            ...$attrs,
        ]);
    }

    protected function makeSale(array $attrs = []): PenjualanSparepart
    {
        return PenjualanSparepart::create([
            'id_user' => $this->makeAdmin()->id,
            'tanggal_penjualan' => now()->toDateString(),
            'status' => 'pending',
            ...$attrs,
        ]);
    }

    protected function makeSparepart(string $name, int $stock, array $attrs = []): Sparepart
    {
        return Sparepart::create([
            'nama_sparepart' => $name,
            'tipe_sparepart' => 'General',
            'harga_sparepart' => 1000,
            'stock_sparepart' => $stock,
            ...$attrs,
        ]);
    }
}
