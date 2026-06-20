<?php

namespace App\Modules\Inventory\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryTransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'transaction_number' => $this->transaction_number,
            'type' => $this->type,
            'quantity' => $this->quantity,
            'unit_cost' => (float) $this->unit_cost,
            'total_cost' => (float) $this->total_cost,
            'reference_number' => $this->reference_number,
            'supplier' => $this->supplier,
            'department' => $this->department,
            'requested_by' => $this->requested_by,
            'work_order_number' => $this->work_order_number,
            'purpose' => $this->purpose,
            'location' => $this->location,
            'remarks' => $this->remarks,
            'item' => $this->whenLoaded('inventoryItem', fn() => [
                'id' => $this->inventoryItem->id,
                'item_code' => $this->inventoryItem->item_code,
                'name' => $this->inventoryItem->name,
                'category' => $this->inventoryItem->category,
                'unit' => $this->inventoryItem->unit,
            ]),
            'performed_by_name' => $this->whenLoaded('performedBy', fn() => $this->performedBy->name),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
