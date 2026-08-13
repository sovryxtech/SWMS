<?php

namespace App\Modules\MeterReading\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\MeterReading\Models\Meter;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;

class MetersController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = Meter::with('consumer');

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function ($q) use ($term) {
                $q->where('meter_number', 'like', "%{$term}%")
                  ->orWhereHas('consumer', fn($cq) => $cq->where('name', 'like', "%{$term}%")
                      ->orWhere('consumer_code', 'like', "%{$term}%"));
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('meter_type')) {
            $query->where('meter_type', $request->meter_type);
        }

        if ($request->filled('year')) {
            $query->whereYear('installation_date', $request->year);
        }

        if ($request->filled('area')) {
            $ward = str_replace('Ward No. ', '', $request->area);
            $query->whereHas('consumer', fn($q) => $q->where('ward_number', $ward));
        }

        if ($request->filled('province_id')) {
            $query->where('province_id', $request->province_id);
        }

        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }

        if ($request->filled('palika_id')) {
            $query->where('palika_id', $request->palika_id);
        }

        if ($request->filled('ward_no')) {
            $query->where('ward_no', $request->ward_no);
        }

        $meters = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($meters);
    }

    public function show(Meter $meter)
    {
        $meter->load('consumer');
        return $this->success($meter);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'meter_number' => 'required|string|max:100|unique:meters,meter_number',
            'consumer_id' => 'required|exists:consumers,id',
            'meter_type' => 'required|string|max:50',
            'initial_reading' => 'required|numeric|min:0',
            'current_reading' => 'nullable|numeric|min:0',
            'installation_date' => 'nullable|date',
            'status' => 'sometimes|string|in:active,inactive,under_maintenance',
            'location_description' => 'nullable|string|max:255',
            'province_id' => 'nullable|integer|min:1',
            'district_id' => 'nullable|integer|min:1',
            'palika_id' => 'nullable|integer|min:1',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|integer|min:1',
        ]);

        if (!isset($validated['current_reading'])) {
            $validated['current_reading'] = $validated['initial_reading'];
        }

        $validated['organization_id'] = $this->orgId($request);

        $meter = Meter::create($validated);

        return $this->success($meter, 'Meter created successfully', 201);
    }

    public function update(Request $request, Meter $meter)
    {
        $validated = $request->validate([
            'meter_number' => 'sometimes|string|max:100|unique:meters,meter_number,' . $meter->id,
            'consumer_id' => 'sometimes|exists:consumers,id',
            'meter_type' => 'sometimes|string|max:50',
            'initial_reading' => 'sometimes|numeric|min:0',
            'current_reading' => 'sometimes|numeric|min:0',
            'installation_date' => 'nullable|date',
            'status' => 'sometimes|string|in:active,inactive,under_maintenance',
            'location_description' => 'nullable|string|max:255',
            'province_id' => 'nullable|integer|min:1',
            'district_id' => 'nullable|integer|min:1',
            'palika_id' => 'nullable|integer|min:1',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|integer|min:1',
        ]);

        $meter->update($validated);

        return $this->success($meter, 'Meter updated successfully');
    }

    public function destroy(Meter $meter)
    {
        $meter->delete();
        return $this->success(null, 'Meter deleted successfully');
    }

    public function stats()
    {
        $request = request();
        $baseQuery = Meter::query();
        $this->scopeOrg($baseQuery, $request);

        $total = (clone $baseQuery)->count();
        $active = (clone $baseQuery)->where('status', 'active')->count();
        $inactive = (clone $baseQuery)->where('status', 'inactive')->count();
        $maintenance = (clone $baseQuery)->where('status', 'under_maintenance')->count();

        return $this->success([
            'total' => $total,
            'active' => $active,
            'inactive' => $inactive,
            'under_maintenance' => $maintenance,
        ]);
    }
}
