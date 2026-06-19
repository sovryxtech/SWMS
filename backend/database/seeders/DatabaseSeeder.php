<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Models\Tariff;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(UserCredentialSeeder::class);
        $this->call(LocationSeeder::class);

        // ── 1. Users ──────────────────────────────────────────────────────
        $admin = User::updateOrCreate(['email' => 'admin@swms.com'], [
            'name'      => 'Super Admin',
            'phone'     => '9800000000',
            'password'  => Hash::make('password'),
            'role'      => 'super_admin',
            'is_active' => true,
        ]);

        $billing = User::updateOrCreate(['email' => 'billing@swms.com'], [
            'name'      => 'Billing Staff',
            'phone'     => '9800000001',
            'password'  => Hash::make('password'),
            'role'      => 'billing_staff',
            'is_active' => true,
        ]);

        User::updateOrCreate(['email' => 'reader@swms.com'], [
            'name'      => 'Meter Reader',
            'phone'     => '9800000002',
            'password'  => Hash::make('password'),
            'role'      => 'meter_reader',
            'is_active' => true,
        ]);

        User::updateOrCreate(['email' => 'tech@swms.com'], [
            'name'      => 'Technician',
            'phone'     => '9800000003',
            'password'  => Hash::make('password'),
            'role'      => 'technician',
            'is_active' => true,
        ]);

        // ── 2. Tariffs ────────────────────────────────────────────────────
        $domesticTariff = Tariff::create([
            'name'           => 'Domestic Standard',
            'connection_type'=> 'domestic',
            'min_charge'     => 100,
            'min_usage'      => 0,
            'rate_per_unit'  => 32,
            'service_charge' => 50,
            'penalty_rate'   => 5,
            'effective_from' => '2024-01-01',
            'is_active'      => true,
        ]);

        $commercialTariff = Tariff::create([
            'name'           => 'Commercial Standard',
            'connection_type'=> 'commercial',
            'min_charge'     => 500,
            'min_usage'      => 0,
            'rate_per_unit'  => 65,
            'service_charge' => 100,
            'penalty_rate'   => 10,
            'effective_from' => '2024-01-01',
            'is_active'      => true,
        ]);

        $institutionalTariff = Tariff::create([
            'name'           => 'Institutional Standard',
            'connection_type'=> 'institutional',
            'min_charge'     => 300,
            'min_usage'      => 0,
            'rate_per_unit'  => 45,
            'service_charge' => 75,
            'penalty_rate'   => 7,
            'effective_from' => '2024-01-01',
            'is_active'      => true,
        ]);

        // ── 3. Consumer data ──────────────────────────────────────────────
        $consumers = [
            // Domestic consumers
            ['name'=>'Ram Bahadur Thapa',    'phone'=>'9851234567','email'=>'ram@example.com',      'ward'=>'1','type'=>'domestic',      'status'=>'active',   'address'=>'Bishalnagar, Ward 1'],
            ['name'=>'Sita Tamang',          'phone'=>'9842345678','email'=>'sita@example.com',     'ward'=>'2','type'=>'domestic',      'status'=>'active',   'address'=>'Majhitar, Ward 2'],
            ['name'=>'Prakash Gurung',       'phone'=>'9853456789','email'=>'prakash@example.com',  'ward'=>'3','type'=>'domestic',      'status'=>'active',   'address'=>'Bhotobahal, Ward 3'],
            ['name'=>'Gopal Karki',          'phone'=>'9854567890','email'=>'gopal@example.com',    'ward'=>'1','type'=>'domestic',      'status'=>'inactive', 'address'=>'Bishalnagar, Ward 1'],
            ['name'=>'Nirmala Shrestha',     'phone'=>'9845678901','email'=>'nirmala@example.com',  'ward'=>'2','type'=>'domestic',      'status'=>'active',   'address'=>'Majhitar, Ward 2'],
            ['name'=>'Sunita Lama',          'phone'=>'9846789013','email'=>'sunita@example.com',   'ward'=>'4','type'=>'domestic',      'status'=>'active',   'address'=>'Danda Gaun, Ward 4'],
            ['name'=>'Tashi Sherpa',         'phone'=>'9857890123','email'=>'tashi@example.com',    'ward'=>'5','type'=>'domestic',      'status'=>'inactive', 'address'=>'Simthal, Ward 5'],
            ['name'=>'Manoj Gautam',         'phone'=>'9847890124','email'=>'manoj@example.com',    'ward'=>'2','type'=>'domestic',      'status'=>'active',   'address'=>'Majhitar, Ward 2'],
            ['name'=>'Kamala Rai',           'phone'=>'9858901234','email'=>'kamala@example.com',   'ward'=>'3','type'=>'domestic',      'status'=>'active',   'address'=>'Bhotobahal, Ward 3'],
            ['name'=>'Bikash Adhikari',      'phone'=>'9869012345','email'=>'bikash@example.com',   'ward'=>'1','type'=>'domestic',      'status'=>'active',   'address'=>'Bishalnagar, Ward 1'],
            ['name'=>'Puja Magar',           'phone'=>'9870123456','email'=>'puja@example.com',     'ward'=>'6','type'=>'domestic',      'status'=>'active',   'address'=>'Tallo Gaun, Ward 6'],
            ['name'=>'Deepak Bhandari',      'phone'=>'9881234567','email'=>'deepak@example.com',   'ward'=>'7','type'=>'domestic',      'status'=>'active',   'address'=>'Nayabazar, Ward 7'],
            ['name'=>'Anita Subedi',         'phone'=>'9892345678','email'=>'anita@example.com',    'ward'=>'8','type'=>'domestic',      'status'=>'active',   'address'=>'Khahare, Ward 8'],
            ['name'=>'Rajan Poudel',         'phone'=>'9803456789','email'=>'rajan@example.com',    'ward'=>'9','type'=>'domestic',      'status'=>'active',   'address'=>'Deurali, Ward 9'],
            ['name'=>'Mina Rai',             'phone'=>'9814567890','email'=>'mina@example.com',     'ward'=>'10','type'=>'domestic',     'status'=>'active',   'address'=>'Bagar, Ward 10'],
            ['name'=>'Suresh Basnet',        'phone'=>'9825678901','email'=>'suresh@example.com',   'ward'=>'11','type'=>'domestic',     'status'=>'active',   'address'=>'Pokhara, Ward 11'],
            ['name'=>'Gita Khadka',          'phone'=>'9836789012','email'=>'gita@example.com',     'ward'=>'12','type'=>'domestic',     'status'=>'active',   'address'=>'Lakeside, Ward 12'],
            ['name'=>'Nabin Thapa',          'phone'=>'9847890123','email'=>'nabin@example.com',    'ward'=>'1','type'=>'domestic',      'status'=>'active',   'address'=>'Bishalnagar, Ward 1'],
            ['name'=>'Sarita Limbu',         'phone'=>'9858901235','email'=>'sarita@example.com',   'ward'=>'2','type'=>'domestic',      'status'=>'active',   'address'=>'Majhitar, Ward 2'],
            ['name'=>'Hari Prasad Sharma',   'phone'=>'9869012346','email'=>'hari@example.com',     'ward'=>'3','type'=>'domestic',      'status'=>'active',   'address'=>'Bhotobahal, Ward 3'],
            // Commercial consumers
            ['name'=>'Hotel Himalaya Pvt. Ltd.','phone'=>'9853456789','email'=>'info@himalaya.com', 'ward'=>'3','type'=>'commercial',    'status'=>'active',   'address'=>'Bhotobahal, Ward 3'],
            ['name'=>'Shivapuri School',     'phone'=>'9846789012','email'=>'info@shivapuri.edu.np','ward'=>'3','type'=>'commercial',    'status'=>'active',   'address'=>'Bhotobahal, Ward 3'],
            ['name'=>'Sunrise Bakery',       'phone'=>'9857890124','email'=>'sunrise@example.com',  'ward'=>'4','type'=>'commercial',    'status'=>'active',   'address'=>'Danda Gaun, Ward 4'],
            ['name'=>'Everest Pharmacy',     'phone'=>'9868901235','email'=>'everest@example.com',  'ward'=>'5','type'=>'commercial',    'status'=>'active',   'address'=>'Simthal, Ward 5'],
            ['name'=>'Annapurna Restaurant', 'phone'=>'9879012346','email'=>'annapurna@example.com','ward'=>'6','type'=>'commercial',    'status'=>'inactive', 'address'=>'Tallo Gaun, Ward 6'],
            // Institutional consumers
            ['name'=>'Government Office',    'phone'=>'9779858901234','email'=>'govoffice@example.gov.np','ward'=>'1','type'=>'institutional','status'=>'active','address'=>'Bishalnagar, Ward 1'],
            ['name'=>'Community Health Post','phone'=>'9801234567','email'=>'chp@example.gov.np',   'ward'=>'2','type'=>'institutional', 'status'=>'active',   'address'=>'Majhitar, Ward 2'],
            ['name'=>'Primary School Ward 4','phone'=>'9812345678','email'=>'school4@example.gov.np','ward'=>'4','type'=>'institutional','status'=>'active',   'address'=>'Danda Gaun, Ward 4'],
        ];

        $municipality = 'Shivapuri Rural Municipality';
        $district     = 'Nuwakot';
        $province     = 'Bagmati Province';

        $createdConsumers = [];
        foreach ($consumers as $i => $data) {
            $code = 'CON-2505-' . str_pad($i + 100, 5, '0', STR_PAD_LEFT);
            $consumer = Consumer::create([
                'consumer_code'    => $code,
                'name'             => $data['name'],
                'citizenship_number'=> '12345-' . str_pad($i + 1, 5, '0', STR_PAD_LEFT),
                'phone'            => $data['phone'],
                'email'            => $data['email'],
                'address'          => $data['address'],
                'ward_number'      => $data['ward'],
                'municipality'     => $municipality,
                'district'         => $district,
                'province'         => $province,
                'connection_type'  => $data['type'],
                'connection_status'=> $data['status'],
                'connection_date'  => Carbon::now()->subMonths(rand(6, 36))->toDateString(),
                'latitude'         => 27.7172 + (rand(-100, 100) / 10000),
                'longitude'        => 85.3240 + (rand(-100, 100) / 10000),
                'created_by'       => $admin->id,
                'created_at'       => Carbon::now()->subDays(rand(30, 400)),
            ]);
            $createdConsumers[] = ['consumer' => $consumer, 'type' => $data['type']];
        }

        // ── 4. Meters ─────────────────────────────────────────────────────
        $meters = [];
        foreach ($createdConsumers as $i => $item) {
            $consumer = $item['consumer'];
            if ($consumer->connection_status === 'inactive') continue;

            $meterNum = 'MTR-2024-' . str_pad($i + 100, 5, '0', STR_PAD_LEFT);
            $initial  = rand(0, 500);
            $current  = $initial + rand(200, 2000);

            $meter = Meter::create([
                'meter_number'        => $meterNum,
                'consumer_id'         => $consumer->id,
                'meter_type'          => $item['type'] === 'commercial' ? 'digital' : 'analog',
                'initial_reading'     => $initial,
                'current_reading'     => $current,
                'installation_date'   => $consumer->connection_date,
                'last_reading_date'   => Carbon::now()->subDays(rand(1, 30))->toDateString(),
                'status'              => 'active',
                'location_description'=> $consumer->address,
            ]);
            $meters[$consumer->id] = $meter;
        }

        // ── 5. Bills & Payments (12 months history) ───────────────────────
        $billCount    = 0;
        $paymentCount = 0;

        foreach ($createdConsumers as $item) {
            $consumer = $item['consumer'];
            $meter    = $meters[$consumer->id] ?? null;
            $tariff   = $item['type'] === 'commercial' ? $commercialTariff
                      : ($item['type'] === 'institutional' ? $institutionalTariff : $domesticTariff);

            $prevReading = $meter?->initial_reading ?? 0;

            for ($m = 11; $m >= 0; $m--) {
                $periodStart = Carbon::now()->subMonths($m)->startOfMonth();
                $periodEnd   = Carbon::now()->subMonths($m)->endOfMonth();
                $dueDate     = $periodEnd->copy()->addDays(15);

                $consumption  = rand(8, 35);
                $currReading  = $prevReading + $consumption;
                $usageCharge  = max($tariff->min_charge, $consumption * $tariff->rate_per_unit);
                $totalAmount  = $usageCharge + $tariff->service_charge;

                // Determine payment status
                $isPast    = $dueDate->isPast();
                $isRecent  = $m <= 1;
                $willPay   = $consumer->connection_status === 'active' && ($isPast ? rand(0, 10) > 2 : rand(0, 10) > 5);

                $paidAmount = $willPay ? $totalAmount : ($isRecent ? 0 : ($isPast && rand(0, 10) > 7 ? $totalAmount * 0.5 : 0));
                $dueAmount  = $totalAmount - $paidAmount;
                $status     = $paidAmount >= $totalAmount ? 'paid'
                            : ($paidAmount > 0 ? 'partial'
                            : ($isPast && $dueDate->copy()->addDays(30)->isPast() ? 'overdue' : 'unpaid'));

                $billNumber = 'BILL-' . strtoupper(Str::random(10));

                $bill = Bill::create([
                    'bill_number'          => $billNumber,
                    'consumer_id'          => $consumer->id,
                    'meter_id'             => $meter?->id,
                    'tariff_id'            => $tariff->id,
                    'billing_period_start' => $periodStart->toDateString(),
                    'billing_period_end'   => $periodEnd->toDateString(),
                    'due_date'             => $dueDate->toDateString(),
                    'previous_reading'     => $prevReading,
                    'current_reading'      => $currReading,
                    'consumption'          => $consumption,
                    'usage_charge'         => $usageCharge,
                    'service_charge'       => $tariff->service_charge,
                    'penalty'              => $status === 'overdue' ? round($totalAmount * $tariff->penalty_rate / 100, 2) : 0,
                    'total_amount'         => $totalAmount,
                    'paid_amount'          => $paidAmount,
                    'due_amount'           => $dueAmount,
                    'status'               => $status,
                    'paid_at'              => $paidAmount > 0 ? $dueDate->copy()->subDays(rand(1, 10))->toDateString() : null,
                    'generated_by'         => $billing->id,
                    'created_at'           => $periodEnd->copy()->addDay(),
                ]);

                $billCount++;
                $prevReading = $currReading;

                // Create payment record if paid
                if ($paidAmount > 0) {
                    $methods = ['cash', 'esewa', 'khalti', 'qr', 'bank_transfer'];
                    Payment::create([
                        'receipt_number'  => 'RCPT-' . strtoupper(Str::random(10)),
                        'bill_id'         => $bill->id,
                        'consumer_id'     => $consumer->id,
                        'amount'          => $paidAmount,
                        'payment_method'  => $methods[array_rand($methods)],
                        'transaction_id'  => 'TXN-' . strtoupper(Str::random(8)),
                        'payment_status'  => 'completed',
                        'collected_by'    => $billing->id,
                        'payment_date'    => $bill->paid_at ?? $dueDate->copy()->subDays(rand(1, 5))->toDateString(),
                        'created_at'      => $bill->paid_at ?? $dueDate->copy()->subDays(rand(1, 5)),
                    ]);
                    $paymentCount++;
                }
            }
        }

        // ── 6. Complaints ─────────────────────────────────────────────────
        $complaintSubjects = [
            ['subject'=>'No Water Supply',      'category'=>'supply',      'priority'=>'high'],
            ['subject'=>'Low Water Pressure',   'category'=>'pressure',    'priority'=>'medium'],
            ['subject'=>'Leakage in Pipeline',  'category'=>'leakage',     'priority'=>'high'],
            ['subject'=>'High Bill Amount',     'category'=>'billing',     'priority'=>'medium'],
            ['subject'=>'Meter Problem',        'category'=>'meter',       'priority'=>'medium'],
            ['subject'=>'Dirty Water',          'category'=>'quality',     'priority'=>'high'],
            ['subject'=>'Meter Not Working',    'category'=>'meter',       'priority'=>'low'],
            ['subject'=>'Billing Dispute',      'category'=>'billing',     'priority'=>'low'],
            ['subject'=>'Connection Request',   'category'=>'connection',  'priority'=>'low'],
            ['subject'=>'Water Contamination',  'category'=>'quality',     'priority'=>'critical'],
        ];

        $statuses = ['pending', 'in_progress', 'resolved', 'closed'];

        foreach ($createdConsumers as $i => $item) {
            if (rand(0, 10) < 6) continue; // ~40% of consumers have complaints

            $numComplaints = rand(1, 3);
            for ($c = 0; $c < $numComplaints; $c++) {
                $template  = $complaintSubjects[array_rand($complaintSubjects)];
                $status    = $statuses[array_rand($statuses)];
                $createdAt = Carbon::now()->subDays(rand(1, 180));

                Complaint::create([
                    'ticket_number'    => 'CMP-' . date('Y') . '-' . str_pad($i * 3 + $c + 1, 3, '0', STR_PAD_LEFT),
                    'consumer_id'      => $item['consumer']->id,
                    'subject'          => $template['subject'],
                    'description'      => "Consumer reported: {$template['subject']}. Please investigate and resolve.",
                    'category'         => $template['category'],
                    'priority'         => $template['priority'],
                    'status'           => $status,
                    'assigned_to'      => in_array($status, ['in_progress', 'resolved', 'closed']) ? $admin->id : null,
                    'assigned_at'      => in_array($status, ['in_progress', 'resolved', 'closed']) ? $createdAt->copy()->addDays(1) : null,
                    'resolved_at'      => in_array($status, ['resolved', 'closed']) ? $createdAt->copy()->addDays(rand(2, 10)) : null,
                    'resolution_notes' => in_array($status, ['resolved', 'closed']) ? 'Issue has been investigated and resolved.' : null,
                    'created_by'       => $admin->id,
                    'created_at'       => $createdAt,
                ]);
            }
        }

        $this->command->info('✅ Seeded: ' . count($createdConsumers) . ' consumers, ' . $billCount . ' bills, ' . $paymentCount . ' payments');
    }
}
