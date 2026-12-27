<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Quantity per labour line. `harga_jasa` stays the unit price.
     */
    public function up(): void
    {
        Schema::table('service_jasa', function (Blueprint $table) {
            $table->integer('jumlah')->default(1);
        });
    }

    public function down(): void
    {
        Schema::table('service_jasa', function (Blueprint $table) {
            $table->dropColumn('jumlah');
        });
    }
};
