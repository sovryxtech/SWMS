<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Assigns organization_id to all seeded data.
 * Must run AFTER PlatformSeeder (which creates the default organization).
 * All operational data is assigned to the first (default) organization.
 */
class TenantDataSeeder extends Seeder
{
    public function run(): void
    {
        $orgId = DB::table('organizations')->value('id');
        if (!$orgId) {
            $this->command?->warn('No organization found. Skipping tenant data assignment.');
            return;
        }

        $tables = [
            'users',
            'consumers',
            'meters',
            'meter_readings',
            'bills',
            'payments',
            'tariffs',
            'complaints',
            'employees',
            'inventory_items',
            'inventory_transactions',
            'assets',
            'notifications',
            'audit_logs',
            'support_tickets',
        ];

        foreach ($tables as $table) {
            if (DB::getSchemaBuilder()->hasTable($table)) {
                $updated = DB::table($table)
                    ->whereNull('organization_id')
                    ->update(['organization_id' => $orgId]);

                $this->command?->info("  {$table}: {$updated} records assigned to org #{$orgId}");
            }
        }
    }
}
