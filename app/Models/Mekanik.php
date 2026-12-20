<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['user_id', 'level_mekanik', 'keterangan', 'aktif'])]
class Mekanik extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'mekanik';

    protected $appends = ['nama_mekanik'];

    protected function casts(): array
    {
        return [
            'aktif' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getNamaMekanikAttribute()
    {
        return $this->user?->name ?? 'Unknown';
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class, 'id_mekanik');
    }
}
