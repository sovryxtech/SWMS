<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Notification\NotificationController;
use App\Mail\LowStockAlertMail;
use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryTransaction;
use App\Modules\Inventory\Resources\InventoryItemResource;
use App\Modules\Inventory\Resources\InventoryTransactionResource;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class InventoryController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = InventoryItem::query();

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('item_code', 'like', "%{$s}%")
                  ->orWhere('supplier', 'like', "%{$s}%")
                  ->orWhere('stock_location', 'like', "%{$s}%");
            });
        }

        if ($request->filled('category')) {
            $query->byCategory($request->category);
        }

        if ($request->filled('stock_status')) {
            if ($request->stock_status === 'low_stock') {
                $query->lowStock();
            } elseif ($request->stock_status === 'out_of_stock') {
                $query->where('quantity', 0);
            } elseif ($request->stock_status === 'in_stock') {
                $query->where('quantity', '>', 0)->where(function ($q) {
                    $q->whereColumn('quantity', '>', 'min_quantity')->orWhereNull('min_quantity');
                });
            }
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

        if ($request->filled('ward_id')) {
            $query->where('ward_id', $request->ward_id);
        }

        $items = $query->orderBy('updated_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess(
            $items->setCollection(
                $items->getCollection()->map(fn($item) => new InventoryItemResource($item))
            )
        );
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
            'stock_location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'province_id' => 'nullable|integer|min:1',
            'district_id' => 'nullable|integer|min:1',
            'palika_id' => 'nullable|integer|min:1',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|integer|min:1',
        ]);

        $validated['item_code'] = 'INV-' . strtoupper(Str::random(8));
        $validated['organization_id'] = $this->orgId($request);

        $item = InventoryItem::create($validated);

        return $this->success(
            new InventoryItemResource($item),
            'Item created successfully',
            201
        );
    }

    public function show(InventoryItem $inventoryItem)
    {
        $inventoryItem->load('transactions');

        return $this->success(new InventoryItemResource($inventoryItem));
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
            'stock_location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'province_id' => 'nullable|integer|min:1',
            'district_id' => 'nullable|integer|min:1',
            'palika_id' => 'nullable|integer|min:1',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|integer|min:1',
        ]);

        $inventoryItem->update($validated);

        return $this->success(
            new InventoryItemResource($inventoryItem),
            'Item updated successfully'
        );
    }

    public function destroy(InventoryItem $inventoryItem)
    {
        $inventoryItem->delete();

        return $this->success(null, 'Item deleted successfully');
    }

    public function categories()
    {
        $request = request();
        $query = InventoryItem::select('category')
            ->distinct()
            ->orderBy('category');

        $this->scopeOrg($query, $request);

        $categories = $query->pluck('category');

        return $this->success($categories);
    }

    public function stats()
    {
        $request = request();
        $itemQuery = InventoryItem::query();
        $this->scopeOrg($itemQuery, $request);
        $transactionQuery = InventoryTransaction::query();
        $this->scopeOrg($transactionQuery, $request);

        $totalItems = (clone $itemQuery)->sum('quantity');
        $totalValue = (clone $itemQuery)->selectRaw('SUM(COALESCE(quantity, 0) * COALESCE(unit_price, 0)) as total')->value('total') ?? 0;
        $lowStock = (clone $itemQuery)->lowStock()->count();
        $outOfStock = (clone $itemQuery)->where('quantity', 0)->count();
        $itemCount = (clone $itemQuery)->count();

        $issuedAssets = (clone $transactionQuery)->stockOut()->count();

        return $this->success([
            'total_stock_items' => (int) $totalItems,
            'item_count' => $itemCount,
            'low_stock_items' => $lowStock,
            'out_of_stock_items' => $outOfStock,
            'stock_value' => (float) $totalValue,
            'issued_assets' => $issuedAssets,
            'reorder_requests' => $lowStock + $outOfStock,
        ]);
    }

    public function stockIn(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.item_id' => 'required|exists:inventory_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_cost' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:200',
            'reference_number' => 'nullable|string|max:100',
            'location' => 'nullable|string|max:255',
            'remarks' => 'nullable|string',
        ]);

        $transactions = [];
        $now = now();

        foreach ($validated['items'] as $itemData) {
            $item = InventoryItem::findOrFail($itemData['item_id']);
            $unitCost = $itemData['unit_cost'] ?? $item->unit_price;
            $quantity = $itemData['quantity'];
            $totalCost = $unitCost * $quantity;

            $transaction = InventoryTransaction::create([
                'transaction_number' => 'STK-IN-' . strtoupper(Str::random(10)),
                'organization_id' => $this->orgId($request),
                'inventory_item_id' => $item->id,
                'type' => 'stock_in',
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'total_cost' => $totalCost,
                'reference_number' => $validated['reference_number'] ?? null,
                'supplier' => $validated['supplier'] ?? null,
                'location' => $validated['location'] ?? null,
                'remarks' => $validated['remarks'] ?? null,
                'performed_by' => $request->user()->id,
                'created_at' => $now,
            ]);

            $item->increment('quantity', $quantity);
            $item->update(['unit_price' => $unitCost]);

            // Check low stock after stock-in
            if ($item->fresh()->isLowStock()) {
                $admins = User::whereIn('role', ['super_admin', 'admin'])->get();
                foreach ($admins as $admin) {
                    NotificationController::sendToUser(
                        $admin->id,
                        'low_stock',
                        "Low Stock Alert: {$item->name}",
                        "Item {$item->name} ({$item->item_code}) is still low on stock. Current: {$item->quantity} {$item->unit}, Min: {$item->min_quantity} {$item->unit}.",
                        ['item_id' => $item->id, 'item_code' => $item->item_code, 'quantity' => $item->quantity, 'min_quantity' => $item->min_quantity]
                    );
                }
            }

            $transaction->load(['inventoryItem', 'performedBy']);
            $transactions[] = new InventoryTransactionResource($transaction);
        }

        return $this->success($transactions, 'Stock in recorded successfully', 201);
    }

    public function stockOut(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.item_id' => 'required|exists:inventory_items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'department' => 'nullable|string|max:100',
            'requested_by' => 'nullable|string|max:100',
            'work_order_number' => 'nullable|string|max:100',
            'purpose' => 'nullable|string|max:255',
            'location' => 'nullable|string|max:255',
            'remarks' => 'nullable|string',
        ]);

        $transactions = [];
        $now = now();
        $errors = [];

        foreach ($validated['items'] as $itemData) {
            $item = InventoryItem::findOrFail($itemData['item_id']);

            if ($item->quantity < $itemData['quantity']) {
                $errors[] = "Insufficient stock for '{$item->name}': available {$item->quantity}, requested {$itemData['quantity']}";
                continue;
            }

            $unitCost = $item->unit_price;
            $quantity = $itemData['quantity'];
            $totalCost = $unitCost * $quantity;

            $transaction = InventoryTransaction::create([
                'transaction_number' => 'STK-OUT-' . strtoupper(Str::random(10)),
                'organization_id' => $this->orgId($request),
                'inventory_item_id' => $item->id,
                'type' => 'stock_out',
                'quantity' => -$quantity,
                'unit_cost' => $unitCost,
                'total_cost' => $totalCost,
                'department' => $validated['department'] ?? null,
                'requested_by' => $validated['requested_by'] ?? null,
                'work_order_number' => $validated['work_order_number'] ?? null,
                'purpose' => $validated['purpose'] ?? null,
                'location' => $validated['location'] ?? null,
                'remarks' => $validated['remarks'] ?? null,
                'performed_by' => $request->user()->id,
                'created_at' => $now,
            ]);

            $item->decrement('quantity', $quantity);

            // Check low stock after stock-out
            if ($item->isLowStock()) {
                $admins = User::whereIn('role', ['super_admin', 'admin'])->get();
                foreach ($admins as $admin) {
                    Mail::to($admin->email)->queue(new LowStockAlertMail($item->fresh()));
                    NotificationController::sendToUser(
                        $admin->id,
                        'low_stock',
                        "Low Stock Alert: {$item->name}",
                        "Item {$item->name} ({$item->item_code}) is low on stock. Current: {$item->quantity} {$item->unit}, Min: {$item->min_quantity} {$item->unit}.",
                        ['item_id' => $item->id, 'item_code' => $item->item_code, 'quantity' => $item->quantity, 'min_quantity' => $item->min_quantity]
                    );
                }
            }

            $transaction->load(['inventoryItem', 'performedBy']);
            $transactions[] = new InventoryTransactionResource($transaction);
        }

        if (!empty($errors)) {
            return $this->error('Some items could not be issued', 422, ['stock_errors' => $errors]);
        }

        return $this->success($transactions, 'Stock out recorded successfully', 201);
    }

    public function transactions(Request $request)
    {
        $query = InventoryTransaction::with(['inventoryItem', 'performedBy']);

        $this->scopeOrg($query, $request);

        if ($request->filled('type')) {
            // Accept both "stock_in" and "Stock In" formats
            $type = strtolower(str_replace(' ', '_', $request->type));
            $query->where('type', $type);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('transaction_number', 'like', "%{$s}%")
                  ->orWhere('reference_number', 'like', "%{$s}%")
                  ->orWhere('supplier', 'like', "%{$s}%")
                  ->orWhere('department', 'like', "%{$s}%")
                  ->orWhere('requested_by', 'like', "%{$s}%")
                  ->orWhereHas('inventoryItem', function ($iq) use ($s) {
                      $iq->where('name', 'like', "%{$s}%")
                         ->orWhere('item_code', 'like', "%{$s}%");
                  });
            });
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $transactions = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 20);

        return $this->paginatedSuccess(
            $transactions->setCollection(
                $transactions->getCollection()->transform(
                    fn($t) => new InventoryTransactionResource($t)
                )
            )
        );
    }
}
