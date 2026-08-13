<?php

namespace App\Modules\Inventory\Models;

use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Asset extends Model
{
    use SoftDeletes, TenantScope;

    protected $fillable = [
        'asset_code', 'name', 'type', 'status', 'description',
        'location', 'latitude', 'longitude', 'coordinates', 'installation_date',
        'last_maintenance_date', 'manufacturer', 'model',
        'organization_id',
    ];

    protected function casts(): array
    {
        return [
            'installation_date' => 'date',
            'last_maintenance_date' => 'date',
            'coordinates' => 'array',
        ];
    }

    public function maintenanceRecords(): HasMany
    {
        return $this->hasMany(MaintenanceRecord::class);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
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
