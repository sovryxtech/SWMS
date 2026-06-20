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
            $table->string('item_code', 50)->unique();
            $table->string('name', 200);
            $table->string('category', 100);
            $table->string('unit', 50);
            $table->integer('quantity')->default(0);
            $table->integer('min_quantity')->default(0);
            $table->decimal('unit_price', 12, 2)->default(0);
            $table->string('supplier', 200)->nullable();
            $table->string('stock_location', 255)->nullable();
            $table->string('purchase_date', 20)->nullable();
            $table->text('description')->nullable();
            $table->string('photo', 255)->nullable()->after('description');

            // location fields
            $table->foreignId('province_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('district_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('palika_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->foreignId('ward_id')->nullable()->constrained('wards')->nullOnDelete();
            $table->string('ward_name', 50)->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index('category');
            $table->index('name');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_items');
    }
};
