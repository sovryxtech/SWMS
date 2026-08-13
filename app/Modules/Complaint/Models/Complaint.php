<?php

namespace App\Modules\Complaint\Models;

use App\Modules\Consumer\Models\Consumer;
use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Complaint extends Model
{
    use SoftDeletes, TenantScope;

    protected $fillable = [
        'ticket_number', 'consumer_id', 'subject', 'description',
        'category', 'priority', 'status', 'assigned_to', 'assigned_at',
        'resolved_at', 'resolution_notes', 'created_by',
        'province_id', 'district_id', 'palika_id', 'ward_no', 'ward_id', 'ward_name',
        'organization_id',
    ];

    protected function casts(): array
    {
        return [
            'assigned_at' => 'datetime',
            'resolved_at' => 'datetime',
        ];
    }

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'assigned_to');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'created_by');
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

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByPriority($query, $priority)
    {
        return $query->where('priority', $priority);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeAssignedTo($query, $userId)
    {
        return $query->where('assigned_to', $userId);
    }
}
