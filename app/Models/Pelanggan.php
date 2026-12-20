<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['name', 'username', 'password', 'role', 'nama_pelanggan', 'no_telp', 'email', 'jenis_kelamin', 'alamat', 'tanggal_daftar'])]
class Pelanggan extends User
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'users';

    protected static function booted()
    {
        static::addGlobalScope('role', function ($builder) {
            $builder->where('role', 'customer');
        });

        static::creating(function ($model) {
            $model->role = 'customer';
        });
    }

    public function mobils(): HasMany
    {
        return $this->hasMany(Mobil::class, 'id_pelanggan');
    }
}
