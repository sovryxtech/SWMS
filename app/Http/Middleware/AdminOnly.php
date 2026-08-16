<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminOnly
{
    private const ALLOWED_ROLES = ['super_admin', 'admin', 'billing_staff', 'accountant', 'technician', 'meter_reader'];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        if (!in_array($user->role, self::ALLOWED_ROLES, true)) {
            abort(403, 'Unauthorized. Admin access required.');
        }

        return $next($request);
    }
}
