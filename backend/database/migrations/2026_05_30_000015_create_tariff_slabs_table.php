<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tariff_slabs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tariff_id')->constrained()->cascadeOnDelete();
            $table->decimal('from_unit', 12, 3)->default(0);
            $table->decimal('to_unit', 12, 3)->nullable();
            $table->decimal('rate', 12, 2);
            $table->timestamps();

            $table->index('tariff_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tariff_slabs');
    }
};
