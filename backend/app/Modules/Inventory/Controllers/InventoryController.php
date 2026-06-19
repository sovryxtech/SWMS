<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Models\InventoryItem;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        $query = InventoryItem::query();

        if ($request->filled('category')) {
            $query->byCategory($request->category);
        }

        if ($request->boolean('low_stock')) {
            $query->lowStock();
        }

        $items = $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($items);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:200',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:50',
            'quantity' => 'required|integer|min:0',
            'min_quantity' => 'nullable|integer|min:0',
            'unit_price' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:200',
            'description' => 'nullable|string',
        ]);

        $validated['item_code'] = 'INV-' . strtoupper(Str::random(8));

        $item = InventoryItem::create($validated);

        return $this->success($item, 'Item created successfully', 201);
    }

    public function update(Request $request, InventoryItem $inventoryItem)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:200',
            'category' => 'sometimes|string|max:100',
            'unit' => 'sometimes|string|max:50',
            'quantity' => 'sometimes|integer|min:0',
            'min_quantity' => 'nullable|integer|min:0',
            'unit_price' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:200',
        ]);

        $inventoryItem->update($validated);

        return $this->success($inventoryItem, 'Item updated successfully');
    }
}
