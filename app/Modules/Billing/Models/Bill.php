<?php

namespace App\Modules\Billing\Models;

use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Bill extends Model
{
    use SoftDeletes, TenantScope;

    protected $fillable = [
        'bill_number', 'consumer_id', 'meter_id', 'meter_reading_id',
        'tariff_id', 'billing_period_start', 'billing_period_end',
        'due_date', 'previous_reading', 'current_reading', 'consumption',
        'usage_charge', 'service_charge', 'tax_name', 'tax_amount', 'penalty', 'total_amount',
        'paid_amount', 'due_amount', 'status', 'paid_at', 'payment_method',
        'transaction_id', 'generated_by', 'paid_by', 'notes',
        'organization_id', 'qr_token', 'qr_expires_at',
    ];

    protected function casts(): array
    {
        return [
            'billing_period_start' => 'date',
            'billing_period_end' => 'date',
            'due_date' => 'date',
            'paid_at' => 'date',
            'qr_expires_at' => 'datetime',
        ];
    }

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function meter(): BelongsTo
    {
        return $this->belongsTo(Meter::class);
    }

    public function meterReading(): BelongsTo
    {
        return $this->belongsTo(MeterReading::class);
    }

    public function tariff(): BelongsTo
    {
        return $this->belongsTo(Tariff::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function generatedBy(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'generated_by');
    }

    public function scopeUnpaid($query)
    {
        return $query->whereIn('status', ['unpaid', 'overdue', 'partial']);
    }

    public function scopeOverdue($query)
    {
        return $query->where('status', 'overdue')->orWhere(function ($q) {
            $q->where('status', 'unpaid')->where('due_date', '<', now());
        });
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeByDateRange($query, $start, $end)
    {
        return $query->whereBetween('billing_period_start', [$start, $end]);
    }

    /**
     * Generate a unique QR token for this bill
     */
    public function generateQrToken(): string
    {
        $token = bin2hex(random_bytes(32)); // 64 character hex string
        $this->update([
            'qr_token' => $token,
            'qr_expires_at' => now()->addDays(90), // QR valid for 90 days
        ]);
        return $token;
    }

    /**
     * Check if QR token is valid
     */
    public function isQrTokenValid(): bool
    {
        if (!$this->qr_token || !$this->qr_expires_at) {
            return false;
        }
        return $this->qr_expires_at->isFuture();
    }

    /**
     * Get the QR payment URL
     */
    public function getQrPaymentUrl(): string
    {
        if (!$this->qr_token) {
            $this->generateQrToken();
        }
        // Return frontend consumer portal URL instead of API endpoint
        return url('/consumer/pay/' . $this->qr_token);
    }
}
