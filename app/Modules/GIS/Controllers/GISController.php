<?php

namespace App\Modules\GIS\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\GIS\Models\GISLocation;
use App\Modules\Inventory\Models\Asset;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;

class GISController extends Controller
{
    use ResolvesOrganization;
    public function getMapData(Request $request)
    {
        $type = $request->get('type', 'all');

        $data = [];

        if ($type === 'all' || $type === 'consumers') {
            $consumerQuery = Consumer::select('id', 'consumer_code', 'name', 'latitude', 'longitude', 'connection_type', 'address', 'ward_number')
                ->whereNotNull('latitude')
                ->whereNotNull('longitude');
            $this->scopeOrg($consumerQuery, $request);
            $data['consumers'] = $consumerQuery->get();
        }

        if ($type === 'all' || $type === 'assets') {
            $assetQuery = Asset::select('id', 'asset_code', 'name', 'type', 'latitude', 'longitude', 'coordinates', 'status');
            $this->scopeOrg($assetQuery, $request);
            $data['assets'] = $assetQuery->get();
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
