<?php

namespace App\Modules\Settings\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Settings\Models\Setting;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    private function authorizeAdmin(Request $request): void
    {
        $user = $request->user();
        if (!$user || !in_array($user->role, ['super_admin', 'admin'])) {
            abort(403, 'Unauthorized. Only administrators can manage settings.');
        }
    }

    public function index(Request $request)
    {
        $query = Setting::query();

        if ($request->filled('group')) {
            $query->where('group', $request->group);
        }

        return $this->success($query->get());
    }

    public function show(Setting $setting)
    {
        return $this->success($setting);
    }

    public function getByKey($key)
    {
        $setting = Setting::where('key', $key)->first();

        if (!$setting) {
            return $this->error('Setting not found', 404);
        }

        return $this->success($setting);
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'key' => 'required|string|unique:settings,key',
            'group' => 'nullable|string',
            'value' => 'nullable',
            'description' => 'nullable|string',
        ]);

        $setting = Setting::create($validated);

        return $this->success($setting, 'Setting created', 201);
    }

    public function update(Request $request, Setting $setting)
    {
        $this->authorizeAdmin($request);

        $validated = $request->validate([
            'group' => 'nullable|string',
            'value' => 'nullable',
            'description' => 'nullable|string',
        ]);

        $setting->update($validated);

        return $this->success($setting, 'Setting updated');
    }

    public function updateByKey(Request $request, $key)
    {
        $this->authorizeAdmin($request);

        $data = $request->validate([
            'value' => 'required',
            'group' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $setting = Setting::where('key', $key)->first();

        if (!$setting) {
            return $this->error('Setting not found. Create the setting first via POST /api/settings.', 404);
        }

        $setting->value = $data['value'];
        if (isset($data['group'])) $setting->group = $data['group'];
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
