<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_sparepart')->constrained('sparepart')->cascadeOnDelete();
            $table->integer('change');
            // Null: use from before this table existed. It is only shown and never changed the stock.
            $table->integer('stock_after')->nullable();
            $table->string('reason', 20);
            $table->foreignId('id_service')->nullable()->constrained('service')->nullOnDelete();
            $table->foreignId('id_penjualan')->nullable()->constrained('penjualan_sparepart')->nullOnDelete();
            $table->foreignId('id_user')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->nullable();
            $table->index(['id_sparepart', 'id']);
            $table->index(['id_service', 'id_sparepart']);
        });

        $this->copyEarlierUse();
    }

    /** Services and verified orders so far, oldest first, so the history shows them too. */
    private function copyEarlierUse(): void
    {
        $services = DB::table('service_sparepart as line')
            ->join('service', 'service.id', '=', 'line.id_service')
            ->whereNull('service.deleted_at')
            ->where('service.status_service', '!=', 'batal')
            ->orderBy('service.tanggal_service')->orderBy('service.id')
            ->selectRaw("line.id_sparepart, 0 - line.jumlah, 'service', line.id_service, service.tanggal_service");

        DB::table('stock_movements')->insertUsing(['id_sparepart', 'change', 'reason', 'id_service', 'created_at'], $services);

        $orders = DB::table('penjualan_sparepart_detail as line')
            ->join('penjualan_sparepart as sale', 'sale.id', '=', 'line.id_penjualan')
            ->whereNull('sale.deleted_at')
            ->where('sale.status', 'selesai')
            ->orderBy('sale.tanggal_penjualan')->orderBy('sale.id')
            ->selectRaw("line.id_sparepart, 0 - line.jumlah, 'order', line.id_penjualan, sale.tanggal_penjualan");

        DB::table('stock_movements')->insertUsing(['id_sparepart', 'change', 'reason', 'id_penjualan', 'created_at'], $orders);
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
