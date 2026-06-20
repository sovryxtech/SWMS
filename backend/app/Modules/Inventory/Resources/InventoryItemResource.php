<?php

namespace App\Modules\Inventory\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_code' => $this->item_code,
            'name' => $this->name,
            'category' => $this->category,
            'unit' => $this->unit,
            'quantity' => $this->quantity,
            'min_quantity' => $this->min_quantity,
            'unit_price' => (float) $this->unit_price,
            'total_cost' => (float) ($this->quantity * $this->unit_price),
            'supplier' => $this->supplier,
            'stock_location' => $this->stock_location,
            'description' => $this->description,
            'photo' => $this->photo ? asset('storage/' . $this->photo) : null,
            'province_id' => $this->province_id,
            'district_id' => $this->district_id,
            'palika_id' => $this->palika_id,
            'ward_no' => $this->ward_no,
            'ward_id' => $this->ward_id,
            'ward_name' => $this->ward_name,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'stock_status' => $this->quantity <= 0 ? 'out_of_stock' : ($this->quantity <= $this->min_quantity ? 'low_stock' : 'in_stock'),
            'transactions' => $this->whenLoaded('transactions'),
        ];
    }
}
