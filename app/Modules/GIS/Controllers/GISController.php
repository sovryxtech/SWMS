<?php

namespace App\Modules\GIS\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\GIS\Models\GISLocation;
use App\Modules\Inventory\Models\Asset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GISController extends Controller
{
    public function getMapData(Request $request)
    {
        $type = $request->get('type', 'all');

        $data = [];

        if ($type === 'all' || $type === 'consumers') {
            Gate::authorize('viewAny', Consumer::class);

            $consumerQuery = Consumer::select('id', 'consumer_code', 'name', 'latitude', 'longitude', 'connection_type', 'address', 'ward_number')
                ->whereNotNull('latitude')
                ->whereNotNull('longitude');

            $user = $request->user();
            if ($user->role === 'citizen') {
                $consumerQuery->where('email', $user->email);
            } elseif ($user->role === 'meter_reader') {
                $consumerQuery->whereHas('meterReadings', fn ($readingQuery) =>
                    $readingQuery->where('reader_id', $user->id)
                );
            }

            $data['consumers'] = $consumerQuery->get();
        }

        if ($type === 'all' || $type === 'assets') {
            $data['assets'] = Asset::select('id', 'asset_code', 'name', 'type', 'latitude', 'longitude', 'coordinates', 'status')
                ->get();
        }

        return $this->success($data);
    }

    public function updateConsumerLocation(Request $request, Consumer $consumer)
    {
        Gate::authorize('update', $consumer);

        $validated = $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $consumer->update($validated);

        return $this->success($consumer, 'Location updated');
    }
}
