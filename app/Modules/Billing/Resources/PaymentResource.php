<?php

namespace App\Modules\Billing\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $consumer = $this->whenLoaded('consumer');
        $bill = $this->whenLoaded('bill');

        return [
            'id' => $this->id,
            'receipt_number' => $this->receipt_number,
            'payment_id' => 'PAY-' . str_pad((string) $this->id, 3, '0', STR_PAD_LEFT),
            'bill_id' => $this->bill_id,
            'consumer_id' => $this->consumer_id,
            'amount' => (float) $this->amount,
            'payment_method' => $this->payment_method,
            'transaction_id' => $this->transaction_id ?? '—',
            'payment_status' => $this->payment_status,
            'payment_date' => optional($this->payment_date)->format('Y-m-d'),
            'collected_by' => $this->collected_by,
            'received_by' => $this->received_by ?? 'Admin',
            'notes' => $this->notes,
            'created_at' => optional($this->created_at)->format('Y-m-d H:i:s'),
            'updated_at' => optional($this->updated_at)->format('Y-m-d H:i:s'),

            'consumer' => $consumer ? [
                'id' => $consumer->id,
                'name' => $consumer->name,
                'consumer_code' => $consumer->consumer_code,
                'phone' => $consumer->phone,
                'address' => $consumer->address,
            ] : null,

            'bill' => $bill ? [
                'id' => $bill->id,
                'bill_number' => $bill->bill_number,
                'billing_period_start' => optional($bill->billing_period_start)->format('Y-m-d'),
                'billing_period_end' => optional($bill->billing_period_end)->format('Y-m-d'),
                'due_date' => optional($bill->due_date)->format('Y-m-d'),
                'previous_reading' => (float) $bill->previous_reading,
                'current_reading' => (float) $bill->current_reading,
                'consumption' => (float) $bill->consumption,
                'usage_charge' => (float) $bill->usage_charge,
                'service_charge' => (float) $bill->service_charge,
                'tax_name' => $bill->tax_name,
                'tax_amount' => (float) ($bill->tax_amount ?? 0),
                'penalty' => (float) ($bill->penalty ?? 0),
                'total_amount' => (float) $bill->total_amount,
                'paid_amount' => (float) $bill->paid_amount,
                'due_amount' => (float) $bill->due_amount,
                'status' => $bill->status,
                'meter_number' => $bill->meter?->meter_number ?? null,
            ] : null,
        ];
    }
}
