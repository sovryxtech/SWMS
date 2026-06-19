<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('palika_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('ward_number');
            $table->string('name', 50);
            $table->timestamps();

            $table->unique(['palika_id', 'ward_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wards');
    }
};
