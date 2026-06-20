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
                'consumption' => (float) $bill->consumption,
                'total_amount' => (float) $bill->total_amount,
                'due_amount' => (float) $bill->due_amount,
                'status' => $bill->status,
            ] : null,
        ];
    }
}
