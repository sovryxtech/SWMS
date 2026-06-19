<?php

namespace App\Modules\Location\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\Ward;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function provinces()
    {
        return $this->success(Province::orderBy('name')->get(['id', 'name', 'code']));
    }

    public function districts(Request $request)
    {
        $query = District::orderBy('name');
        if ($request->filled('province_id')) {
            $query->where('province_id', $request->province_id);
        }
        return $this->success($query->get(['id', 'province_id', 'name', 'code']));
    }

    public function palikas(Request $request)
    {
        $query = Palika::orderBy('name');
        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }
        return $this->success($query->get(['id', 'district_id', 'name', 'type', 'code']));
    }

    public function wards(Request $request)
    {
        $query = Ward::orderBy('ward_number');
        if ($request->filled('palika_id')) {
            $query->where('palika_id', $request->palika_id);
        }
        return $this->success($query->get(['id', 'palika_id', 'ward_number', 'name']));
    }

    public function all()
    {
        $provinces = Province::with(['districts' => function ($q) {
            $q->with(['palikas' => function ($q) {
                $q->with('wards');
            }]);
        }])->orderBy('name')->get();

        return $this->success($provinces);
    }
}
