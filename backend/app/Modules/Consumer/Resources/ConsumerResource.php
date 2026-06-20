<?php

namespace App\Modules\Consumer\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConsumerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'consumer_code' => $this->consumer_code,
            'name' => $this->name,
            'citizenship_number' => $this->citizenship_number,
            'phone' => $this->phone,
            'email' => $this->email,
            'address' => $this->address,
            'ward_number' => $this->ward_number,
            'municipality' => $this->municipality,
            'district' => $this->district,
            'province' => $this->province,
            'connection_type' => $this->connection_type,
            'connection_status' => $this->connection_status,
            'connection_date' => $this->connection_date,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'profile_photo' => $this->profile_photo,
            'province_id' => $this->province_id,
            'district_id' => $this->district_id,
            'palika_id' => $this->palika_id,
            'ward_no' => $this->ward_no,
            'ward_id' => $this->ward_id,
            'ward_name' => $this->whenLoaded('ward', fn() => $this->ward?->name ?? ($this->ward ? 'Ward ' . $this->ward->ward_number : null)),
            'area_name' => $this->area_name,
            'province_name' => $this->whenLoaded('province', fn() => $this->province?->name),
            'district_name' => $this->whenLoaded('district', fn() => $this->district?->name),
            'palika_name' => $this->whenLoaded('palika', fn() => $this->palika?->name),
            'meters' => $this->whenLoaded('meters'),
            'bills_count' => $this->whenCounted('bills'),
            'total_billed' => $this->total_billed,
            'total_paid' => $this->total_paid,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
