<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private array $tables = ['consumers', 'meters', 'employees', 'complaints', 'inventory_items'];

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
