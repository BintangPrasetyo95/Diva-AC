<?php

namespace App\Actions;

use App\Models\Mobil;
use App\Models\Pelanggan;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreateCustomerAndCarAction
{
    /**
     * Creates a new customer (Pelanggan) and a new car (Mobil) associated with them.
     *
     * @param  array  $data  The validated data containing customer and car details.
     * @return Mobil The newly created car instance.
     */
    public function execute(array $data): Mobil
    {
        return DB::transaction(function () use ($data) {
            $user = Pelanggan::create([
                'name' => $data['nama_pelanggan'],
                'username' => $this->freeUsername($data['nama_pelanggan']),
                'email' => $data['email'] ?? null,
                'no_telp' => $data['no_telp'],
                'alamat' => $data['alamat'] ?? null,
                'jenis_kelamin' => $data['jenis_kelamin'] ?? null,
                'role' => 'customer',
                // Nobody knows this password; the customer sets their own through "forgot password".
                'password' => Str::random(40),
                'tanggal_daftar' => now(),
            ]);

            return Mobil::create([
                'id_pelanggan' => $user->id,
                'merk' => $data['merk'],
                'model' => $data['model'] ?? null,
                'no_polisi' => $data['no_polisi'],
                'tahun' => $data['tahun'] ?? null,
                'warna' => $data['warna'] ?? null,
                'keterangan' => $data['keterangan'] ?? null,
            ]);
        });
    }

    /** The name plus a number that no account has, not even a deleted one: the unique index covers those too. */
    private function freeUsername(string $name): string
    {
        $base = Str::substr(Str::lower(str_replace(' ', '', $name)), 0, 230); // leaves room for the number
        $max = 999;

        while (User::withTrashed()->where('username', $username = $base.random_int(100, $max))->exists()) {
            $max = min($max * 10, 999999999); // a common name: draw from a wider range
        }

        return $username;
    }
}
