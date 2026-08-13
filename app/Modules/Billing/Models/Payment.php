<?php

namespace App\Modules\Billing\Models;

use App\Modules\Consumer\Models\Consumer;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use TenantScope;

    protected $fillable = [
        'receipt_number', 'bill_id', 'consumer_id', 'amount',
        'payment_method', 'transaction_id', 'payment_status',
        'collected_by', 'received_by', 'payment_date', 'notes',
        'organization_id',
    ];

    protected function casts(): array
    {
        return [
            'payment_date' => 'date',
        ];
    }

    public function bill(): BelongsTo
    {
        return $this->belongsTo(Bill::class);
    }

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function collector(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'collected_by');
    }

    public function scopeByDateRange($query, $start, $end)
    {
        return $query->whereBetween('payment_date', [$start, $end]);
    }

    public function scopeByMethod($query, $method)
    {
        return $query->where('payment_method', $method);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('payment_status', $status);
    }
}
