<?php

namespace App\Modules\Settings\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class Setting extends Model
{
    protected $table = 'settings';

    protected $fillable = [
        'organization_id',
        'key',
        'group',
        'value',
        'description',
    ];

    protected $casts = [
        'value' => 'array',
    ];

    /**
     * Scope to a specific organization's settings.
     */
    public function scopeForOrg(Builder $query, ?int $orgId): Builder
    {
        return $query->where('organization_id', $orgId);
    }

    /**
     * Scope to global settings (no organization).
     */
    public function scopeGlobal(Builder $query): Builder
    {
        return $query->whereNull('organization_id');
    }
}
