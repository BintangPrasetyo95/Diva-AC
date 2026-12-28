<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One line in the stock history of a part. Written by Sparepart::moveStock(), never changed afterwards. */
#[Fillable(['id_sparepart', 'change', 'stock_after', 'reason', 'id_service', 'id_penjualan', 'id_user'])]
class StockMovement extends Model
{
    public const UPDATED_AT = null;

    public const SERVICE = 'service';

    public const ORDER = 'order';

    public const MANUAL = 'manual';

    public const NEW_PART = 'new';

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }

    // The history also names what has been deleted since.

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'id_service')->withTrashed();
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(PenjualanSparepart::class, 'id_penjualan')->withTrashed();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_user')->withTrashed();
    }
}
