<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            if (!Schema::hasColumn('employees', 'salary_grade')) {
                $table->string('salary_grade', 50)->nullable()->after('salary');
            }
            if (!Schema::hasColumn('employees', 'employment_status')) {
                $table->string('employment_status', 50)->nullable()->after('salary_grade');
            }
            if (!Schema::hasColumn('employees', 'attendance_record')) {
                $table->string('attendance_record', 100)->nullable()->after('employment_status');
            }
            if (!Schema::hasColumn('employees', 'remarks')) {
                $table->text('remarks')->nullable()->after('attendance_record');
            }
        });
    }

    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $columns = ['salary_grade', 'employment_status', 'attendance_record', 'remarks'];
            foreach ($columns as $col) {
                if (Schema::hasColumn('employees', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
