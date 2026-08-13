<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Models\Tariff;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Seeds realistic data spread across months so dashboard charts render properly.
 * Run AFTER the base seeders (consumers, meters, tariffs must exist).
 */
class DashboardDataSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first()
            ?? User::where('role', 'admin')->first();
        $reader = User::where('role', 'meter_reader')->first()
            ?? $admin;
        if (!$admin) {
            return;
        }

        $domesticTariff = Tariff::where('connection_type', 'domestic')->where('is_active', true)->first();
        $commercialTariff = Tariff::where('connection_type', 'commercial')->where('is_active', true)->first();

        $consumers = Consumer::all();
        if ($consumers->isEmpty()) {
            return;
        }

        $meters = Meter::all();

        // ── 1. Create extra consumers for richer data ──────────

        $extraNames = [
            ['name' => 'Ashok Kumar Maharjan', 'code' => 'CON-00101', 'type' => 'domestic', 'ward' => 6],
            ['name' => 'Gyanendra Bahadur Karki', 'code' => 'CON-00102', 'type' => 'domestic', 'ward' => 3],
            ['name' => 'Rajani Devi Poudel', 'code' => 'CON-00103', 'type' => 'domestic', 'ward' => 8],
            ['name' => 'Pramod Kumar Shrestha', 'code' => 'CON-00104', 'type' => 'commercial', 'ward' => 2],
            ['name' => 'Sunita Thapa Magar', 'code' => 'CON-00105', 'type' => 'domestic', 'ward' => 5],
            ['name' => 'Dipak Raj Bhandari', 'code' => 'CON-00106', 'type' => 'domestic', 'ward' => 4],
            ['name' => 'Manisha Gurung', 'code' => 'CON-00107', 'type' => 'domestic', 'ward' => 7],
            ['name' => 'Rajan Adhikari', 'code' => 'CON-00108', 'type' => 'commercial', 'ward' => 1],
            ['name' => 'Kamala Rai', 'code' => 'CON-00109', 'type' => 'domestic', 'ward' => 9],
            ['name' => 'Bishnu Prasad Tamang', 'code' => 'CON-00110', 'type' => 'domestic', 'ward' => 10],
            ['name' => 'Laxmi Neupane', 'code' => 'CON-00111', 'type' => 'domestic', 'ward' => 3],
            ['name' => 'Surendra Bohara', 'code' => 'CON-00112', 'type' => 'domestic', 'ward' => 6],
        ];

        $newConsumers = [];
        foreach ($extraNames as $data) {
            $c = Consumer::updateOrCreate(
                ['consumer_code' => $data['code']],
                [
                    'name'              => $data['name'],
                    'phone'             => '984' . str_pad(rand(1000000, 9999999), 7, '0', STR_PAD_LEFT),
                    'address'           => 'Ward ' . $data['ward'] . ', Kathmandu',
                    'ward_number'       => (string) $data['ward'],
                    'municipality'      => 'Kathmandu',
                    'district'          => 'Kathmandu',
                    'province'          => 'Bagmati',
                    'connection_type'   => $data['type'],
                    'connection_status' => 'active',
                    'connection_date'   => now()->subMonths(rand(2, 18))->toDateString(),
                    'created_by'        => $admin->id,
                ],
            );
            $newConsumers[] = $c;
        }

        // Create meters for new consumers
        $meterCount = Meter::max('id') ?? 0;
        foreach ($newConsumers as $i => $c) {
            $exists = Meter::where('consumer_id', $c->id)->exists();
            if (!$exists) {
                $meterCount++;
                $init = rand(0, 300);
                Meter::create([
                    'meter_number'      => 'MTR-' . str_pad($meterCount, 5, '0', STR_PAD_LEFT),
                    'consumer_id'       => $c->id,
                    'meter_type'        => $i % 3 === 0 ? 'digital' : 'analog',
                    'initial_reading'   => $init,
                    'current_reading'   => $init + rand(200, 1500),
                    'installation_date' => $c->connection_date,
                    'last_reading_date' => now()->subDays(rand(1, 20))->toDateString(),
                    'status'            => 'active',
                ]);
            }
        }

        $allConsumers = Consumer::all();
        $allMeters = Meter::all();

        // ── 2. Create meter readings spread over 12 months ─────

        $existingReadings = MeterReading::count();
        if ($existingReadings < 100) {
            $readBatch = [];
            foreach ($allMeters as $meter) {
                if ($meter->status === 'inactive') {
                    continue;
                }
                $prev = (float) $meter->initial_reading;
                $baseDate = $meter->installation_date
                    ? \Carbon\Carbon::parse($meter->installation_date)
                    : now()->subMonths(12);

                for ($m = 1; $m <= 12; $m++) {
                    $readingDate = $baseDate->copy()->addMonths($m);
                    if ($readingDate->isFuture()) {
                        break;
                    }
                    $consumption = rand(3, 20) + (rand(0, 99) / 100);
                    $cur = round($prev + $consumption, 3);

                    $readBatch[] = [
                        'meter_id'         => $meter->id,
                        'consumer_id'      => $meter->consumer_id,
                        'reader_id'        => $reader->id,
                        'previous_reading' => $prev,
                        'current_reading'  => $cur,
                        'consumption'      => $consumption,
                        'reading_date'     => $readingDate->toDateString(),
                        'reading_type'     => 'manual',
                        'is_synced'        => 1,
                        'synced_at'        => now()->toDateTimeString(),
                        'source'           => 'pos',
                        'created_at'       => $readingDate->toDateTimeString(),
                        'updated_at'       => $readingDate->toDateTimeString(),
                    ];
                    $prev = $cur;
                }
            }
            foreach (array_chunk($readBatch, 200) as $chunk) {
                DB::table('meter_readings')->insert($chunk);
            }
        }

        // ── 3. Create bills spread over 12 months ──────────────

        $existingBills = Bill::count();
        if ($existingBills < 50) {
            $billBatch = [];
            $billNum = $existingBills + 1;

            foreach ($allConsumers as $consumer) {
                $tariff = $consumer->connection_type === 'commercial' ? $commercialTariff : $domesticTariff;
                $meter = $allMeters->where('consumer_id', $consumer->id)->first();
                $readings = MeterReading::where('consumer_id', $consumer->id)
                    ->orderBy('reading_date')->get();

                foreach ($readings as $reading) {
                    $periodStart = \Carbon\Carbon::parse($reading->reading_date)->startOfMonth()->toDateString();
                    $periodEnd   = \Carbon\Carbon::parse($reading->reading_date)->endOfMonth()->toDateString();
                    $dueDate     = \Carbon\Carbon::parse($reading->reading_date)->addDays(15)->toDateString();

                    $consumption = (float) $reading->consumption;
                    $ratePerUnit = $tariff ? (float) $tariff->rate_per_unit : 15;
                    $svcCharge   = $tariff ? (float) $tariff->service_charge : 50;
                    $minCharge   = $tariff ? (float) $tariff->min_charge : 100;

                    $usageCharge = max($minCharge, $consumption * $ratePerUnit);
                    $taxAmount   = round($usageCharge * 0.13, 2);
                    $totalAmount = round($usageCharge + $svcCharge + $taxAmount, 2);

                    // 70% paid, 20% partial, 10% unpaid
                    $roll = rand(1, 100);
                    if ($roll <= 70) {
                        $status  = 'paid';
                        $paidAmt = $totalAmount;
                    } elseif ($roll <= 90) {
                        $status  = 'partial';
                        $paidAmt = round($totalAmount * rand(30, 70) / 100, 2);
                    } else {
                        $status  = 'unpaid';
                        $paidAmt = 0;
                    }

                    $billBatch[] = [
                        'bill_number'          => 'BILL-' . str_pad($billNum++, 6, '0', STR_PAD_LEFT),
                        'consumer_id'          => $consumer->id,
                        'meter_id'             => $meter?->id,
                        'meter_reading_id'     => $reading->id,
                        'tariff_id'            => $tariff?->id,
                        'billing_period_start' => $periodStart,
                        'billing_period_end'   => $periodEnd,
                        'due_date'             => $dueDate,
                        'previous_reading'     => $reading->previous_reading,
                        'current_reading'      => $reading->current_reading,
                        'consumption'          => $consumption,
                        'usage_charge'         => $usageCharge,
                        'service_charge'       => $svcCharge,
                        'tax_name'             => 'VAT',
                        'tax_amount'           => $taxAmount,
                        'penalty'              => 0,
                        'total_amount'         => $totalAmount,
                        'paid_amount'          => $paidAmt,
                        'due_amount'           => $totalAmount - $paidAmt,
                        'status'               => $status,
                        'paid_at'              => $status === 'paid' ? $dueDate : null,
                        'payment_method'       => $status === 'paid' ? 'cash' : null,
                        'transaction_id'       => $status === 'paid' ? 'TXN-' . strtoupper(Str::random(10)) : null,
                        'generated_by'         => $admin->id,
                        'paid_by'              => $status === 'paid' ? $admin->id : null,
                        'created_at'           => $reading->created_at,
                        'updated_at'           => $reading->created_at,
                    ];
                }
            }

            foreach (array_chunk($billBatch, 200) as $chunk) {
                DB::table('bills')->insert($chunk);
            }
        }

        // ── 4. Create payments spread over 12 months ───────────

        $existingPayments = Payment::count();
        if ($existingPayments < 30) {
            $paidBills = Bill::where('status', 'paid')->get();
            $payBatch = [];
            $payNum = $existingPayments + 1;

            foreach ($paidBills as $bill) {
                $paymentDate = \Carbon\Carbon::parse($bill->paid_at ?? $bill->due_date);
                $methods = ['cash', 'cash', 'online', 'esewa', 'khalti'];

                $payBatch[] = [
                    'receipt_number'  => 'RCP-' . str_pad($payNum++, 6, '0', STR_PAD_LEFT),
                    'bill_id'         => $bill->id,
                    'consumer_id'     => $bill->consumer_id,
                    'amount'          => $bill->total_amount,
                    'payment_method'  => $methods[array_rand($methods)],
                    'transaction_id'  => 'TXN-' . strtoupper(Str::random(10)),
                    'payment_status'  => 'completed',
                    'collected_by'    => $reader->id,
                    'received_by'     => $reader->name,
                    'payment_date'    => $paymentDate->toDateString(),
                    'created_at'      => $paymentDate->toDateTimeString(),
                    'updated_at'      => $paymentDate->toDateTimeString(),
                ];
            }

            foreach (array_chunk($payBatch, 200) as $chunk) {
                DB::table('payments')->insert($chunk);
            }
        }

        // ── 5. Create more complaints for dashboard stat ────────

        $existingComplaints = Complaint::count();
        if ($existingComplaints < 15) {
            $categories = ['leakage', 'pressure', 'no_supply', 'quality', 'meter_issue', 'billing'];
            $priorities = ['low', 'medium', 'medium', 'high', 'critical'];
            $statuses   = ['open', 'open', 'in_progress', 'in_progress', 'pending', 'resolved', 'resolved', 'closed'];

            $complaintBatch = [];
            $cmpNum = $existingComplaints + 1;
            $tech = User::where('role', 'technician')->first();

            foreach ($allConsumers->random(min(15, $allConsumers->count())) as $consumer) {
                $status = $statuses[array_rand($statuses)];
                $assignedTo = $status !== 'open' ? ($tech?->id ?? $admin->id) : null;
                $resolvedAt = in_array($status, ['resolved', 'closed']) ? now()->subDays(rand(1, 10))->toDateTimeString() : null;

                $complaintBatch[] = [
                    'ticket_number'     => 'CMP-' . str_pad($cmpNum++, 5, '0', STR_PAD_LEFT),
                    'consumer_id'       => $consumer->id,
                    'subject'           => ucfirst($categories[array_rand($categories)]) . ' issue reported',
                    'description'       => 'Consumer reported a water supply issue that needs attention.',
                    'category'          => $categories[array_rand($categories)],
                    'priority'          => $priorities[array_rand($priorities)],
                    'status'            => $status,
                    'assigned_to'       => $assignedTo,
                    'assigned_at'       => $assignedTo ? now()->subDays(rand(2, 8))->toDateTimeString() : null,
                    'resolved_at'       => $resolvedAt,
                    'resolution_notes'  => $resolvedAt ? 'Issue resolved by maintenance team.' : null,
                    'province_id'       => $consumer->province_id,
                    'district_id'       => $consumer->district_id,
                    'palika_id'         => $consumer->palika_id,
                    'ward_no'           => $consumer->ward_no,
                    'ward_id'           => $consumer->ward_id,
                    'ward_name'         => $consumer->ward_name,
                    'created_by'        => $admin->id,
                    'created_at'        => now()->subDays(rand(1, 60))->toDateTimeString(),
                    'updated_at'        => now()->toDateTimeString(),
                ];
            }

            foreach (array_chunk($complaintBatch, 50) as $chunk) {
                DB::table('complaints')->insert($chunk);
            }
        }

        // ── 6. Create more notifications ───────────────────────

        $existingNotifications = DB::table('notifications')->count();
        if ($existingNotifications < 15) {
            $notifBatch = [];
            $types  = ['bill', 'payment', 'system', 'complaint', 'alert', 'task'];
            $subjects = [
                'New bill generated for your account',
                'Payment received successfully',
                'System maintenance scheduled',
                'Complaint registered and assigned',
                'Low stock alert for inventory item',
                'Meter reading assigned for today',
                'Water supply interruption notice',
                'Bill payment reminder',
                'New consumer registered',
                'Monthly report is ready',
            ];

            foreach ($allConsumers->random(min(10, $allConsumers->count())) as $i => $consumer) {
                $notifBatch[] = [
                    'user_id'     => null,
                    'consumer_id' => $consumer->id,
                    'type'        => $types[array_rand($types)],
                    'channel'     => 'in_app',
                    'subject'     => $subjects[array_rand($subjects)],
                    'message'     => 'You have a new notification regarding your water account.',
                    'data'        => json_encode(['consumer_id' => $consumer->id]),
                    'is_read'     => (bool) rand(0, 1),
                    'read_at'     => rand(0, 1) ? now()->subDays(rand(1, 5))->toDateTimeString() : null,
                    'sent_at'     => now()->subDays(rand(0, 10))->toDateTimeString(),
                    'created_at'  => now()->subDays(rand(0, 10))->toDateTimeString(),
                    'updated_at'  => now()->toDateTimeString(),
                ];
            }

            // Add staff notifications
            $staffNotifs = [
                ['user_id' => $admin->id, 'type' => 'system', 'subject' => 'Welcome to SWMS Dashboard', 'message' => 'Your platform is ready. Start managing your water utility.'],
                ['user_id' => $admin->id, 'type' => 'alert', 'subject' => 'Monthly billing cycle reminder', 'message' => 'Generate bills for the current billing cycle.'],
                ['user_id' => $admin->id, 'type' => 'system', 'subject' => 'New organization registered', 'message' => 'A new water office has joined the platform.'],
            ];
            foreach ($staffNotifs as $sn) {
                $notifBatch[] = array_merge($sn, [
                    'consumer_id' => null,
                    'channel'     => 'in_app',
                    'data'        => null,
                    'is_read'     => 0,
                    'read_at'     => null,
                    'sent_at'     => now()->toDateTimeString(),
                    'created_at'  => now()->toDateTimeString(),
                    'updated_at'  => now()->toDateTimeString(),
                ]);
            }

            DB::table('notifications')->insert($notifBatch);
        }
    }
}
