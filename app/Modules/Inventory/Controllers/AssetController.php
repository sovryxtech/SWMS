<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Models\Asset;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AssetController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = Asset::withCount('maintenanceRecords');

        $this->scopeOrg($query, $request);

        if ($request->filled('type')) {
            $query->byType($request->type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $assets = $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($assets);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:200',
            'type' => 'required|string|max:100',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'coordinates' => 'nullable|array',
            'installation_date' => 'nullable|date',
            'manufacturer' => 'nullable|string|max:200',
            'model' => 'nullable|string|max:200',
        ]);

        $validated['asset_code'] = 'AST-' . strtoupper(Str::random(8));
        $validated['organization_id'] = $this->orgId($request);
        $asset = Asset::create($validated);

        return $this->success($asset, 'Asset created successfully', 201);
    }

    public function show(Asset $asset)
    {
        $asset->load('maintenanceRecords');

        return $this->success($asset);
    }

    public function update(Request $request, Asset $asset)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:200',
            'type' => 'sometimes|string|max:100',
            'status' => 'sometimes|string|max:50',
            'location' => 'nullable|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'last_maintenance_date' => 'nullable|date',
        ]);

        $asset->update($validated);

        return $this->success($asset, 'Asset updated successfully');
    }

    public function destroy(Asset $asset)
    {
        $asset->delete();

        return $this->success(null, 'Asset deleted successfully');
    }
}
