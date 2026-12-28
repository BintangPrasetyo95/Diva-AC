<?php

namespace App\Actions;

use App\Models\Service;
use App\Models\Sparepart;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;

class SyncSparepartsAction
{
    /** Limits for the validation rules of every endpoint that saves part lines. */
    public const MAX_LINES = 50;

    public const MAX_QUANTITY = 1000;

    /** The largest amount a decimal(12, 2) column can hold. */
    public const MAX_AMOUNT = 9999999999.99;

    /**
     * Syncs spareparts to a model (Service or PenjualanSparepart) and returns the total price.
     *
     * The pivot holds one row per part, so repeated parts are merged into one line.
     *
     * @param  Model  $model  The model that has a `spareparts()` BelongsToMany relationship.
     * @param  array|null  $items  Array of items containing 'id' (or 'partId') and 'jumlah'.
     *                             It can optionally contain 'harga_satuan', but if missing, it will fetch from DB.
     * @return float The total price of the synced spareparts.
     *
     * @throws ValidationException When the same part is given with two different prices, or the total is too large to store.
     */
    public function execute(Model $model, ?array $items): float
    {
        if (empty($items)) {
            $model->spareparts()->sync([]);

            return 0.0;
        }

        $syncData = [];

        foreach ($items as $item) {
            $partId = (int) ($item['id'] ?? $item['partId']);
            $jumlah = (int) ($item['jumlah'] ?? 1);
            $merged = $syncData[$partId] ?? null;

            // Allow overriding harga_satuan from request, otherwise fetch current price
            if (isset($item['harga_satuan'])) {
                $harga = round((float) $item['harga_satuan'], 2);
            } else {
                $harga = $merged['harga_satuan'] ?? (float) Sparepart::findOrFail($partId)->harga_sparepart;
            }

            if ($merged && $merged['harga_satuan'] !== $harga) {
                throw ValidationException::withMessages([
                    $model instanceof Service ? 'spareparts' : 'items' => 'The same part is listed twice with different prices. Keep one line per part.',
                ]);
            }

            $syncData[$partId] = [
                'jumlah' => ($merged['jumlah'] ?? 0) + $jumlah,
                'harga_satuan' => $harga,
            ];
        }

        $total = array_sum(array_map(fn ($line) => $line['jumlah'] * $line['harga_satuan'], $syncData));
        self::ensureStorable($total, $model instanceof Service ? 'spareparts' : 'items');

        $model->spareparts()->sync($syncData);

        return $total;
    }

    /** Each line can be within its limits while their total still overflows the column. */
    public static function ensureStorable(float $total, string $field): void
    {
        if ($total > self::MAX_AMOUNT) {
            throw ValidationException::withMessages([$field => 'The total amount is too large.']);
        }
    }
}
