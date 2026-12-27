<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceJasa extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $table = 'service_jasa';

    protected $fillable = [
        'id_service',
        'nama_jasa',
        'harga_jasa',
        'jumlah',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service');
    }
}
