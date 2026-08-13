<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meter_readings', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->foreignId('meter_id')->constrained()->cascadeOnDelete();
            $table->foreignId('consumer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('reader_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('previous_reading', 12, 3);
            $table->decimal('current_reading', 12, 3);
            $table->decimal('consumption', 12, 3);
            $table->date('reading_date');
            $table->string('reading_type', 50)->default('manual');
            $table->string('meter_image', 255)->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->boolean('is_synced')->default(false);
            $table->timestamp('synced_at')->nullable();
            $table->string('source', 50)->default('pos');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('meter_id');
            $table->index('consumer_id');
            $table->index('reader_id');
            $table->index('reading_date');
            $table->index('is_synced');
            $table->index(['consumer_id', 'reading_date']);
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meter_readings');
    }
};
