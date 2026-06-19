<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('consumers', function (Blueprint $table) {
            $table->foreignId('province_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('district_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('palika_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedTinyInteger('ward_no')->nullable()->after('palika_id');
            $table->string('area_name', 100)->nullable()->after('ward_no');
        });
    }

    public function down(): void
    {
        Schema::table('consumers', function (Blueprint $table) {
            $table->dropForeign(['province_id']);
            $table->dropForeign(['district_id']);
            $table->dropForeign(['palika_id']);
            $table->dropColumn(['province_id', 'district_id', 'palika_id', 'ward_no', 'area_name']);
        });
    }
};
