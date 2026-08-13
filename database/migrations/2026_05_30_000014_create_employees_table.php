<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->string('employee_code', 50)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('designation', 100)->nullable();
            $table->string('designation_ne', 255)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('department_ne', 255)->nullable();
            $table->date('joining_date')->nullable();
            $table->decimal('salary', 12, 2)->nullable();
            $table->string('salary_grade', 50)->nullable();
            $table->string('employment_status', 50)->nullable();
            $table->text('attendance_record')->nullable();
            $table->text('remarks')->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('address', 255)->nullable();
            $table->string('address_ne', 500)->nullable();
            
            // Location fields
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('district_id')->nullable();
            $table->unsignedBigInteger('palika_id')->nullable();
            $table->unsignedTinyInteger('ward_no')->nullable();
            $table->unsignedBigInteger('ward_id')->nullable();
            $table->string('ward_name', 50)->nullable();
            
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index('department');
            $table->index('is_active');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
