<?php

namespace App\Modules\Settings\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Settings\Models\Setting;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    // ── Role helpers ─────────────────────────────────────────────────────────

    private function isAdmin(Request $request): bool
    {
        $user = $request->user();
        return $user && in_array($user->role, ['super_admin', 'admin']);
    }

    private function authorizeAdmin(Request $request): void
    {
        if (!$this->isAdmin($request)) {
            abort(403, 'Unauthorized. Only administrators can manage settings.');
        }
    }

    /**
     * Resolve the organization_id for the current request.
     *
     * - super_admin: may pass any ?organization_id= or null for global
     * - admin/staff: always scoped to their own organization_id from their user record
     * - no org on user: null (global)
     */
    private function resolveOrgId(Request $request): ?int
    {
        $user = $request->user();

        if (!$user) return null;

        // super_admin may specify any org or go global
        if ($user->role === 'super_admin') {
            $id = $request->query('organization_id');
            return $id ? (int) $id : null;
        }

        // All other roles are bound to their own org
        return isset($user->organization_id) ? (int) $user->organization_id : null;
    }

    // ── CRUD ─────────────────────────────────────────────────────────────────

    public function index(Request $request)
    {
        $orgId = $this->resolveOrgId($request);
        $query = Setting::forOrg($orgId);

        if ($request->filled('group')) {
            $query->where('group', $request->group);
        }

        return $this->success($query->get());
    }

    public function show(Setting $setting)
    {
        return $this->success($setting);
    }

    public function getByKey(Request $request, $key)
    {
        $orgId   = $this->resolveOrgId($request);
        $setting = Setting::forOrg($orgId)->where('key', $key)->first();

        // Fallback: if no org-specific setting found, try global (null)
        if (!$setting && $orgId !== null) {
            $setting = Setting::global()->where('key', $key)->first();
        }

        if (!$setting) {
            return $this->error('Setting not found', 404);
        }

        return $this->success($setting);
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);
        $orgId = $this->resolveOrgId($request);

        $validated = $request->validate([
            'key'         => 'required|string',
            'group'       => 'nullable|string',
            'value'       => 'nullable',
            'description' => 'nullable|string',
        ]);

        // Ensure uniqueness per (org, key)
        $exists = Setting::forOrg($orgId)->where('key', $validated['key'])->exists();
        if ($exists) {
            return $this->error('A setting with this key already exists for this organization.', 422);
        }

        $setting = Setting::create(array_merge($validated, ['organization_id' => $orgId]));

        return $this->success($setting, 'Setting created', 201);
    }

    public function update(Request $request, Setting $setting)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'group'       => 'nullable|string',
            'value'       => 'nullable',
            'description' => 'nullable|string',
        ]);

        $setting->update($validated);

        return $this->success($setting, 'Setting updated');
    }

    public function updateByKey(Request $request, $key)
    {
        $this->authorizeAdmin($request);
        $orgId = $this->resolveOrgId($request);

        $data = $request->validate([
            'value'       => 'required',
            'group'       => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $setting = Setting::forOrg($orgId)->where('key', $key)->first();

        if (!$setting) {
            // Auto-create the setting if it doesn't exist (upsert behaviour)
            $setting = Setting::create([
                'organization_id' => $orgId,
                'key'             => $key,
                'value'           => $data['value'],
                'group'           => $data['group'] ?? null,
                'description'     => $data['description'] ?? null,
            ]);

            return $this->success($setting, 'Setting created', 201);
        }

        $setting->value = $data['value'];
        if (isset($data['group']))       $setting->group       = $data['group'];
        if (isset($data['description'])) $setting->description = $data['description'];
        $setting->save();

        return $this->success($setting, 'Setting saved');
    }

    public function destroy(Setting $setting)
    {
        $this->authorizeAdmin(request());
        $setting->delete();
        return $this->success(null, 'Setting deleted');
    }
}
