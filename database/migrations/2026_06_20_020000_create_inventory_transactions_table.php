<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_transactions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('transaction_number', 50)->unique();
            $table->foreignId('inventory_item_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);          // stock_in | stock_out | adjustment
            $table->integer('quantity');          // positive = in, negative = out/adjustment
            $table->decimal('unit_cost', 12, 2)->default(0);
            $table->decimal('total_cost', 12, 2)->default(0);
            $table->string('reference_number', 100)->nullable();
            $table->string('invoice_number', 100)->nullable();
            $table->string('supplier', 200)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('requested_by', 100)->nullable();
            $table->string('work_order_number', 100)->nullable();
            $table->string('purpose', 255)->nullable();
            $table->string('location', 255)->nullable();
            $table->date('transaction_date')->nullable();
            $table->text('remarks')->nullable();
            $table->foreignId('performed_by')->constrained('users');
            $table->timestamps();

            $table->index('type');
            $table->index('transaction_number');
            $table->index('created_at');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_transactions');
    }
};
