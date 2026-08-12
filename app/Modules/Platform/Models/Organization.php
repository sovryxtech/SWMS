<?php

namespace App\Modules\Platform\Models;

use App\Modules\Consumer\Models\Consumer;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    protected $table = 'organizations';

    protected $fillable = [
        'name', 'code', 'slug', 'email', 'phone', 'address',
        'municipality', 'district', 'province', 'status',
        'theme_color', 'logo',
    ];

    protected $appends = [
        'total_consumers', 'total_users',
        'subscription_status', 'subscription_plan', 'subscription_ends_on',
    ];

    protected $hidden = ['latestSubscription'];

    public function getLogoAttribute(): ?string
    {
        return $this->attributes['logo_path'] ?? null;
    }

    public function getIsActiveAttribute(): bool
    {
        return ($this->attributes['is_active'] ?? null) !== false
            && $this->attributes['status'] !== 'inactive';
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    public function latestSubscription()
    {
        return $this->hasOne(Subscription::class)->latestOfMany();
    }

    public function getTotalConsumersAttribute(): int
    {
        if (!$this->isCurrentOrganization()) {
            return 0;
        }

        return Consumer::count();
    }

    public function getTotalUsersAttribute(): int
    {
        if (!$this->isCurrentOrganization()) {
            return 0;
        }

        return User::count();
    }

    public function getSubscriptionStatusAttribute(): ?string
    {
        return $this->latestSubscription?->status;
    }

    public function getSubscriptionPlanAttribute(): ?string
    {
        return $this->latestSubscription?->plan?->name;
    }

    public function getSubscriptionEndsOnAttribute(): ?string
    {
        return $this->latestSubscription?->ends_on;
    }

    private function isCurrentOrganization(): bool
    {
        $currentId = (int) \App\Modules\Settings\Models\Setting::query()
            ->where('key', 'platform.current_organization_id')
            ->value('value');

        return $currentId === 0 || $currentId === $this->id;
    }
}
