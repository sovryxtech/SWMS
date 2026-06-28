<?php

namespace Database\Seeders;

use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Database\Seeder;

class NepaliDemoSeeder extends Seeder
{
    public function run(): void
    {
        $consumers = [
            [
                'consumer_code' => 'CNS-NP-001',
                'name' => 'Ram Bahadur Thapa',
                'name_ne' => 'राम बहादुर थापा',
                'phone' => '9841234567',
                'email' => 'ram.thapa@example.com',
                'address' => 'Sundarijal, Kathmandu',
                'address_ne' => 'सुन्दरीजल, काठमाडौं',
                'municipality' => 'Kathmandu Metropolitan',
                'municipality_ne' => 'काठमाडौं महानगरपालिका',
                'ward_number' => 1,
                'connection_type' => 'domestic',
                'connection_status' => 'active',
            ],
            [
                'consumer_code' => 'CNS-NP-002',
                'name' => 'Hari Prasad Sharma',
                'name_ne' => 'हरि प्रसाद शर्मा',
                'phone' => '9842345678',
                'email' => 'hari.sharma@example.com',
                'address' => 'Lalitpur, Bagmati',
                'address_ne' => 'ललितपुर, बागमती',
                'municipality' => 'Lalitpur Metropolitan',
                'municipality_ne' => 'ललितपुर महानगरपालिका',
                'ward_number' => 3,
                'connection_type' => 'domestic',
                'connection_status' => 'active',
            ],
            [
                'consumer_code' => 'CNS-NP-003',
                'name' => 'Sita Devi Poudel',
                'name_ne' => 'सीता देवी पौडेल',
                'phone' => '9843456789',
                'email' => 'sita.poudel@example.com',
                'address' => 'Pokhara, Kaski',
                'address_ne' => 'पोखरा, कास्की',
                'municipality' => 'Pokhara Metropolitan',
                'municipality_ne' => 'पोखरा महानगरपालिका',
                'ward_number' => 5,
                'connection_type' => 'commercial',
                'connection_status' => 'active',
            ],
            [
                'consumer_code' => 'CNS-NP-004',
                'name' => 'Krishna Kumar Adhikari',
                'name_ne' => 'कृष्ण कुमार अधिकारी',
                'phone' => '9844567890',
                'email' => 'krishna.adhikari@example.com',
                'address' => 'Bhaktapur, Bagmati',
                'address_ne' => 'भक्तपुर, बागमती',
                'municipality' => 'Bhaktapur Municipality',
                'municipality_ne' => 'भक्तपुर नगरपालिका',
                'ward_number' => 2,
                'connection_type' => 'domestic',
                'connection_status' => 'active',
            ],
            [
                'consumer_code' => 'CNS-NP-005',
                'name' => 'Gita Kumari Gurung',
                'name_ne' => 'गीता कुमारी गुरुङ',
                'phone' => '9845678901',
                'email' => 'gita.gurung@example.com',
                'address' => 'Biratnagar, Morang',
                'address_ne' => 'विराटनगर, मोरङ',
                'municipality' => 'Biratnagar Metropolitan',
                'municipality_ne' => 'विराटनगर महानगरपालिका',
                'ward_number' => 7,
                'connection_type' => 'institutional',
                'connection_status' => 'active',
            ],
            [
                'consumer_code' => 'CNS-NP-006',
                'name' => 'Mohan Lal Shrestha',
                'name_ne' => 'मोहन लाल श्रेष्ठ',
                'phone' => '9846789012',
                'email' => 'mohan.shrestha@example.com',
                'address' => 'Bharatpur, Chitwan',
                'address_ne' => 'भरतपुर, चितवन',
                'municipality' => 'Bharatpur Metropolitan',
                'municipality_ne' => 'भरतपुर महानगरपालिका',
                'ward_number' => 4,
                'connection_type' => 'commercial',
                'connection_status' => 'active',
            ],
        ];

        foreach ($consumers as $data) {
            $consumer = Consumer::firstOrCreate(
                ['consumer_code' => $data['consumer_code']],
                $data
            );

            // Create meter
            $meter = Meter::firstOrCreate(
                ['meter_number' => 'MTR-NP-' . str_pad($consumer->id, 4, '0', STR_PAD_LEFT)],
                [
                    'consumer_id' => $consumer->id,
                    'meter_type' => 'domestic',
                    'initial_reading' => 0,
                    'current_reading' => rand(100, 500),
                    'installation_date' => now()->subMonths(12),
                    'status' => 'active',
                ]
            );

            // Create reading
            MeterReading::firstOrCreate(
                [
                    'meter_id' => $meter->id,
                    'reading_date' => now()->subMonth()->format('Y-m-d'),
                ],
                [
                    'consumer_id' => $consumer->id,
                    'previous_reading' => $meter->initial_reading,
                    'current_reading' => $meter->current_reading,
                    'consumption' => $meter->current_reading - $meter->initial_reading,
                    'reading_type' => 'regular',
                    'is_synced' => true,
                ]
            );

            // Create bill
            Bill::firstOrCreate(
                [
                    'bill_number' => 'BILL-NP-' . str_pad($consumer->id, 4, '0', STR_PAD_LEFT) . '-01',
                    'consumer_id' => $consumer->id,
                ],
                [
                    'meter_id' => $meter->id,
                    'billing_period_start' => now()->subMonth()->startOfMonth(),
                    'billing_period_end' => now()->subMonth()->endOfMonth(),
                    'due_date' => now()->addDays(15),
                    'usage_charge' => rand(500, 2000),
                    'service_charge' => 100,
                    'penalty' => 0,
                    'total_amount' => rand(600, 2500),
                    'paid_amount' => 0,
                    'due_amount' => rand(600, 2500),
                    'status' => 'unpaid',
                ]
            );
        }

        $this->command->info('Nepali demo data seeded successfully!');
    }
}
