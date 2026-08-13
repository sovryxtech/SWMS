<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            // Core infrastructure
            LocationSeeder::class,
            UserCredentialSeeder::class,
            PlatformSeeder::class,

            // Domain data
            TariffSeeder::class,
            ConsumerSeeder::class,
            MeterSeeder::class,
            MeterReadingSeeder::class,
            BillSeeder::class,
            PaymentSeeder::class,

            // Operations
            EmployeeSeeder::class,
            AssetSeeder::class,
            InventorySeeder::class,

            // Support & communication
            ComplaintSeeder::class,
            SupportTicketSeeder::class,
            NotificationSeeder::class,
            AnnouncementSeeder::class,

            // Reporting & audit
            ReportSeeder::class,
            AuditLogSeeder::class,

            // Dashboard data (must run after bills, payments, complaints)
            DashboardDataSeeder::class,

            // Tenant assignment (must run last)
            TenantDataSeeder::class,
        ]);
    }
}
