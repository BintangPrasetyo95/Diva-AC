<?php

namespace App\Actions;

use App\Models\Service;

class SyncJasasAction
{
    public function execute(Service $service, ?array $jasas): float
    {
        $service->jasas()->delete();

        if (empty($jasas)) {
            return 0.0;
        }

        $total = 0.0;

        foreach ($jasas as $jasa) {
            $harga = (float) ($jasa['harga_jasa'] ?? 0);
            $jumlah = (int) ($jasa['jumlah'] ?? 1);

            $service->jasas()->create([
                'nama_jasa' => $jasa['nama_jasa'],
                'harga_jasa' => $harga,
                'jumlah' => $jumlah,
            ]);

            $total += $harga * $jumlah;
        }

        return $total;
    }
}
