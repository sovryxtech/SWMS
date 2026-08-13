<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('ticket_number', 50)->unique();
            $table->foreignId('consumer_id')->constrained()->cascadeOnDelete();
            $table->string('subject', 255);
            $table->string('subject_ne', 500)->nullable();
            $table->text('description');
            $table->text('description_ne')->nullable();
            $table->string('category', 100)->nullable();
            $table->string('priority', 50)->default('medium');
            $table->string('status', 50)->default('pending');
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('assigned_at')->nullable();
            $table->dateTime('resolved_at')->nullable();
            $table->text('resolution_notes')->nullable();
            $table->text('resolution_notes_ne')->nullable();
            
            // Location fields
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('district_id')->nullable();
            $table->unsignedBigInteger('palika_id')->nullable();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->unsignedBigInteger('ward_id')->nullable();
            $table->string('ward_name', 50)->nullable();
            
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            $table->index('consumer_id');
            $table->index('status');
            $table->index('priority');
            $table->index('assigned_to');
            $table->index(['status', 'priority']);
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('complaints');
    }
};
