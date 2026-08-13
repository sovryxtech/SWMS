<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('item_code', 50)->unique();
            $table->string('name', 200);
            $table->string('name_ne', 255)->nullable();
            $table->string('category', 100);
            $table->string('unit', 50);
            $table->integer('quantity')->default(0);
            $table->integer('min_quantity')->default(0);
            $table->decimal('unit_price', 12, 2)->default(0);
            $table->string('supplier', 200)->nullable();
            $table->string('stock_location', 255)->nullable();
            $table->string('purchase_date', 20)->nullable();
            $table->text('description')->nullable();

            // location fields
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('district_id')->nullable();
            $table->unsignedBigInteger('palika_id')->nullable();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->unsignedBigInteger('ward_id')->nullable();
            $table->string('ward_name', 50)->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index('category');
            $table->index('name');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_items');
    }
};
