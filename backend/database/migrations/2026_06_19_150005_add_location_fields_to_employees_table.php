<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            // Permanent address
            $table->foreignId('province_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('district_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('palika_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('ward_no')->nullable();
            // Work area
            $table->unsignedTinyInteger('work_ward_no')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->dropForeign(['province_id']);
            $table->dropForeign(['district_id']);
            $table->dropForeign(['palika_id']);
            $table->dropColumn(['province_id', 'district_id', 'palika_id', 'ward_no', 'work_ward_no']);
        });
    }
};
