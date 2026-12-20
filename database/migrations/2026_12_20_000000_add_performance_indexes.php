<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Index name => [table, columns]. Covers the date/status columns that the
     * dashboard, income and list pages filter on, plus foreign keys (Postgres
     * does not index them automatically).
     */
    private const INDEXES = [
        'service_tanggal_service_index' => ['service', ['tanggal_service']],
        'service_status_service_index' => ['service', ['status_service']],
        'service_id_mobil_index' => ['service', ['id_mobil']],
        'service_id_mekanik_index' => ['service', ['id_mekanik']],
        'penjualan_sparepart_tanggal_index' => ['penjualan_sparepart', ['tanggal_penjualan']],
        'penjualan_sparepart_id_user_index' => ['penjualan_sparepart', ['id_user']],
        'mobil_id_pelanggan_index' => ['mobil', ['id_pelanggan']],
        'sparepart_stock_index' => ['sparepart', ['stock_sparepart']],
        'sparepart_is_public_index' => ['sparepart', ['is_public']],
        'service_sparepart_id_sparepart_index' => ['service_sparepart', ['id_sparepart']],
        'penjualan_detail_id_sparepart_index' => ['penjualan_sparepart_detail', ['id_sparepart']],
        'service_jasa_id_service_index' => ['service_jasa', ['id_service']],
        'bookings_date_queue_index' => ['bookings', ['booking_date', 'queue_order']],
        'users_role_index' => ['users', ['role']],
    ];

    public function up(): void
    {
        foreach (self::INDEXES as $name => [$table, $columns]) {
            if (! Schema::hasIndex($table, $name)) {
                Schema::table($table, fn (Blueprint $t) => $t->index($columns, $name));
            }
        }
    }

    public function down(): void
    {
        foreach (self::INDEXES as $name => [$table]) {
            if (Schema::hasIndex($table, $name)) {
                Schema::table($table, fn (Blueprint $t) => $t->dropIndex($name));
            }
        }
    }
};
