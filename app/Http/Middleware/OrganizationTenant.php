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
            return $next($request);
        }

        // Citizens — derive organization from their consumer profile
        if ($user->role === 'citizen') {
            $consumer = \App\Modules\Consumer\Models\Consumer::where('email', $user->email)
                ->orWhere('phone', $user->phone)
                ->first();

            if ($consumer && $consumer->organization_id) {
                $request->merge(['_organization_id' => (int) $consumer->organization_id]);
                return $next($request);
            }

            // Citizen with no consumer record: fall back to first organization
            // so they can still access the portal (consumer lookup will return null gracefully)
            $firstOrgId = \App\Modules\Platform\Models\Organization::value('id');
            $request->merge(['_organization_id' => $firstOrgId ? (int) $firstOrgId : null]);
            return $next($request);
        }

        // All other roles (admin, meter_reader, etc.) — require organization_id on the user
        if (!$user->organization_id) {
            return response()->json([
                'message' => 'No organization assigned. Contact your administrator.',
            ], 403);
        }

        $request->merge(['_organization_id' => (int) $user->organization_id]);
        return $next($request);
    }
}
