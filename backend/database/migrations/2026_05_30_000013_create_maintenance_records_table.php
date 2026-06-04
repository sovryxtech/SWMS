<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('asset_id')->constrained()->cascadeOnDelete();
            $table->string('type', 100);
            $table->text('description');
            $table->date('maintenance_date');
            $table->decimal('cost', 12, 2)->default(0);
            $table->foreignId('performed_by')->constrained('users');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('asset_id');
            $table->index('maintenance_date');
            $table->index('type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_records');
    }
};
