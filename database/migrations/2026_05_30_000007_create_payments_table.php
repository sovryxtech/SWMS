<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('receipt_number', 50)->unique();
            $table->foreignId('bill_id')->constrained()->cascadeOnDelete();
            $table->foreignId('consumer_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->string('payment_method', 50);
            $table->string('transaction_id', 255)->nullable();
            $table->string('payment_status', 50)->default('pending');
            $table->foreignId('collected_by')->constrained('users');
            $table->string('received_by', 100)->nullable();
            $table->date('payment_date');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('bill_id');
            $table->index('consumer_id');
            $table->index('payment_date');
            $table->index('payment_method');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
