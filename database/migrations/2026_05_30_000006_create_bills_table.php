<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bills', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('bill_number', 50)->unique();
            $table->foreignId('consumer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('meter_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('meter_reading_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('tariff_id')->nullable()->constrained()->nullOnDelete();
            $table->date('billing_period_start');
            $table->date('billing_period_end');
            $table->date('due_date');
            $table->decimal('previous_reading', 12, 3)->default(0);
            $table->decimal('current_reading', 12, 3)->default(0);
            $table->decimal('consumption', 12, 3)->default(0);
            $table->decimal('usage_charge', 12, 2)->default(0);
            $table->decimal('service_charge', 12, 2)->default(0);
            $table->string('tax_name', 50)->nullable();
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('penalty', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->decimal('due_amount', 12, 2)->default(0);
            $table->string('status', 50)->default('unpaid');
            $table->date('paid_at')->nullable();
            $table->string('payment_method', 50)->nullable();
            $table->string('transaction_id', 255)->nullable();
            $table->foreignId('generated_by')->constrained('users');
            $table->foreignId('paid_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->string('qr_token', 64)->nullable()->unique();
            $table->timestamp('qr_expires_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index('consumer_id');
            $table->index('status');
            $table->index('due_date');
            $table->index(['consumer_id', 'status']);
            $table->index(['consumer_id', 'due_date']);
            $table->index('organization_id');
            $table->index('qr_token');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bills');
    }
};
