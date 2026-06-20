<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // inventory_items already has ward_id in its create migration
    private array $tables = ['consumers', 'meters', 'employees', 'complaints'];

    public function up(): void
    {
        foreach ($this->tables as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->foreignId('ward_id')->nullable()->constrained('wards')->nullOnDelete();
                $t->string('ward_name', 50)->nullable()->after('ward_id');
            });
        }
    }

    public function down(): void
    {
        foreach ($this->tables as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->dropForeign(['ward_id']);
                $t->dropColumn(['ward_id', 'ward_name']);
            });
        }
    }
};
