<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meters', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('meter_number', 100)->unique();
            $table->foreignId('consumer_id')->constrained()->cascadeOnDelete();
            $table->string('meter_type', 50)->default('analog');
            $table->decimal('initial_reading', 12, 3)->default(0);
            $table->decimal('current_reading', 12, 3)->default(0);
            $table->date('installation_date')->nullable();
            $table->date('last_reading_date')->nullable();
            $table->string('status', 50)->default('active');
            $table->string('location_description', 255)->nullable();
            $table->string('location_description_ne', 500)->nullable();
            
            // Location fields
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('district_id')->nullable();
            $table->unsignedBigInteger('palika_id')->nullable();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->unsignedBigInteger('ward_id')->nullable();
            $table->string('ward_name', 50)->nullable();
            
            $table->timestamps();
            $table->softDeletes();

            $table->index('consumer_id');
            $table->index('status');
            $table->index('meter_number');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meters');
    }
};
