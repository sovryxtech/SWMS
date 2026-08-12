<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('organizations', 'slug')) {
            Schema::table('organizations', function (Blueprint $table) {
                $table->string('slug')->nullable()->unique()->after('code');
            });
        }

        Schema::table('organizations', function (Blueprint $table) {
            if (!Schema::hasColumn('organizations', 'municipality')) {
                $table->string('municipality')->nullable()->after('address');
            }
            if (!Schema::hasColumn('organizations', 'district')) {
                $table->string('district')->nullable()->after('municipality');
            }
            if (!Schema::hasColumn('organizations', 'province')) {
                $table->string('province')->nullable()->after('district');
            }
            if (!Schema::hasColumn('organizations', 'status')) {
                $table->enum('status', ['active', 'suspended', 'inactive'])->default('active')->after('is_active');
            }
        });

        DB::table('organizations')->orderBy('id')->each(function ($org) {
            $data = [];
            if (!$org->slug) {
                $data['slug'] = 'org-' . $org->id;
            }
            if (!$org->status) {
                $data['status'] = $org->is_active ? 'active' : 'inactive';
            }
            if ($data) {
                DB::table('organizations')->where('id', $org->id)->update($data);
            }
        });
    }

    public function down(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->dropUnique(['slug']);
            $table->dropColumn(['slug', 'municipality', 'district', 'province', 'status']);
        });
    }
};
