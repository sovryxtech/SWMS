<?php

namespace Database\Seeders;

use App\Models\Notification;
use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Seeds realistic demo data for the consumer@swms.com test account.
 * Safe to re-run — wipes existing demo data first, then recreates.
 *
 * Run with:  php artisan db:seed --class=ConsumerDemoSeeder
 */
class ConsumerDemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin        = User::where('role', 'super_admin')->first();
        $reader       = User::where('role', 'meter_reader')->first() ?? $admin;
        $consumer     = Consumer::where('email', 'sitalmahato00@gmail.com')->first();
        $consumerUser = User::where('email', 'sitalmahato00@gmail.com')->first();

        if (! $consumer) {
            $this->command->warn('Consumer record not found. Run UserCredentialSeeder first.');
            return;
        }

        $adminId  = $admin?->id  ?? 1;
        $readerId = $reader?->id ?? $adminId;

        // ── Wipe existing demo data for this consumer ──────────────────────
        Payment::where('consumer_id', $consumer->id)->delete();
        Bill::where('consumer_id', $consumer->id)->withTrashed()->forceDelete();
        MeterReading::where('consumer_id', $consumer->id)->delete();
        Complaint::where('consumer_id', $consumer->id)->withTrashed()->forceDelete();
        Notification::where('consumer_id', $consumer->id)->delete();
        Meter::where('consumer_id', $consumer->id)->withTrashed()->forceDelete();

        // ── 1. Meter ────────────────────────────────────────────────────────
        $meter = Meter::create([
            'meter_number'         => 'MTR-DEMO-001',
            'consumer_id'          => $consumer->id,
            'meter_type'           => 'digital',
            'initial_reading'      => 100.000,
            'current_reading'      => 220.000,
            'installation_date'    => now()->subMonths(8)->toDateString(),
            'last_reading_date'    => now()->subDays(5)->toDateString(),
            'status'               => 'active',
            'location_description' => 'Front gate, ground floor',
        ]);

        // ── 2. Meter readings (6 months) ────────────────────────────────────
        $readingDefs = [
            ['prev' => 100, 'curr' => 118, 'months_ago' => 5],
            ['prev' => 118, 'curr' => 137, 'months_ago' => 4],
            ['prev' => 137, 'curr' => 158, 'months_ago' => 3],
            ['prev' => 158, 'curr' => 178, 'months_ago' => 2],
            ['prev' => 178, 'curr' => 200, 'months_ago' => 1],
            ['prev' => 200, 'curr' => 220, 'months_ago' => 0],
        ];

        $createdReadings = [];
        foreach ($readingDefs as $r) {
            $date = $r['months_ago'] === 0
                ? now()->subDays(5)->toDateString()
                : now()->subMonths($r['months_ago'])->startOfMonth()->addDays(25)->toDateString();

            $createdReadings[] = MeterReading::create([
                'meter_id'         => $meter->id,
                'consumer_id'      => $consumer->id,
                'reader_id'        => $readerId,
                'previous_reading' => $r['prev'],
                'current_reading'  => $r['curr'],
                'consumption'      => $r['curr'] - $r['prev'],
                'reading_date'     => $date,
                'reading_type'     => 'manual',
                'is_synced'        => true,
                'synced_at'        => now(),
                'source'           => 'web',
            ]);
        }

        // ── 3. Bills: 4 paid (admin-verified) + 1 current unpaid ───────────
        // Payment flow: consumer submits → 'pending' → admin verifies → 'verified' → bill 'paid'
        $billDefs = [
            ['offset' => 5, 'prev' => 100, 'curr' => 118, 'consumption' => 18, 'status' => 'paid',   'pmt_status' => 'verified', 'method' => 'esewa'],
            ['offset' => 4, 'prev' => 118, 'curr' => 137, 'consumption' => 19, 'status' => 'paid',   'pmt_status' => 'verified', 'method' => 'khalti'],
            ['offset' => 3, 'prev' => 137, 'curr' => 158, 'consumption' => 21, 'status' => 'paid',   'pmt_status' => 'verified', 'method' => 'cash'],
            ['offset' => 2, 'prev' => 158, 'curr' => 178, 'consumption' => 20, 'status' => 'paid',   'pmt_status' => 'verified', 'method' => 'bank_transfer'],
            ['offset' => 1, 'prev' => 178, 'curr' => 200, 'consumption' => 22, 'status' => 'unpaid', 'pmt_status' => null,       'method' => null],
        ];

        $createdBills = [];
        foreach ($billDefs as $i => $def) {
            $periodStart   = now()->subMonths($def['offset'])->startOfMonth();
            $periodEnd     = $periodStart->copy()->endOfMonth();
            $dueDate       = $periodEnd->copy()->addDays(15);
            $usageCharge   = $def['consumption'] * 50;
            $serviceCharge = 100;
            $total         = $usageCharge + $serviceCharge;
            $isPaid        = $def['status'] === 'paid';
            $paidAmt       = $isPaid ? $total : 0;
            $dueAmt        = $total - $paidAmt;
            $billNumber    = 'BILL-' . $periodStart->format('Ym') . '-' . str_pad($i + 1, 3, '0', STR_PAD_LEFT);

            $bill = Bill::create([
                'bill_number'          => $billNumber,
                'consumer_id'          => $consumer->id,
                'meter_id'             => $meter->id,
                'meter_reading_id'     => $createdReadings[$i]->id ?? null,
                'billing_period_start' => $periodStart->toDateString(),
                'billing_period_end'   => $periodEnd->toDateString(),
                'due_date'             => $dueDate->toDateString(),
                'previous_reading'     => $def['prev'],
                'current_reading'      => $def['curr'],
                'consumption'          => $def['consumption'],
                'usage_charge'         => $usageCharge,
                'service_charge'       => $serviceCharge,
                'tax_name'             => null,
                'tax_amount'           => 0,
                'penalty'              => 0,
                'total_amount'         => $total,
                'paid_amount'          => $paidAmt,
                'due_amount'           => $dueAmt,
                'status'               => $def['status'],
                'paid_at'              => $isPaid ? $dueDate->copy()->subDays(3)->toDateString() : null,
                'payment_method'       => $def['method'],
                'generated_by'         => $adminId,
            ]);

            $createdBills[] = $bill;

            // Create a payment record for each paid bill (status: verified = admin confirmed)
            if ($isPaid) {
                Payment::create([
                    'receipt_number'  => 'RCT-' . strtoupper(Str::random(8)),
                    'bill_id'         => $bill->id,
                    'consumer_id'     => $consumer->id,
                    'amount'          => $total,
                    'payment_method'  => $def['method'],
                    'transaction_id'  => strtoupper(Str::random(12)),
                    'payment_status'  => 'verified',   // admin has already verified these
                    'collected_by'    => $adminId,
                    'received_by'     => 'Admin',
                    'payment_date'    => $dueDate->copy()->subDays(3)->toDateString(),
                ]);
            }
        }

        // ── 4. Complaints ───────────────────────────────────────────────────
        $complaintDefs = [
            [
                'ticket'      => 'TKT-DEMO-001',
                'subject'     => 'Low water pressure in morning hours',
                'description' => 'The water pressure is very low between 6am and 9am. Barely enough to fill a bucket.',
                'category'    => 'supply',
                'priority'    => 'medium',
                'status'      => 'in_progress',
                'days_ago'    => 12,
            ],
            [
                'ticket'      => 'TKT-DEMO-002',
                'subject'     => 'Meter reading dispute',
                'description' => 'The last reading seems higher than actual usage. Requesting re-reading.',
                'category'    => 'billing',
                'priority'    => 'low',
                'status'      => 'resolved',
                'days_ago'    => 45,
            ],
            [
                'ticket'      => 'TKT-DEMO-003',
                'subject'     => 'Water discolouration reported',
                'description' => 'Water appears slightly yellowish for the past 3 days. Please investigate.',
                'category'    => 'quality',
                'priority'    => 'high',
                'status'      => 'pending',
                'days_ago'    => 3,
            ],
        ];

        foreach ($complaintDefs as $cd) {
            Complaint::create([
                'ticket_number'    => $cd['ticket'],
                'consumer_id'      => $consumer->id,
                'subject'          => $cd['subject'],
                'description'      => $cd['description'],
                'category'         => $cd['category'],
                'priority'         => $cd['priority'],
                'status'           => $cd['status'],
                'created_by'       => $consumer->id,
                'assigned_to'      => in_array($cd['status'], ['in_progress', 'resolved']) ? $readerId : null,
                'assigned_at'      => in_array($cd['status'], ['in_progress', 'resolved']) ? now()->subDays($cd['days_ago'] - 2) : null,
                'resolved_at'      => $cd['status'] === 'resolved' ? now()->subDays($cd['days_ago'] - 5) : null,
                'resolution_notes' => $cd['status'] === 'resolved' ? 'Issue investigated and resolved.' : null,
                'created_at'       => now()->subDays($cd['days_ago']),
                'updated_at'       => now()->subDays($cd['days_ago'] - 1),
            ]);
        }

        // ── 5. Notifications ────────────────────────────────────────────────
        $notifDefs = [
            [
                'type'     => 'bill_generated',
                'subject'  => 'New bill generated',
                'message'  => 'Your water bill for ' . now()->subMonths(1)->format('F Y') . ' has been generated. Amount due: Rs. 1,200.',
                'days_ago' => 5,
                'is_read'  => false,
            ],
            [
                'type'     => 'payment_verified',
                'subject'  => 'Payment verified',
                'message'  => 'Your payment of Rs. 1,100 for ' . now()->subMonths(2)->format('F Y') . ' has been verified by admin.',
                'days_ago' => 32,
                'is_read'  => true,
            ],
            [
                'type'     => 'complaint_status',
                'subject'  => 'Complaint update',
                'message'  => 'Your complaint TKT-DEMO-001 (Low water pressure) is now being investigated by our team.',
                'days_ago' => 10,
                'is_read'  => false,
            ],
            [
                'type'     => 'system',
                'subject'  => 'Scheduled maintenance',
                'message'  => 'Water supply will be interrupted on ' . now()->addDays(3)->format('d M Y') . ' from 10am to 2pm for pipeline maintenance.',
                'days_ago' => 1,
                'is_read'  => false,
            ],
        ];

        if ($consumerUser) {
            foreach ($notifDefs as $nd) {
                Notification::create([
                    'user_id'     => $consumerUser->id,
                    'consumer_id' => $consumer->id,
                    'type'        => $nd['type'],
                    'channel'     => 'in_app',
                    'subject'     => $nd['subject'],
                    'message'     => $nd['message'],
                    'is_read'     => $nd['is_read'],
                    'sent_at'     => now()->subDays($nd['days_ago']),
                    'created_at'  => now()->subDays($nd['days_ago']),
                    'updated_at'  => now()->subDays($nd['days_ago']),
                ]);
            }
        }

        $this->command->info('✓ Consumer demo data reseeded for consumer@swms.com');
        $this->command->info('  • 1 meter (MTR-DEMO-001)');
        $this->command->info('  • 6 meter readings');
        $this->command->info('  • 5 bills — 4 paid (admin-verified) + 1 current unpaid');
        $this->command->info('  • 4 payments (all verified by admin)');
        $this->command->info('  • 3 complaints');
        $this->command->info('  • 4 notifications');
    }
}
