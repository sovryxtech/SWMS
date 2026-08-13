<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tariffs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('name', 200);
            $table->string('name_ne', 255)->nullable();
            $table->string('connection_type', 50);
            $table->decimal('min_charge', 12, 2)->default(0);
            $table->decimal('min_usage', 12, 3)->default(0);
            $table->decimal('rate_per_unit', 12, 2)->default(0);
            $table->decimal('service_charge', 12, 2)->default(0);
            $table->decimal('penalty_rate', 5, 2)->default(0);
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('connection_type');
            $table->index('is_active');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tariffs');
    }
};
