<?php

namespace App\Modules\MeterReading\Models;

use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Meter extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'meter_number', 'consumer_id', 'meter_type', 'initial_reading',
        'current_reading', 'installation_date', 'last_reading_date',
        'status', 'location_description',
    ];

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function readings(): HasMany
    {
        return $this->hasMany(MeterReading::class);
    }

    public function bills(): HasMany
    {
        return $this->hasMany(Bill::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }
}
