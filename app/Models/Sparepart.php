<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['nama_sparepart', 'tipe_sparepart', 'harga_sparepart', 'stock_sparepart', 'keterangan', 'image', 'is_public'])]
class Sparepart extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'sparepart';

    protected function casts(): array
    {
        return [
            'is_public' => 'boolean',
        ];
    }

    protected $appends = ['image_url'];

    public function getImageUrlAttribute()
    {
        if (! $this->image) {
            return null;
        }
        if (str_starts_with($this->image, 'http')) {
            return $this->image;
        }
        if (str_starts_with($this->image, 'img/')) {
            return asset($this->image);
        }
        if (str_starts_with($this->image, '/img/')) {
            return asset($this->image);
        }
        if (str_starts_with($this->image, 'google:')) {
            return route('drive.image', ['path' => substr($this->image, 7)]);
        }

        return asset('storage/'.$this->image);
    }

    /**
     * The only way to change the stock of a saved part: it also writes the history line.
     * Lock the row first (lockForUpdate), so that stock_after is right.
     */
    public function moveStock(int $change, string $reason, Service|PenjualanSparepart|null $source = null): void
    {
        if ($change === 0) {
            return;
        }

        $this->increment('stock_sparepart', $change);

        $this->stockMovements()->create([
            'change' => $change,
            'stock_after' => $this->stock_sparepart,
            'reason' => $reason,
            'id_service' => $source instanceof Service ? $source->id : null,
            'id_penjualan' => $source instanceof PenjualanSparepart ? $source->id : null,
            'id_user' => auth()->id(),
        ]);
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'id_sparepart');
    }

    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class, 'service_sparepart', 'id_sparepart', 'id_service')
            ->withPivot('jumlah', 'harga_satuan');
    }

    public function penjualanSpareparts(): BelongsToMany
    {
        return $this->belongsToMany(PenjualanSparepart::class, 'penjualan_sparepart_detail', 'id_sparepart', 'id_penjualan')
            ->withPivot('jumlah', 'harga_satuan');
    }
}
