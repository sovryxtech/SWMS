<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Location\Models\Province;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class FullDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding all tables...');

        // ─── Locations (skip if already seeded) ───
        if (Province::count() === 0) {
            $this->command->info('Seeding locations...');
            $this->call(LocationSeeder::class);
        } else {
            $this->command->info('Locations already seeded, skipping.');
        }

        // ─── Users ───
        $users = [
            ['name' => 'Admin User',           'email' => 'admin@swms.gov.np',       'phone' => '9800000000', 'role' => 'super_admin'],
            ['name' => 'Meter Reader Ram',     'email' => 'meterreader@swms.gov.np',  'phone' => '9800000001', 'role' => 'meter_reader'],
            ['name' => 'Meter Reader Sita',    'email' => 'sita.reader@swms.gov.np',  'phone' => '9800000002', 'role' => 'meter_reader'],
            ['name' => 'Consumer Sital',       'email' => 'sital@demo.com',           'phone' => '9800000010', 'role' => 'citizen'],
            ['name' => 'Consumer Hari',        'email' => 'hari@demo.com',            'phone' => '9800000011', 'role' => 'citizen'],
            ['name' => 'Consumer Gita',        'email' => 'gita@demo.com',            'phone' => '9800000012', 'role' => 'citizen'],
            ['name' => 'Billing Officer',      'email' => 'billing@swms.gov.np',      'phone' => '9800000020', 'role' => 'super_admin'],
            ['name' => 'Support Staff',        'email' => 'support@swms.gov.np',      'phone' => '9800000021', 'role' => 'super_admin'],
        ];
        $adminId = null;
        foreach ($users as $u) {
            $user = User::updateOrCreate(
                ['email' => $u['email']],
                [
                    'name' => $u['name'],
                    'phone' => $u['phone'],
                    'password' => Hash::make('password'),
                    'role' => $u['role'],
                    'is_active' => true,
                ],
            );
            if ($u['role'] === 'super_admin' && !$adminId) $adminId = $user->id;
        }
        $this->command->info('✅ Seeded ' . count($users) . ' users');

        // ─── Organization (seeded by migration, skip if exists) ───
        $org = DB::table('organizations')->first();
        if (!$org) {
            $orgId = DB::table('organizations')->insertGetId([
                'name' => 'Soveryx Tech Pvt. Ltd.',
                'short_name' => 'SWMS',
                'tagline' => 'Clean Water, Healthy Life',
                'description' => 'Smart Water Management System for water supply management, billing, meter reading, revenue collection, and consumer services.',
                'address' => 'Kathmandu, Nepal',
                'phone' => '01-1234567',
                'emergency_phone' => '01-5353535',
                'email' => 'info@kwso.gov.np',
                'website' => 'www.kwso.gov.np',
                'office_hours' => '10:00 AM - 5:00 PM',
                'working_days' => json_encode(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
                'theme_color' => '#003f8c',
                'secondary_color' => '#07863d',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        } else {
            $orgId = $org->id;
        }

        // ─── Homepage (seeded by migration) ───
        if (!DB::table('homepage_settings')->where('organization_id', $orgId)->exists()) {
            DB::table('homepage_settings')->insert([
                'organization_id' => $orgId,
                'hero_title' => 'Smart Water Management System (SWMS)',
                'hero_subtitle' => 'Welcome to',
                'hero_description' => 'Integrated digital platform for water supply management, billing, meter reading, revenue collection, and consumer services.',
                'primary_button_text' => 'Consumer Portal',
                'primary_button_url' => '/consumer/login',
                'secondary_button_text' => 'Pay Water Bill',
                'secondary_button_url' => '/consumer/login',
                'third_button_text' => 'Apply for New Connection',
                'third_button_url' => '/consumer/register',
                'enable_hero_section' => true,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        // ─── Water Schedules ───
        if (DB::table('water_schedules')->count() === 0) {
            $wards = ['Ward 1','Ward 2','Ward 3','Ward 4','Ward 5','Ward 6','Ward 7'];
            $days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
            $areas = ['Central Area','North Area','East Area','West Area','South Area','Industrial Zone','Commercial Zone'];
            foreach ($wards as $i => $ward) {
                DB::table('water_schedules')->insert([
                    'organization_id' => $orgId,
                    'ward' => $ward,
                    'area' => $areas[$i],
                    'day' => $days[$i],
                    'start_time' => sprintf('%02d:00', 6 + $i),
                    'end_time' => sprintf('%02d:00', 9 + $i),
                    'status' => 'Active',
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 7 water schedules');
        }

        // ─── Downloads ───
        if (DB::table('downloads')->count() === 0) {
            $downloads = [
                ['New Connection Application Form', 'Form', 'Application form for new water connection.'],
                ['Consumer Service Charter', 'Document', 'Service standards and responsibilities.'],
                ['Annual Water Quality Report 2025', 'Report', 'Water quality analysis and compliance report.'],
                ['Tariff Rate Card', 'Document', 'Current water tariff rates and slabs.'],
                ['Maintenance Request Form', 'Form', 'Form for requesting maintenance services.'],
            ];
            foreach ($downloads as $d) {
                DB::table('downloads')->insert([
                    'organization_id' => $orgId,
                    'title' => $d[0],
                    'category' => $d[1],
                    'description' => $d[2],
                    'published' => true,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 5 downloads');
        }

        // ─── Notices (seeded by migration) ───
        if (DB::table('notices')->count() === 0) {
            $notices = [
                ['Water supply may be interrupted due to maintenance work.', 'Maintenance', 'High', '2026-06-18'],
                ['New online payment options are now available.', 'Information', 'Medium', '2026-06-15'],
                ['Regular meter reading will be conducted from June 20.', 'Notice', 'Medium', '2026-06-05'],
                ['Emergency repair work in Ward 3 area.', 'Emergency', 'High', '2026-07-01'],
                ['Bill payment deadline extended for June.', 'Information', 'Low', '2026-06-25'],
            ];
            foreach ($notices as $n) {
                DB::table('notices')->insert([
                    'organization_id' => $orgId,
                    'title' => $n[0],
                    'notice_type' => $n[1],
                    'priority' => $n[2],
                    'publish_date' => $n[3],
                    'status' => 'Published',
                    'show_on_homepage' => true,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 5 notices');
        }

        // ─── Quick Services (seeded by migration) ───
        if (DB::table('quick_services')->count() === 0) {
            $services = [
                ['Bill Inquiry', 'FileText'],
                ['Online Payment', 'CreditCard'],
                ['Complaint Registration', 'MessageCircle'],
                ['Track Complaint', 'FileCheck2'],
                ['Downloads', 'Download'],
                ['Water Schedule', 'CalendarDays'],
            ];
            foreach ($services as $i => $s) {
                DB::table('quick_services')->insert([
                    'organization_id' => $orgId,
                    'service_name' => $s[0],
                    'icon' => $s[1],
                    'url' => '#',
                    'display_order' => $i + 1,
                    'active' => true,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }

        // ─── Payment Providers (seeded by migration) ───
        if (DB::table('payment_providers')->count() === 0) {
            $providers = ['eSewa', 'Khalti', 'ConnectIPS', 'FonePay', 'Bank Transfer'];
            foreach ($providers as $i => $p) {
                DB::table('payment_providers')->insert([
                    'organization_id' => $orgId,
                    'provider' => $p,
                    'enabled' => $p !== 'Bank Transfer',
                    'display_order' => $i + 1,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }

        // ─── Contact / Footer / SEO (seeded by migration) ───
        if (!DB::table('contact_settings')->where('organization_id', $orgId)->exists()) {
            DB::table('contact_settings')->insert([
                'organization_id' => $orgId,
                'contact_numbers' => json_encode(['01-1234567']),
                'emergency_numbers' => json_encode(['01-5353535']),
                'emails' => json_encode(['info@kwso.gov.np']),
                'office_locations' => json_encode(['Kathmandu, Nepal']),
                'support_desk' => 'Customer Support Desk',
                'customer_service_hours' => '10:00 AM - 5:00 PM',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        if (!DB::table('footer_settings')->where('organization_id', $orgId)->exists()) {
            DB::table('footer_settings')->insert([
                'organization_id' => $orgId,
                'footer_description' => 'Providing clean, safe and continuous water supply services through a digital public service platform.',
                'quick_links' => json_encode(['Consumer Portal', 'Bill Payment', 'Tariff Rates', 'Service Areas']),
                'useful_links' => json_encode(['Download Forms', 'Annual Reports', 'News & Updates', 'FAQ']),
                'social_links' => json_encode(['Facebook', 'Youtube', 'Twitter']),
                'copyright_text' => '© 2026 Soveryx Tech Pvt. Ltd. All Rights Reserved.',
                'developer_credit' => 'Designed & Developed by SWMS Team',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        if (!DB::table('seo_settings')->where('organization_id', $orgId)->exists()) {
            DB::table('seo_settings')->insert([
                'organization_id' => $orgId,
                'site_title' => 'SWMS - Smart Water Management System',
                'meta_title' => 'Smart Water Management System',
                'meta_description' => 'Digital water utility management and consumer service portal.',
                'meta_keywords' => 'water, billing, consumer portal, SWMS',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        // ─── Organization Settings ───
        if (DB::table('organization_settings')->count() === 0) {
            DB::table('organization_settings')->insert([
                ['organization_id' => $orgId, 'key' => 'billing.taxes', 'value' => json_encode(['name' => 'VAT', 'rate' => 10]), 'created_at' => now(), 'updated_at' => now()],
                ['organization_id' => $orgId, 'key' => 'billing.penalty', 'value' => json_encode(['grace_days' => 15, 'rate' => 5]), 'created_at' => now(), 'updated_at' => now()],
                ['organization_id' => $orgId, 'key' => 'billing.cycle', 'value' => json_encode(['type' => 'monthly', 'day' => 1]), 'created_at' => now(), 'updated_at' => now()],
                ['organization_id' => $orgId, 'key' => 'app.locale', 'value' => json_encode('ne'), 'created_at' => now(), 'updated_at' => now()],
                ['organization_id' => $orgId, 'key' => 'app.currency', 'value' => json_encode('NPR'), 'created_at' => now(), 'updated_at' => now()],
            ]);
            $this->command->info('✅ Seeded organization settings');
        }

        // ─── Tariffs ───
        $tariffId = null;
        if (DB::table('tariffs')->count() === 0) {
            $tariffId = DB::table('tariffs')->insertGetId([
                'name' => 'Domestic Rate',
                'name_ne' => 'घरेलु दर',
                'connection_type' => 'domestic',
                'min_charge' => 200,
                'min_usage' => 10,
                'rate_per_unit' => 8,
                'service_charge' => 50,
                'penalty_rate' => 5,
                'effective_from' => '2026-01-01',
                'is_active' => true,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('tariffs')->insert([
                'name' => 'Commercial Rate',
                'name_ne' => 'व्यावसायिक दर',
                'connection_type' => 'commercial',
                'min_charge' => 500,
                'min_usage' => 20,
                'rate_per_unit' => 15,
                'service_charge' => 100,
                'penalty_rate' => 5,
                'effective_from' => '2026-01-01',
                'is_active' => true,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('tariffs')->insert([
                'name' => 'Institutional Rate',
                'name_ne' => 'संस्थागत दर',
                'connection_type' => 'institutional',
                'min_charge' => 1000,
                'min_usage' => 30,
                'rate_per_unit' => 20,
                'service_charge' => 200,
                'penalty_rate' => 5,
                'effective_from' => '2026-01-01',
                'is_active' => true,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('tariffs')->insert([
                'name' => 'Industrial Rate',
                'name_ne' => 'औद्योगिक दर',
                'connection_type' => 'industrial',
                'min_charge' => 2000,
                'min_usage' => 50,
                'rate_per_unit' => 25,
                'service_charge' => 300,
                'penalty_rate' => 5,
                'effective_from' => '2026-01-01',
                'is_active' => true,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            $this->command->info('✅ Seeded 4 tariffs');
        } else {
            $tariffId = DB::table('tariffs')->where('connection_type', 'domestic')->value('id');
        }

        // ─── Tariff Slabs ───
        if (DB::table('tariff_slabs')->count() === 0 && $tariffId) {
            $slabs = [
                [0, 10, 0],
                [10, 20, 8],
                [20, 30, 12],
                [30, 50, 18],
                [50, null, 25],
            ];
            foreach ($slabs as $s) {
                DB::table('tariff_slabs')->insert([
                    'tariff_id' => $tariffId,
                    'from_unit' => $s[0],
                    'to_unit' => $s[1],
                    'rate' => $s[2],
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 5 tariff slabs');
        }

        // ─── Consumers ───
        $consumerCount = Consumer::count();
        if ($consumerCount === 0) {
            $consumerData = [
                ['name' => 'Sital Mahato',          'phone' => '9800000010', 'email' => 'sital@demo.com',       'address' => 'New Baneshwor',       'ward_number' => '5',  'municipality' => 'Kathmandu Metropolitan City', 'district' => 'Kathmandu',     'province' => 'Bagmati Province',     'connection_type' => 'domestic',    'connection_date' => '2024-01-15'],
                ['name' => 'Hari Prasad Sharma',    'phone' => '9800000011', 'email' => 'hari@demo.com',        'address' => 'Lalitpur-10',         'ward_number' => '10', 'municipality' => 'Lalitpur Metropolitan City',  'district' => 'Lalitpur',      'province' => 'Bagmati Province',     'connection_type' => 'domestic',    'connection_date' => '2024-03-20'],
                ['name' => 'Gita Devi Khatri',      'phone' => '9800000012', 'email' => 'gita@demo.com',        'address' => 'Pokhara-8',           'ward_number' => '8',  'municipality' => 'Pokhara Metropolitan City',   'district' => 'Kaski',         'province' => 'Gandaki Province',     'connection_type' => 'domestic',    'connection_date' => '2024-05-10'],
                ['name' => 'Ram Chandra Thapa',     'phone' => '9800000013', 'email' => 'ram@demo.com',          'address' => 'Bharatpur-4',         'ward_number' => '4',  'municipality' => 'Bharatpur Metropolitan City',  'district' => 'Chitwan',       'province' => 'Bagmati Province',     'connection_type' => 'commercial',  'connection_date' => '2023-11-01'],
                ['name' => 'Sita Devi Adhikari',    'phone' => '9800000014', 'email' => 'sita.adh@demo.com',     'address' => 'Biratnagar-12',       'ward_number' => '12', 'municipality' => 'Biratnagar Metropolitan City', 'district' => 'Morang',        'province' => 'Koshi Province',       'connection_type' => 'domestic',    'connection_date' => '2024-02-28'],
                ['name' => 'Krishna Bahadur GC',    'phone' => '9800000015', 'email' => 'krishna@demo.com',      'address' => 'Butwal-6',            'ward_number' => '6',  'municipality' => 'Butwal Sub-Metropolitan City','district' => 'Rupandehi',     'province' => 'Lumbini Province',     'connection_type' => 'commercial',  'connection_date' => '2023-07-15'],
                ['name' => 'Mina Pandey',           'phone' => '9800000016', 'email' => 'mina@demo.com',         'address' => 'Janakpur-3',          'ward_number' => '3',  'municipality' => 'Janakpurdham Sub-Metropolitan City','district' => 'Dhanusha', 'province' => 'Madhesh Province',    'connection_type' => 'domestic',    'connection_date' => '2024-06-01'],
                ['name' => 'Prakash Neupane',       'phone' => '9800000017', 'email' => 'prakash@demo.com',      'address' => 'Dharan-15',           'ward_number' => '15', 'municipality' => 'Dharan Sub-Metropolitan City','district' => 'Sunsari',    'province' => 'Koshi Province',       'connection_type' => 'domestic',    'connection_date' => '2024-04-10'],
                ['name' => 'Sarita Thapa Magar',    'phone' => '9800000018', 'email' => 'sarita@demo.com',       'address' => 'Tulsipur-5',          'ward_number' => '5',  'municipality' => 'Tulsipur Sub-Metropolitan City','district' => 'Dang',      'province' => 'Lumbini Province',     'connection_type' => 'domestic',    'connection_date' => '2024-07-22'],
                ['name' => 'Bishnu Maya Sherpa',    'phone' => '9800000019', 'email' => 'bishnu@demo.com',       'address' => 'Hetauda-9',           'ward_number' => '9',  'municipality' => 'Hetauda Sub-Metropolitan City','district' => 'Makwanpur',  'province' => 'Bagmati Province',     'connection_type' => 'commercial',  'connection_date' => '2023-09-05'],
            ];
            foreach ($consumerData as $i => $c) {
                $consumerCode = 'CNS-DEMO-' . str_pad((string)($i + 1), 3, '0', STR_PAD_LEFT);
                Consumer::create([
                    'consumer_code' => $consumerCode,
                    'name' => $c['name'],
                    'phone' => $c['phone'],
                    'email' => $c['email'],
                    'address' => $c['address'],
                    'ward_number' => $c['ward_number'],
                    'municipality' => $c['municipality'],
                    'district' => $c['district'],
                    'province' => $c['province'],
                    'connection_type' => $c['connection_type'],
                    'connection_status' => 'active',
                    'connection_date' => $c['connection_date'],
                    'created_by' => $adminId ?? 1,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 10 consumers');
        }

        // ─── Meters ───
        $consumerIds = Consumer::pluck('id')->toArray();
        $meterCount = DB::table('meters')->count();
        if ($meterCount === 0 && !empty($consumerIds)) {
            $types = ['analog', 'digital'];
            foreach ($consumerIds as $ci => $cid) {
                $initialReading = 100 + $ci * 50;
                DB::table('meters')->insert([
                    'meter_number' => 'MTR-DEMO-' . str_pad((string)($ci + 1), 3, '0', STR_PAD_LEFT),
                    'consumer_id' => $cid,
                    'meter_type' => $types[$ci % 2],
                    'initial_reading' => $initialReading,
                    'current_reading' => $initialReading + 80 + $ci * 10,
                    'installation_date' => now()->subMonths(12 + $ci)->toDateString(),
                    'last_reading_date' => now()->subDays($ci)->toDateString(),
                    'status' => 'active',
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded ' . count($consumerIds) . ' meters');
        }

        // ─── Employees ───
        if (DB::table('employees')->count() === 0 && $adminId) {
            $empUsers = User::whereIn('role', ['super_admin', 'meter_reader'])->get();
            foreach ($empUsers as $eu) {
                DB::table('employees')->insert([
                    'employee_code' => 'EMP-' . str_pad((string)$eu->id, 3, '0', STR_PAD_LEFT),
                    'user_id' => $eu->id,
                    'designation' => $eu->role === 'meter_reader' ? 'Meter Reader' : 'Administrator',
                    'department' => $eu->role === 'meter_reader' ? 'Field Operations' : 'Management',
                    'phone' => $eu->phone,
                    'address' => 'Kathmandu, Nepal',
                    'is_active' => true,
                    'joining_date' => now()->subMonths(6)->toDateString(),
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded ' . $empUsers->count() . ' employees');
        }

        // ─── Meter Readings ───
        if (DB::table('meter_readings')->count() === 0) {
            $meters = DB::table('meters')->get();
            $readerId = User::where('role', 'meter_reader')->first()?->id ?? 1;
            foreach ($meters as $m) {
                $prevReading = $m->initial_reading;
                for ($month = 1; $month <= 3; $month++) {
                    $currentReading = $prevReading + rand(15, 40);
                    DB::table('meter_readings')->insert([
                        'meter_id' => $m->id,
                        'consumer_id' => $m->consumer_id,
                        'reader_id' => $readerId,
                        'previous_reading' => $prevReading,
                        'current_reading' => $currentReading,
                        'consumption' => $currentReading - $prevReading,
                        'reading_date' => now()->subMonths(3 - $month)->toDateString(),
                        'reading_type' => 'manual',
                        'is_synced' => true,
                        'source' => 'pos',
                        'created_at' => now(), 'updated_at' => now(),
                    ]);
                    $prevReading = $currentReading;
                }
            }
            $this->command->info('✅ Seeded meter readings');
        }

        // ─── Bills ───
        if (DB::table('bills')->count() === 0) {
            $readings = DB::table('meter_readings')->get();
            $adminUserId = $adminId ?? 1;
            foreach ($readings as $i => $r) {
                $consumption = $r->consumption;
                $usageCharge = $consumption * 10;
                $serviceCharge = 50;
                $total = $usageCharge + $serviceCharge;
                $status = $i % 3 === 0 ? 'paid' : ($i % 3 === 1 ? 'unpaid' : 'overdue');
                $billNumber = 'BILL-' . str_pad((string)($i + 1), 5, '0', STR_PAD_LEFT);
                DB::table('bills')->insert([
                    'bill_number' => $billNumber,
                    'consumer_id' => $r->consumer_id,
                    'meter_id' => $r->meter_id,
                    'meter_reading_id' => $r->id,
                    'billing_period_start' => now()->subMonths(4)->addDays($i * 30)->toDateString(),
                    'billing_period_end' => now()->subMonths(3)->addDays($i * 30)->toDateString(),
                    'due_date' => now()->subMonths(2)->addDays($i * 30)->toDateString(),
                    'previous_reading' => $r->previous_reading,
                    'current_reading' => $r->current_reading,
                    'consumption' => $consumption,
                    'usage_charge' => $usageCharge,
                    'service_charge' => $serviceCharge,
                    'total_amount' => $total,
                    'paid_amount' => $status === 'paid' ? $total : 0,
                    'due_amount' => $status === 'paid' ? 0 : $total,
                    'status' => $status,
                    'generated_by' => $adminUserId,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded bills');
        }

        // ─── Payments ───
        if (DB::table('payments')->count() === 0) {
            $paidBills = DB::table('bills')->where('status', 'paid')->get();
            $adminUserId = $adminId ?? 1;
            $methods = ['esewa', 'khalti', 'cash', 'bank_transfer'];
            foreach ($paidBills as $i => $b) {
                DB::table('payments')->insert([
                    'receipt_number' => 'RCPT-' . str_pad((string)($i + 1), 5, '0', STR_PAD_LEFT),
                    'bill_id' => $b->id,
                    'consumer_id' => $b->consumer_id,
                    'amount' => $b->total_amount,
                    'payment_method' => $methods[$i % count($methods)],
                    'payment_status' => 'verified',
                    'collected_by' => $adminUserId,
                    'payment_date' => now()->subMonth()->toDateString(),
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded payments');
        }

        // ─── Complaints ───
        if (DB::table('complaints')->count() === 0 && !empty($consumerIds)) {
            $complaintData = [
                ['Low water pressure in the morning', 'Water pressure is very low between 6-8 AM.', 'low_pressure', 'high'],
                ['Meter not working properly', 'Meter shows incorrect readings.', 'meter_issue', 'medium'],
                ['Water quality issue', 'Water appears muddy after rain.', 'water_quality', 'high'],
                ['Leakage in main pipeline', 'Water leaking from pipeline near Ward 5.', 'leakage', 'urgent'],
                ['Bill amount seems incorrect', 'Bill is higher than usual consumption.', 'billing', 'medium'],
            ];
            $adminUserId = $adminId ?? 1;
            foreach ($complaintData as $i => $c) {
                DB::table('complaints')->insert([
                    'ticket_number' => 'TKT-' . str_pad((string)($i + 1), 4, '0', STR_PAD_LEFT),
                    'consumer_id' => $consumerIds[$i % count($consumerIds)],
                    'subject' => $c[0],
                    'description' => $c[1],
                    'category' => $c[2],
                    'priority' => $c[3],
                    'status' => $i < 2 ? 'resolved' : 'pending',
                    'created_by' => $adminUserId,
                    'created_at' => now()->subDays(10 - $i), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 5 complaints');
        }

        // ─── Inventory Items ───
        if (DB::table('inventory_items')->count() === 0) {
            $items = [
                ['HDPE Pipe 2 inch', 'Pipes', 'piece', 100, 20, 1500],
                ['HDPE Pipe 4 inch', 'Pipes', 'piece', 50, 10, 3500],
                ['Brass Gate Valve 2 inch', 'Valves', 'piece', 80, 15, 800],
                ['Brass Gate Valve 4 inch', 'Valves', 'piece', 40, 8, 1800],
                ['Water Meter DN15', 'Meters', 'piece', 200, 30, 2500],
                ['Water Meter DN20', 'Meters', 'piece', 150, 25, 3200],
                ['GI Pipe Fitting Set', 'Fittings', 'set', 300, 50, 450],
                ['PVC Coupling 2 inch', 'Fittings', 'piece', 500, 100, 80],
                ['Chlorine Tablet (1kg)', 'Chemicals', 'kg', 50, 10, 600],
                ['Alum (1kg)', 'Chemicals', 'kg', 80, 15, 350],
                ['Safety Helmet', 'Safety', 'piece', 30, 5, 1200],
                ['Rubber Gloves (pair)', 'Safety', 'pair', 60, 10, 250],
            ];
            foreach ($items as $i => $item) {
                DB::table('inventory_items')->insert([
                    'item_code' => 'INV-' . str_pad((string)($i + 1), 4, '0', STR_PAD_LEFT),
                    'name' => $item[0],
                    'category' => $item[1],
                    'unit' => $item[2],
                    'quantity' => $item[3],
                    'min_quantity' => $item[4],
                    'unit_price' => $item[5],
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 12 inventory items');
        }

        // ─── Inventory Transactions ───
        if (DB::table('inventory_transactions')->count() === 0) {
            $items = DB::table('inventory_items')->get();
            $adminUserId = $adminId ?? 1;
            foreach ($items as $i => $item) {
                DB::table('inventory_transactions')->insert([
                    'transaction_number' => 'TXN-' . str_pad((string)($i + 1), 5, '0', STR_PAD_LEFT),
                    'inventory_item_id' => $item->id,
                    'type' => 'stock_in',
                    'quantity' => $item->quantity,
                    'unit_cost' => $item->unit_price * 0.8,
                    'total_cost' => $item->quantity * $item->unit_price * 0.8,
                    'transaction_date' => now()->subDays(30 - $i)->toDateString(),
                    'performed_by' => $adminUserId,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded inventory transactions');
        }

        // ─── Assets ───
        if (DB::table('assets')->count() === 0) {
            $assets = [
                ['AST-001', 'Overhead Water Tank - Central', 'Storage Tank', 'operational', 'Kathmandu, Ward 1', '2020-01-15'],
                ['AST-002', 'Overhead Water Tank - North', 'Storage Tank', 'operational', 'Kathmandu, Ward 4', '2019-06-20'],
                ['AST-003', 'Main Pump Station - Baneshwor', 'Pumping Station', 'operational', 'Baneshwor, Kathmandu', '2018-03-10'],
                ['AST-004', 'Borewell - Ward 3', 'Borewell', 'operational', 'Kathmandu, Ward 3', '2021-11-01'],
                ['AST-005', 'Treatment Plant - Lagankhel', 'Treatment Plant', 'operational', 'Lagankhel, Lalitpur', '2017-08-25'],
                ['AST-006', 'Generator Set - Backup', 'Generator', 'maintenance', 'Pump Station, Baneshwor', '2022-02-14'],
                ['AST-007', 'Distribution Pipeline - Sector A', 'Pipeline', 'operational', 'Kathmandu Valley', '2016-05-30'],
            ];
            foreach ($assets as $a) {
                DB::table('assets')->insert([
                    'asset_code' => $a[0],
                    'name' => $a[1],
                    'type' => $a[2],
                    'status' => $a[3],
                    'location' => $a[4],
                    'installation_date' => $a[5],
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 7 assets');
        }

        // ─── Maintenance Records ───
        if (DB::table('maintenance_records')->count() === 0) {
            $assets = DB::table('assets')->get();
            $adminUserId = $adminId ?? 1;
            $types = ['routine', 'repair', 'emergency', 'inspection'];
            foreach ($assets as $i => $a) {
                DB::table('maintenance_records')->insert([
                    'asset_id' => $a->id,
                    'type' => $types[$i % count($types)],
                    'description' => "Routine maintenance check for {$a->name}.",
                    'maintenance_date' => now()->subDays(15 - $i)->toDateString(),
                    'cost' => rand(5000, 50000),
                    'performed_by' => $adminUserId,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded maintenance records');
        }

        // ─── Notifications ───
        if (DB::table('notifications')->count() === 0) {
            $consumerUsers = User::where('role', 'citizen')->pluck('id')->toArray();
            $consumerIds = Consumer::pluck('id')->toArray();
            $notifData = [
                ['Your water bill for this month is now available.', 'bill_available'],
                ['Payment received successfully. Thank you!', 'payment_received'],
                ['Water supply will be interrupted on Sunday for maintenance.', 'maintenance_alert'],
                ['Your meter reading has been recorded for this month.', 'meter_reading_recorded'],
                ['Please pay your bill before the due date to avoid penalty.', 'payment_reminder'],
            ];
            foreach ($notifData as $i => $n) {
                DB::table('notifications')->insert([
                    'user_id' => $consumerUsers[$i % count($consumerUsers)] ?? $adminId,
                    'consumer_id' => $consumerIds[$i % count($consumerIds)] ?? null,
                    'type' => $n[1],
                    'channel' => 'in_app',
                    'subject' => explode(' ', $n[0])[0] . ' Notification',
                    'message' => $n[0],
                    'is_read' => $i < 2,
                    'created_at' => now()->subDays(5 - $i), 'updated_at' => now()->subDays(5 - $i),
                ]);
            }
            $this->command->info('✅ Seeded 5 notifications');
        }

        // ─── Audit Logs ───
        if (DB::table('audit_logs')->count() === 0) {
            $auditActions = [
                ['auth', 'login', 'User logged in'],
                ['consumer', 'create', 'Created new consumer record'],
                ['billing', 'generate', 'Generated monthly bills'],
                ['payment', 'verify', 'Verified payment transaction'],
                ['complaint', 'update', 'Updated complaint status'],
                ['inventory', 'stock_in', 'Added stock to inventory'],
                ['settings', 'update', 'Updated system settings'],
            ];
            foreach ($auditActions as $i => $a) {
                DB::table('audit_logs')->insert([
                    'user_id' => $adminId ?? 1,
                    'module' => $a[0],
                    'action' => $a[1],
                    'record_type' => ucfirst($a[0]),
                    'record_id' => (string)($i + 1),
                    'new_value' => json_encode(['status' => 'completed']),
                    'ip_address' => '127.0.0.1',
                    'created_at' => now()->subHours($i * 2), 'updated_at' => now()->subHours($i * 2),
                ]);
            }
            $this->command->info('✅ Seeded 7 audit logs');
        }

        // ─── Report History ───
        if (DB::table('report_history')->count() === 0) {
            $reports = [
                ['monthly_billing', 'Monthly Billing Report - June 2026'],
                ['consumer_summary', 'Consumer Summary Report'],
                ['payment_collection', 'Payment Collection Report'],
                ['complaint_analysis', 'Complaint Analysis Report'],
                ['meter_reading_log', 'Meter Reading Log'],
            ];
            foreach ($reports as $i => $r) {
                DB::table('report_history')->insert([
                    'report_type' => $r[0],
                    'report_label' => $r[1],
                    'params' => json_encode(['month' => 6, 'year' => 2026]),
                    'generated_by' => $adminId ?? 1,
                    'generated_at' => now()->subDays($i),
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 5 report history records');
        }

        // ─── Saved Reports ───
        if (DB::table('saved_reports')->count() === 0) {
            $saved = [
                ['Monthly Billing Overview', 'monthly_billing', 'Billing'],
                ['Consumer Growth Trend', 'consumer_summary', 'Consumers'],
                ['Revenue Collection Status', 'payment_collection', 'Revenue'],
            ];
            foreach ($saved as $s) {
                DB::table('saved_reports')->insert([
                    'name' => $s[0],
                    'report_type' => $s[1],
                    'category' => $s[2],
                    'params' => json_encode(['default' => true]),
                    'pinned' => true,
                    'user_id' => $adminId ?? 1,
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 3 saved reports');
        }

        // ─── Scheduled Reports ───
        if (DB::table('scheduled_reports')->count() === 0) {
            $scheduled = [
                ['Weekly Collection Report', 'payment_collection', 'weekly'],
                ['Monthly Billing Report', 'monthly_billing', 'monthly'],
            ];
            foreach ($scheduled as $s) {
                DB::table('scheduled_reports')->insert([
                    'name' => $s[0],
                    'report_type' => $s[1],
                    'frequency' => $s[2],
                    'params' => json_encode([]),
                    'recipients' => json_encode(['admin@swms.gov.np']),
                    'enabled' => true,
                    'user_id' => $adminId ?? 1,
                    'next_run_at' => now()->addDays(7),
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded 2 scheduled reports');
        }

        // ─── GIS Locations ───
        if (DB::table('gis_locations')->count() === 0) {
            $assets = DB::table('assets')->get();
            $baseLat = 27.7172;
            $baseLng = 85.3240;
            foreach ($assets as $i => $a) {
                DB::table('gis_locations')->insert([
                    'locatable_type' => 'App\\Modules\\Asset\\Models\\Asset',
                    'locatable_id' => $a->id,
                    'type' => $a->type,
                    'latitude' => $baseLat + ($i * 0.01),
                    'longitude' => $baseLng + ($i * 0.01),
                    'properties' => json_encode(['name' => $a->name, 'code' => $a->asset_code]),
                    'created_at' => now(), 'updated_at' => now(),
                ]);
            }
            $this->command->info('✅ Seeded GIS locations');
        }

        $this->command->info('');
        $this->command->info('═══════════════════════════════════════');
        $this->command->info('   All tables seeded successfully!');
        $this->command->info('═══════════════════════════════════════');
        $this->command->info("   Users:        " . User::count());
        $this->command->info("   Consumers:    " . Consumer::count());
        $this->command->info("   Meters:       " . DB::table('meters')->count());
        $this->command->info("   Bills:        " . DB::table('bills')->count());
        $this->command->info("   Payments:     " . DB::table('payments')->count());
        $this->command->info("   Complaints:   " . DB::table('complaints')->count());
        $this->command->info("   Inventory:    " . DB::table('inventory_items')->count());
        $this->command->info("   Assets:       " . DB::table('assets')->count());
        $this->command->info("   Employees:    " . DB::table('employees')->count());
        $this->command->info("   Notifications:" . DB::table('notifications')->count());
        $this->command->info('═══════════════════════════════════════');
    }
}
