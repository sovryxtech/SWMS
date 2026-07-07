<?php

namespace App\Modules\Location\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Location\Services\LocationHelper;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function provinces()
    {
        return $this->success(app(LocationHelper::class)->getProvinces());
    }

    public function districts(Request $request)
    {
        return $this->success(
            app(LocationHelper::class)->getDistricts(
                $request->filled('province_id') ? (int) $request->province_id : null
            )
        );
    }

    public function palikas(Request $request)
    {
        return $this->success(
            app(LocationHelper::class)->getPalikas(
                $request->filled('district_id') ? (int) $request->district_id : null
            )
        );
    }

    public function wards(Request $request)
    {
        return $this->success(
            app(LocationHelper::class)->getWards(
                $request->filled('palika_id') ? (int) $request->palika_id : null
            )
        );
    }

    public function all()
    {
        return $this->success(app(LocationHelper::class)->getAll());
    }
}
