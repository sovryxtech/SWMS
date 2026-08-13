<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait TenantScope
{
    /**
     * Apply organization scope to a query.
     * Uses the organization_id from the currently authenticated user.
     */
    public function scopeForOrg(Builder $query, ?int $orgId = null): Builder
    {
        $orgId ??= $this->resolveOrgId();

        if ($orgId === null) {
            return $query; // super_admin — no scope
        }

        return $query->where("{$this->getTable()}.organization_id", $orgId);
    }

    /**
     * Resolve the organization ID from the authenticated user.
     */
    protected function resolveOrgId(): ?int
    {
        $user = auth()->user();

        if (!$user) {
            return null;
        }

        // super_admin sees everything
        if ($user->role === 'super_admin') {
            return null;
        }

        return $user->organization_id;
    }
}
