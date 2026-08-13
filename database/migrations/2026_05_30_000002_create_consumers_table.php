<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consumers', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('consumer_code', 50)->unique();
            $table->string('name', 200);
            $table->string('name_ne', 255)->nullable();
            $table->string('father_name', 255)->nullable();
            $table->string('father_name_ne', 255)->nullable();
            $table->string('citizenship_number', 50)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email', 100)->nullable();
            $table->string('address', 255)->nullable();
            $table->string('address_ne', 500)->nullable();
            $table->string('ward_number', 10)->nullable();
            $table->string('municipality', 100)->nullable();
            $table->string('municipality_ne', 255)->nullable();
            $table->string('district', 100)->nullable();
            $table->string('province', 100)->nullable();
            
            // Location fields (province_id, district_id, palika_id, ward_id)
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('district_id')->nullable();
            $table->unsignedBigInteger('palika_id')->nullable();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->string('area_name', 100)->nullable();
            $table->unsignedBigInteger('ward_id')->nullable();
            $table->string('ward_name', 50)->nullable();
            
            $table->string('connection_type', 50)->default('domestic');
            $table->string('connection_status', 50)->default('active');
            $table->date('connection_date')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->string('profile_photo_path', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            $table->index('phone');
            $table->index('ward_number');
            $table->index('connection_type');
            $table->index('connection_status');
            $table->index('name');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consumers');
    }
};
