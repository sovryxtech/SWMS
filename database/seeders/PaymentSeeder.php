<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        $reader = User::where('role', 'meter_reader')->first()
            ?? User::where('role', 'billing_staff')->first();
        if (!$reader) {
            return;
        }

        $paidBills = Bill::where('status', 'paid')->get();
        if ($paidBills->isEmpty()) {
            return;
        }

        $methods = ['cash', 'cash', 'online', 'esewa', 'khalti'];
        $batch   = [];
        $counter = 1;

        foreach ($paidBills as $bill) {
            $batch[] = [
                'receipt_number'  => 'RCP-' . str_pad($counter, 6, '0', STR_PAD_LEFT),
                'bill_id'         => $bill->id,
                'consumer_id'     => $bill->consumer_id,
                'amount'          => $bill->total_amount,
                'payment_method'  => $bill->payment_method ?? $methods[array_rand($methods)],
                'transaction_id'  => $bill->transaction_id ?? 'TXN-' . strtoupper(Str::random(10)),
                'payment_status'  => 'completed',
                'collected_by'    => $reader->id,
                'received_by'     => $reader->name,
                'payment_date'    => $bill->paid_at ?? now()->toDateString(),
                'notes'           => null,
                'created_at'      => $bill->paid_at ?? now()->toDateTimeString(),
                'updated_at'      => $bill->paid_at ?? now()->toDateTimeString(),
            ];
            $counter++;
        }

        foreach (array_chunk($batch, 100) as $chunk) {
            DB::table('payments')->insert($chunk);
        }
    }
}
