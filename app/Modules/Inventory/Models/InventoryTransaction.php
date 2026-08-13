<?php

namespace App\Modules\Inventory\Models;

use App\Models\User;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryTransaction extends Model
{
    use TenantScope;

    protected $fillable = [
        'transaction_number',
        'inventory_item_id',
        'type',
        'quantity',
        'unit_cost',
        'total_cost',
        'reference_number',
        'invoice_number',
        'supplier',
        'department',
        'requested_by',
        'work_order_number',
        'purpose',
        'location',
        'transaction_date',
        'remarks',
        'performed_by',
        'organization_id',
    ];

    protected function casts(): array
    {
        return [
            'transaction_date' => 'date',
            'unit_cost'        => 'decimal:2',
            'total_cost'       => 'decimal:2',
        ];
    }

    public function inventoryItem(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class);
    }

    public function performer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'performed_by');
    }

    public function performedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'performed_by');
    }

    public function scopeStockIn($query)
    {
        return $query->where('type', 'stock_in');
    }

    public function scopeStockOut($query)
    {
        return $query->where('type', 'stock_out');
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeAdjustments($query)
    {
        return $query->where('type', 'adjustment');
    }
}
