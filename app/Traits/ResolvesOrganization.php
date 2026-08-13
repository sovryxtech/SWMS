<?php

namespace App\Traits;

use Illuminate\Http\Request;

/**
 * Provides tenant-scoping helpers for controllers.
 * Controllers that use this trait can call $this->orgId($request)
 * to get the current organization_id.
 */
trait ResolvesOrganization
{
    /**
     * Get the current organization_id from the request.
     * Returns null for super_admin (no scope).
     */
    protected function orgId(Request $request): ?int
    {
        return $request->input('_organization_id');
    }

    /**
     * Apply tenant scope to an Eloquent query.
     * Returns the query unchanged for super_admin.
     */
    protected function scopeOrg($query, Request $request)
    {
        $orgId = $this->orgId($request);

        if ($orgId === null) {
            return $query;
        }

        return $query->where('organization_id', $orgId);
    }

    /**
     * Apply tenant scope to a DB query builder.
     */
    protected function scopeOrgQuery($query, Request $request)
    {
        $orgId = $this->orgId($request);

        if ($orgId === null) {
            return $query;
        }

        return $query->where('organization_id', $orgId);
    }
}
