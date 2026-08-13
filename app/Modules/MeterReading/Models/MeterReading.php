<?php

namespace App\Modules\MeterReading\Models;

use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MeterReading extends Model
{
    use TenantScope;

    protected $fillable = [
        'meter_id', 'consumer_id', 'reader_id', 'previous_reading',
        'current_reading', 'consumption', 'reading_date', 'reading_type',
        'meter_image', 'latitude', 'longitude', 'is_synced', 'synced_at',
        'source', 'notes',
        'organization_id',
    ];

    protected function casts(): array
    {
        return [
            'reading_date' => 'date',
            'is_synced' => 'boolean',
            'synced_at' => 'datetime',
        ];
    }

    public function meter(): BelongsTo
    {
        return $this->belongsTo(Meter::class);
    }

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function reader(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'reader_id');
    }

    public function bill()
    {
        return $this->hasOne(Bill::class);
    }

    public function scopeUnsynced($query)
    {
        return $query->where('is_synced', false);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeByDateRange($query, $start, $end)
    {
        return $query->whereBetween('reading_date', [$start, $end]);
    }
}
