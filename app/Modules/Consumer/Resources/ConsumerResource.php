<?php

namespace App\Modules\Consumer\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConsumerResource extends JsonResource
{
    private function maskEmail(?string $email): ?string
    {
        if (!$email || !str_contains($email, '@')) {
            return $email;
        }
        [$local, $domain] = explode('@', $email, 2);
        $visible = min(2, strlen($local));
        $masked = substr($local, 0, $visible) . str_repeat('*', max(0, strlen($local) - $visible));
        return $masked . '@' . $domain;
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'consumer_code' => $this->consumer_code,
            'name' => $this->name,
            'name_ne' => $this->name_ne,
            'father_name' => $this->father_name,
            'father_name_ne' => $this->father_name_ne,
            'citizenship_number' => $this->citizenship_number,
            'phone' => $this->phone,
            'email' => $this->email ? $this->maskEmail($this->email) : null,
            'address' => $this->address,
            'address_ne' => $this->address_ne,
            'ward_number' => $this->ward_number,
            'municipality' => $this->municipality,
            'municipality_ne' => $this->municipality_ne,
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
            'province_name' => $this->province?->name ?? ($this->province_id ? 'Province #' . $this->province_id : null),
            'province_name_ne' => $this->province?->name_np ?? null,
            'district_name' => $this->district?->name ?? ($this->district_id ? 'District #' . $this->district_id : null),
            'district_name_ne' => $this->district?->name_np ?? null,
            'palika_name' => $this->palika?->name ?? ($this->palika_id ? 'Palika #' . $this->palika_id : null),
            'palika_name_ne' => $this->palika?->name_np ?? null,
            'meters' => $this->whenLoaded('meters'),
            'bills_count' => $this->whenCounted('bills'),
            'total_billed' => $this->total_billed,
            'total_paid' => $this->total_paid,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
