<?php

namespace App\Modules\Inventory\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $unitPrice = (float) ($this->unit_price ?? 0);
        $quantity = (int) ($this->quantity ?? 0);
        $totalCost = $quantity * $unitPrice;

        return [
            'id' => $this->id,
            'item_code' => $this->item_code,
            'name' => $this->name,
            'category' => $this->category,
            'unit' => $this->unit,
            'quantity' => $quantity,
            'min_quantity' => $this->min_quantity,
            'unit_price' => $unitPrice,
            'total_cost' => $totalCost,
            'supplier' => $this->supplier,
            'stock_location' => $this->stock_location,
            'description' => $this->description,
            'province_id' => $this->province_id,
            'district_id' => $this->district_id,
            'palika_id' => $this->palika_id,
            'ward_no' => $this->ward_no,
            'ward_id' => $this->ward_id,
            'ward_name' => $this->ward_name,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'stock_status' => $quantity <= 0 ? 'out_of_stock' : ($quantity <= $this->min_quantity ? 'low_stock' : 'in_stock'),
            'transactions' => $this->whenLoaded('transactions'),
        ];
    }
}
