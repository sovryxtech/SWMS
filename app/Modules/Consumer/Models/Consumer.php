<?php

namespace App\Modules\Consumer\Models;

use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\Ward;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Consumer extends Model
{
    use SoftDeletes, TenantScope;

    protected $fillable = [
        'consumer_code', 'name', 'name_ne', 'citizenship_number', 'phone', 'email',
        'father_name', 'father_name_ne',
        'address', 'address_ne', 'ward_number', 'municipality', 'municipality_ne', 'district', 'province',
        'connection_type', 'connection_status', 'connection_date',
        'latitude', 'longitude', 'profile_photo_path', 'created_by',
        'province_id', 'district_id', 'palika_id', 'ward_no', 'ward_id', 'ward_name', 'area_name',
        'organization_id',
    ];

    protected $hidden = ['email'];

    protected $appends = ['profile_photo'];

    public function getProfilePhotoAttribute(): ?string
    {
        return $this->profile_photo_path
            ? asset('storage/' . $this->profile_photo_path)
            : null;
    }

    protected static function booted(): void
    {
        static::creating(function (Consumer $consumer) {
            if (empty($consumer->consumer_code)) {
                $consumer->consumer_code = 'CNS-' . strtoupper(Str::random(8));
            }
        });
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

    public function ward(): BelongsTo
    {
        return $this->belongsTo(Ward::class);
    }

    public function meters(): HasMany
    {
        return $this->hasMany(Meter::class);
    }

    public function meterReadings(): HasMany
    {
        return $this->hasMany(MeterReading::class);
    }

    public function bills(): HasMany
    {
        return $this->hasMany(Bill::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function complaints(): HasMany
    {
        return $this->hasMany(Complaint::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(ConsumerDocument::class);
    }

    public function scopeActive($query)
    {
        return $query->where('connection_status', 'active');
    }

    public function scopeByWard($query, $ward)
    {
        return $query->where('ward_number', $ward);
    }

    public function scopeByConnectionType($query, $type)
    {
        return $query->where('connection_type', $type);
    }

    public function scopeSearch($query, $term)
    {
        return $query->where(function ($q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
              ->orWhere('name_ne', 'like', "%{$term}%")
              ->orWhere('consumer_code', 'like', "%{$term}%")
              ->orWhere('phone', 'like', "%{$term}%");
        });
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeWithBillsSummary($query)
    {
        return $query->withSum(['bills as total_billed' => function ($q) {
            $q->where('status', '!=', 'cancelled');
        }], 'total_amount')
        ->withSum(['bills as total_paid' => function ($q) {
            $q->where('status', 'paid');
        }], 'total_amount');
    }
}
