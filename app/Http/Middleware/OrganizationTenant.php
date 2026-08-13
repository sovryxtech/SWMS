<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolves the authenticated user's organization and attaches it to the request.
 * Controllers can call $request->organization_id to get the current tenant.
 */
class OrganizationTenant
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // super_admin — no tenant scope (can access all orgs)
        if ($user->role === 'super_admin') {
            $orgId = $request->input('organization_id') ?? $request->header('X-Organization-Id');
            $request->merge(['_organization_id' => $orgId ? (int) $orgId : null]);
        } else {
            // All other roles — scope to their organization
            if (!$user->organization_id) {
                return response()->json([
                    'message' => 'No organization assigned. Contact your administrator.',
                ], 403);
            }
            $request->merge(['_organization_id' => (int) $user->organization_id]);
        }

        return $next($request);
    }
}
