<?php

namespace App\Modules\Platform\Models;

use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    protected $table = 'subscriptions';

    protected $fillable = [
        'organization_id', 'plan_id', 'status', 'billing_cycle',
        'amount', 'starts_on', 'ends_on',
    ];

    protected $appends = ['organization_name', 'plan_name'];

    protected $hidden = ['organization', 'plan'];

    protected $casts = [
        'amount' => 'float',
        'starts_on' => 'date',
        'ends_on' => 'date',
    ];

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function plan()
    {
        return $this->belongsTo(Plan::class);
    }

    public function getOrganizationNameAttribute(): ?string
    {
        return $this->organization?->name;
    }

    public function getPlanNameAttribute(): ?string
    {
        return $this->plan?->name;
    }
}
