<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Tariff;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BillSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first()
            ?? User::where('role', 'admin')->first();
        if (!$admin) {
            return;
        }

        $domesticTariff   = Tariff::where('connection_type', 'domestic')->where('is_active', true)->first();
        $commercialTariff = Tariff::where('connection_type', 'commercial')->where('is_active', true)->first();
        $industrialTariff = Tariff::where('connection_type', 'industrial')->where('is_active', true)->first();
        $governmentTariff = Tariff::where('connection_type', 'government')->where('is_active', true)->first();

        $consumers = Consumer::all();
        if ($consumers->isEmpty()) {
            return;
        }

        $batch = [];
        $billCounter = 1;

        foreach ($consumers as $consumer) {
            $readings = MeterReading::where('consumer_id', $consumer->id)
                ->orderBy('reading_date')
                ->get();

            if ($readings->isEmpty()) {
                continue;
            }

            $tariff = match ($consumer->connection_type) {
                'commercial' => $commercialTariff,
                'industrial' => $industrialTariff,
                'government' => $governmentTariff,
                default      => $domesticTariff,
            };

            $meter = $consumer->meters()->first();

            foreach ($readings as $reading) {
                $periodStart = \Carbon\Carbon::parse($reading->reading_date)->startOfMonth()->toDateString();
                $periodEnd   = \Carbon\Carbon::parse($reading->reading_date)->endOfMonth()->toDateString();
                $dueDate     = \Carbon\Carbon::parse($reading->reading_date)->addDays(15)->toDateString();

                $consumption = (float) $reading->consumption;
                $ratePerUnit = $tariff ? (float) $tariff->rate_per_unit : 15;
                $svcCharge   = $tariff ? (float) $tariff->service_charge : 50;
                $minCharge   = $tariff ? (float) $tariff->min_charge : 100;

                $usageCharge = max($minCharge, $consumption * $ratePerUnit);
                $taxRate     = 0.13;
                $taxAmount   = round($usageCharge * $taxRate, 2);
                $totalAmount = round($usageCharge + $svcCharge + $taxAmount, 2);

                $isPaid  = (bool) rand(0, 1);
                $paidAmt = $isPaid ? $totalAmount : 0;
                $status  = $isPaid ? 'paid' : 'unpaid';

                // Generate QR token for all bills; expire in 90 days from billing date
                $qrToken     = bin2hex(random_bytes(32));
                $qrExpiresAt = \Carbon\Carbon::parse($reading->reading_date)->addDays(90)->toDateTimeString();

                $batch[] = [
                    'bill_number'          => 'BILL-' . str_pad($billCounter, 6, '0', STR_PAD_LEFT),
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
                    'paid_at'              => $isPaid ? $dueDate : null,
                    'payment_method'       => $isPaid
                        ? (['cash', 'online', 'esewa', 'khalti'])[array_rand(['cash', 'online', 'esewa', 'khalti'])]
                        : null,
                    'transaction_id'       => $isPaid ? 'TXN-' . strtoupper(Str::random(10)) : null,
                    'generated_by'         => $admin->id,
                    'paid_by'              => $isPaid ? $admin->id : null,
                    'notes'                => null,
                    // QR payment fields
                    'qr_token'             => $qrToken,
                    'qr_expires_at'        => $qrExpiresAt,
                    'created_at'           => $reading->created_at,
                    'updated_at'           => $reading->created_at,
                ];
                $billCounter++;
            }
        }

        foreach (array_chunk($batch, 100) as $chunk) {
            DB::table('bills')->insert($chunk);
        }
    }
}
