<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Billing\Models\Tariff;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Employee\Models\Employee;
use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\Ward;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\Settings\Models\Setting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MeterReaderDemoSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure locations are seeded
        $palika = Palika::first();
        if (!$palika) {
            $this->command->info('No palikas found — running LocationSeeder first...');
            $this->call(LocationSeeder::class);
            $palika = Palika::first();
            if (!$palika) {
                $this->command->error('LocationSeeder failed to create palikas.');
                return;
            }
        }
        $ward = Ward::firstOrCreate(
            ['palika_id' => $palika->id, 'ward_number' => 1],
            ['name' => 'Ward No. 1'],
        );

        // 2. Tariff for domestic connections
        Tariff::updateOrCreate(
            ['connection_type' => 'domestic', 'is_active' => true],
            [
                'name' => 'Domestic Rate',
                'min_charge' => 200,
                'min_usage' => 0,
                'rate_per_unit' => 8,
                'service_charge' => 50,
                'penalty_rate' => 5,
                'effective_from' => '2024-01-01',
                'effective_to' => null,
                'is_active' => true,
            ],
        );

        // 3. Tax setting
        Setting::updateOrCreate(
            ['key' => 'billing.taxes'],
            [
                'group' => 'billing',
                'value' => ['name' => 'VAT', 'percent' => 10],
                'description' => 'Tax applied to bills',
            ],
        );

        // 4. Penalty setting
        Setting::updateOrCreate(
            ['key' => 'billing.penalty'],
            [
                'group' => 'billing',
                'value' => ['enabled' => true, 'grace_days' => 15, 'rate' => 5],
                'description' => 'Late payment penalty configuration',
            ],
        );

        // 5. Employee record for meter reader
        $readerUser = User::where('email', 'sitalmahato00@gmail.com')->first();
        if (!$readerUser) {
            $this->command->warn('Meter reader user not found. Run UserCredentialSeeder first.');
            return;
        }
        Employee::updateOrCreate(
            ['user_id' => $readerUser->id],
            [
                'employee_code' => 'MR-' . strtoupper(Str::random(6)),
                'designation' => 'Meter Reader',
                'department' => 'Field Operations',
                'is_active' => true,
                'work_ward_no' => 1,
                'ward_no' => 1,
                'ward_id' => $ward->id,
                'palika_id' => $palika->id,
            ],
        );

        // 6. Consumers + Meters
        $consumers = [
            ['code' => 'CNS-DEMO-001', 'name' => 'Ram Prasad Sharma',  'phone' => '9800000101', 'address' => 'Main Road, Ward 1'],
            ['code' => 'CNS-DEMO-002', 'name' => 'Sita Devi Acharya',  'phone' => '9800000102', 'address' => 'Tole Marg, Ward 1'],
            ['code' => 'CNS-DEMO-003', 'name' => 'Hari Bahadur Thapa', 'phone' => '9800000103', 'address' => 'School Road, Ward 1'],
            ['code' => 'CNS-DEMO-004', 'name' => 'Gita Kumari Poudel', 'phone' => '9800000104', 'address' => 'Hospital Line, Ward 1'],
            ['code' => 'CNS-DEMO-005', 'name' => 'Krishna Manandhar',  'phone' => '9800000105', 'address' => 'Temple Area, Ward 1'],
        ];

        $meterIdx = 1;
        foreach ($consumers as $c) {
            $consumer = Consumer::updateOrCreate(
                ['consumer_code' => $c['code']],
                [
                    'name' => $c['name'],
                    'phone' => $c['phone'],
                    'address' => $c['address'],
                    'ward_number' => '1',
                    'municipality' => $palika->name,
                    'connection_type' => 'domestic',
                    'connection_status' => 'active',
                    'connection_date' => '2024-01-15',
                    'created_by' => $readerUser->id,
                ],
            );

            Meter::updateOrCreate(
                ['meter_number' => 'MT-DEMO-' . str_pad($meterIdx, 3, '0', STR_PAD_LEFT)],
                [
                    'consumer_id' => $consumer->id,
                    'meter_type' => 'analog',
                    'initial_reading' => 0,
                    'current_reading' => $meterIdx * 150,
                    'installation_date' => '2024-01-15',
                    'last_reading_date' => now()->subDays(30),
                    'status' => 'active',
                ],
            );
            $meterIdx++;
        }

        $this->command->info('✅ Seeded 1 tariff, 1 tax setting, 1 penalty setting, 1 employee, 5 consumers with meters for ward 1');
    }
}
