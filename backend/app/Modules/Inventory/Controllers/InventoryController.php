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

        if ($request->filled('province_id')) {
            $query->where('province_id', $request->province_id);
        }

        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }

        if ($request->filled('palika_id')) {
            $query->where('palika_id', $request->palika_id);
        }

        if ($request->filled('ward_no')) {
            $query->where('ward_no', $request->ward_no);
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
            'province_id' => 'nullable|exists:provinces,id',
            'district_id' => 'nullable|exists:districts,id',
            'palika_id' => 'nullable|exists:palikas,id',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|exists:wards,id',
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
            'province_id' => 'nullable|exists:provinces,id',
            'district_id' => 'nullable|exists:districts,id',
            'palika_id' => 'nullable|exists:palikas,id',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|exists:wards,id',
        ]);

        $inventoryItem->update($validated);

        return $this->success($inventoryItem, 'Item updated successfully');
    }
}
