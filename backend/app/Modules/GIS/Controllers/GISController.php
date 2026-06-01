<?php

namespace App\Modules\GIS\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\GIS\Models\GISLocation;
use App\Modules\Inventory\Models\Asset;
use Illuminate\Http\Request;

class GISController extends Controller
{
    public function getMapData(Request $request)
    {
        $type = $request->get('type', 'all');

        $data = [];

        if ($type === 'all' || $type === 'consumers') {
            $data['consumers'] = Consumer::select('id', 'consumer_code', 'name', 'latitude', 'longitude', 'connection_type', 'address', 'ward_number')
                ->whereNotNull('latitude')
                ->whereNotNull('longitude')
                ->get();
        }

        if ($type === 'all' || $type === 'assets') {
            $data['assets'] = Asset::select('id', 'asset_code', 'name', 'type', 'latitude', 'longitude', 'status')
                ->whereNotNull('latitude')
                ->whereNotNull('longitude')
                ->get();
        }

        return $this->success($data);
    }

    public function updateConsumerLocation(Request $request, Consumer $consumer)
    {
        $validated = $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $consumer->update($validated);

        return $this->success($consumer, 'Location updated');
    }
}
