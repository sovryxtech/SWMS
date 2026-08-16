<?php

namespace App\Modules\Billing\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'bill_number' => $this->bill_number,
            'meter_reading_id' => $this->meter_reading_id,
            'consumer' => $this->whenLoaded('consumer', fn() => [
                'id' => $this->consumer->id,
                'name' => $this->consumer->name,
                'consumer_code' => $this->consumer->consumer_code,
                'phone' => $this->consumer->phone,
            ]),
            'billing_period_start' => $this->billing_period_start,
            'billing_period_end' => $this->billing_period_end,
            'due_date' => $this->due_date,
            'previous_reading' => $this->previous_reading,
            'current_reading' => $this->current_reading,
            'consumption' => $this->consumption,
            'usage_charge' => $this->usage_charge,
            'service_charge' => $this->service_charge,
            'tax_name' => $this->tax_name,
            'tax_amount' => (float) $this->tax_amount,
            'penalty' => $this->penalty,
            'total_amount' => $this->total_amount,
            'paid_amount' => $this->paid_amount,
            'due_amount' => $this->due_amount,
            'status' => $this->status,
            'payment_method' => $this->payment_method,
            'transaction_id' => $this->transaction_id,
            'paid_at' => $this->paid_at,
            'payments' => $this->whenLoaded('payments'),
            'qr_payment_url' => $this->when(
                $this->qr_token && $this->isQrTokenValid(),
                fn() => $this->getQrPaymentUrl()
            ),
            'qr_expires_at' => $this->when($this->qr_token, fn() => $this->qr_expires_at),
            'created_at' => $this->created_at,
        ];
    }
}
