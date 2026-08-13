<?php

namespace App\Modules\MeterReading\Models;

use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Meter extends Model
{
    use SoftDeletes, TenantScope;

    protected $fillable = [
        'meter_number', 'consumer_id', 'meter_type', 'initial_reading',
        'current_reading', 'installation_date', 'last_reading_date',
        'status', 'location_description',
        'province_id', 'district_id', 'palika_id', 'ward_no', 'ward_id', 'ward_name',
        'organization_id',
    ];

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function palika(): BelongsTo
    {
        return $this->belongsTo(Palika::class);
    }

    public function readings(): HasMany
    {
        return $this->hasMany(MeterReading::class);
    }

    public function bills(): HasMany
    {
        return $this->hasMany(Bill::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }
}
