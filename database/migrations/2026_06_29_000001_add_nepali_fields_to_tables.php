<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Consumers - add Nepali name/address fields
        Schema::table('consumers', function (Blueprint $table) {
            $table->string('name_ne', 255)->nullable()->after('name');
            $table->string('father_name', 255)->nullable()->after('name_ne');
            $table->string('father_name_ne', 255)->nullable()->after('father_name');
            $table->string('address_ne', 500)->nullable()->after('address');
            $table->string('municipality_ne', 255)->nullable()->after('municipality');
        });

        // Meters - add Nepali location description
        Schema::table('meters', function (Blueprint $table) {
            $table->string('location_description_ne', 500)->nullable()->after('location_description');
        });

        // Employees - add Nepali fields
        Schema::table('employees', function (Blueprint $table) {
            $table->string('address_ne', 500)->nullable()->after('address');
            $table->string('designation_ne', 255)->nullable()->after('designation');
            $table->string('department_ne', 255)->nullable()->after('department');
        });

        // Complaints - add Nepali fields
        Schema::table('complaints', function (Blueprint $table) {
            $table->string('subject_ne', 500)->nullable()->after('subject');
            $table->text('description_ne')->nullable()->after('description');
            $table->text('resolution_notes_ne')->nullable()->after('resolution_notes');
        });

        // Inventory items - add Nepali name
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->string('name_ne', 255)->nullable()->after('name');
        });

        // Tariffs - add Nepali name
        Schema::table('tariffs', function (Blueprint $table) {
            $table->string('name_ne', 255)->nullable()->after('name');
        });

        // Make sure charset is utf8mb4
        DB::statement('ALTER TABLE consumers CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE meters CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE employees CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE complaints CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE inventory_items CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        DB::statement('ALTER TABLE tariffs CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    }

    public function down(): void
    {
        Schema::table('consumers', function (Blueprint $table) {
            $table->dropColumn(['name_ne', 'father_name', 'father_name_ne', 'address_ne', 'municipality_ne']);
        });

        Schema::table('meters', function (Blueprint $table) {
            $table->dropColumn('location_description_ne');
        });

        Schema::table('employees', function (Blueprint $table) {
            $table->dropColumn(['address_ne', 'designation_ne', 'department_ne']);
        });

        Schema::table('complaints', function (Blueprint $table) {
            $table->dropColumn(['subject_ne', 'description_ne', 'resolution_notes_ne']);
        });

        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropColumn('name_ne');
        });

        Schema::table('tariffs', function (Blueprint $table) {
            $table->dropColumn('name_ne');
        });
    }
};
