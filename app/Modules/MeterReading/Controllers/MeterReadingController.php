<?php

namespace App\Modules\MeterReading\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;

class MeterReadingController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = MeterReading::with(['consumer', 'meter', 'reader', 'bill']);

        $this->scopeOrg($query, $request);

        if ($request->filled('consumer_id')) {
            $query->where('consumer_id', $request->consumer_id);
        }

        if ($request->filled('meter_id')) {
            $query->where('meter_id', $request->meter_id);
        }

        if ($request->filled('reader_id')) {
            $query->where('reader_id', $request->reader_id);
        }

        if ($request->filled('date_from')) {
            $query->where('reading_date', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->where('reading_date', '<=', $request->date_to);
        }

        if ($request->has('is_synced') && $request->is_synced !== '') {
            $query->where('is_synced', filter_var($request->is_synced, FILTER_VALIDATE_BOOLEAN));
        }

        $readings = $query->orderBy('reading_date', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($readings);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'consumer_id' => 'required|exists:consumers,id',
            'meter_id' => 'required|exists:meters,id',
            'previous_reading' => 'nullable|numeric|min:0',
            'current_reading' => 'required|numeric|min:0',
            'reading_date' => 'required|date',
            'meter_image' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'notes' => 'nullable|string',
        ]);

        $meter = Meter::findOrFail($validated['meter_id']);
        $previousReading = $validated['previous_reading'] ?? $meter->current_reading;

        $reading = MeterReading::create([
            'meter_id' => $validated['meter_id'],
            'consumer_id' => $validated['consumer_id'],
            'reader_id' => $request->user()->id,
            'organization_id' => $this->orgId($request),
            'previous_reading' => $previousReading,
            'current_reading' => $validated['current_reading'],
            'consumption' => max(0, $validated['current_reading'] - $previousReading),
            'reading_date' => $validated['reading_date'],
            'meter_image' => $validated['meter_image'] ?? null,
            'latitude' => $validated['latitude'] ?? null,
            'longitude' => $validated['longitude'] ?? null,
            'source' => $request->header('X-Source', 'web'),
            'notes' => $validated['notes'] ?? null,
        ]);

        $meter->update([
            'current_reading' => $validated['current_reading'],
            'last_reading_date' => $validated['reading_date'],
        ]);

        return $this->success($reading, 'Meter reading recorded successfully', 201);
    }

    public function sync(Request $request)
    {
        $readings = $request->validate([
            'readings' => 'required|array',
            'readings.*.consumer_id' => 'required|exists:consumers,id',
            'readings.*.meter_id' => 'required|exists:meters,id',
            'readings.*.current_reading' => 'required|numeric',
            'readings.*.reading_date' => 'required|date',
            'readings.*.latitude' => 'nullable|numeric',
            'readings.*.longitude' => 'nullable|numeric',
        ]);

        $synced = [];
        foreach ($readings['readings'] as $readingData) {
            $meter = Meter::find($readingData['meter_id']);
            $previousReading = $meter?->current_reading ?? 0;

            $reading = MeterReading::create([
                'meter_id' => $readingData['meter_id'],
                'consumer_id' => $readingData['consumer_id'],
                'reader_id' => $request->user()->id,
                'organization_id' => $this->orgId($request),
                'previous_reading' => $previousReading,
                'current_reading' => $readingData['current_reading'],
                'consumption' => max(0, $readingData['current_reading'] - $previousReading),
                'reading_date' => $readingData['reading_date'],
                'latitude' => $readingData['latitude'] ?? null,
                'longitude' => $readingData['longitude'] ?? null,
                'is_synced' => true,
                'synced_at' => now(),
                'source' => 'pos',
            ]);

            $synced[] = $reading;
        }

        return $this->success($synced, count($synced) . ' readings synced successfully');
    }
}
