<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryTransaction;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first()
            ?? User::where('role', 'admin')->first();
        if (!$admin) {
            return;
        }

        $items = [
            [
                'item_code'      => 'INV-001',
                'name'           => 'HDPE Pipe 110mm',
                'name_ne'        => 'एचडीपीई पाइप ११० मिमी',
                'category'       => 'pipes',
                'unit'           => 'meter',
                'quantity'       => 500,
                'min_quantity'   => 100,
                'unit_price'     => 850,
                'supplier'       => 'Nepal Pipe Industries',
                'stock_location' => 'Central Warehouse, Kathmandu',
                'purchase_date'  => '2026-01-15',
                'description'    => 'High-density polyethylene pipe for water distribution.',
            ],
            [
                'item_code'      => 'INV-002',
                'name'           => 'PVC Pipe 90mm',
                'name_ne'        => 'पीभीसी पाइप ९० मिमी',
                'category'       => 'pipes',
                'unit'           => 'meter',
                'quantity'       => 800,
                'min_quantity'   => 200,
                'unit_price'     => 450,
                'supplier'       => 'Nepal Pipe Industries',
                'stock_location' => 'Central Warehouse, Kathmandu',
                'purchase_date'  => '2026-02-10',
                'description'    => 'PVC pipe for domestic connections.',
            ],
            [
                'item_code'      => 'INV-003',
                'name'           => 'Water Meter - Domestic',
                'name_ne'        => 'पानी मिटर - घरेलु',
                'category'       => 'meters',
                'unit'           => 'piece',
                'quantity'       => 150,
                'min_quantity'   => 50,
                'unit_price'     => 2500,
                'supplier'       => 'Kent Water Meters',
                'stock_location' => 'Meter Store, Kathmandu',
                'purchase_date'  => '2026-03-05',
                'description'    => '15mm domestic water meter with brass body.',
            ],
            [
                'item_code'      => 'INV-004',
                'name'           => 'Water Meter - Commercial',
                'name_ne'        => 'पानी मिटर - व्यापारिक',
                'category'       => 'meters',
                'unit'           => 'piece',
                'quantity'       => 40,
                'min_quantity'   => 15,
                'unit_price'     => 5500,
                'supplier'       => 'Kent Water Meters',
                'stock_location' => 'Meter Store, Kathmandu',
                'purchase_date'  => '2026-03-05',
                'description'    => '25mm commercial water meter with stainless steel body.',
            ],
            [
                'item_code'      => 'INV-005',
                'name'           => 'Pipe Joint Clamp',
                'name_ne'        => 'पाइप जोइन्ट क्लाम्प',
                'category'       => 'fittings',
                'unit'           => 'piece',
                'quantity'       => 300,
                'min_quantity'   => 100,
                'unit_price'     => 120,
                'supplier'       => 'Kathmandu Fittings',
                'stock_location' => 'Central Warehouse, Kathmandu',
                'purchase_date'  => '2026-04-20',
                'description'    => 'Stainless steel clamp for pipe joints.',
            ],
            [
                'item_code'      => 'INV-006',
                'name'           => 'Gate Valve 100mm',
                'name_ne'        => 'गेट भल्भ १०० मिमी',
                'category'       => 'valves',
                'unit'           => 'piece',
                'quantity'       => 25,
                'min_quantity'   => 10,
                'unit_price'     => 3500,
                'supplier'       => 'AVK Nepal',
                'stock_location' => 'Valve Store, Kathmandu',
                'purchase_date'  => '2026-02-28',
                'description'    => 'Cast iron gate valve for main line isolation.',
            ],
            [
                'item_code'      => 'INV-007',
                'name'           => 'Butterfly Valve 200mm',
                'name_ne'        => 'बटरफ्लाई भल्भ २०० मिमी',
                'category'       => 'valves',
                'unit'           => 'piece',
                'quantity'       => 10,
                'min_quantity'   => 5,
                'unit_price'     => 8000,
                'supplier'       => 'AVK Nepal',
                'stock_location' => 'Valve Store, Kathmandu',
                'purchase_date'  => '2026-01-20',
                'description'    => 'Butterfly valve for large diameter pipelines.',
            ],
            [
                'item_code'      => 'INV-008',
                'name'           => 'Teflon Tape',
                'name_ne'        => 'टिफ्लोन टेप',
                'category'       => 'consumables',
                'unit'           => 'roll',
                'quantity'       => 200,
                'min_quantity'   => 50,
                'unit_price'     => 25,
                'supplier'       => 'Kathmandu Fittings',
                'stock_location' => 'Central Warehouse, Kathmandu',
                'purchase_date'  => '2026-05-10',
                'description'    => 'Thread seal tape for pipe connections.',
            ],
            [
                'item_code'      => 'INV-009',
                'name'           => 'Pipe Cutter',
                'name_ne'        => 'पाइप कटर',
                'category'       => 'tools',
                'unit'           => 'piece',
                'quantity'       => 15,
                'min_quantity'   => 5,
                'unit_price'     => 1200,
                'supplier'       => 'Nepal Tools',
                'stock_location' => 'Tool Store, Kathmandu',
                'purchase_date'  => '2026-03-15',
                'description'    => 'Heavy-duty pipe cutter for PVC and HDPE pipes.',
            ],
            [
                'item_code'      => 'INV-010',
                'name'           => 'Chlorine Powder',
                'name_ne'        => 'क्लोरिन पाउडर',
                'category'       => 'chemicals',
                'unit'           => 'kg',
                'quantity'       => 50,
                'min_quantity'   => 20,
                'unit_price'     => 300,
                'supplier'       => 'Nepal Chemical Supplies',
                'stock_location' => 'Chemical Store, Kathmandu',
                'purchase_date'  => '2026-04-01',
                'description'    => 'Water treatment chlorine powder for disinfection.',
            ],
        ];

        foreach ($items as $item) {
            InventoryItem::updateOrCreate(
                ['item_code' => $item['item_code']],
                $item,
            );
        }

        // Create inventory transactions
        $transactions = [];
        $txnCounter = 1;

        foreach ($items as $itemData) {
            $item = InventoryItem::where('item_code', $itemData['item_code'])->first();
            if (!$item) {
                continue;
            }

            // Stock in transaction
            $inDate = \Carbon\Carbon::parse($itemData['purchase_date']);
            $transactions[] = [
                'transaction_number' => 'TXN-' . str_pad($txnCounter++, 6, '0', STR_PAD_LEFT),
                'inventory_item_id'  => $item->id,
                'type'               => 'stock_in',
                'quantity'           => $itemData['quantity'],
                'unit_cost'          => $itemData['unit_price'],
                'total_cost'         => $itemData['quantity'] * $itemData['unit_price'],
                'reference_number'   => 'PO-2026-' . str_pad($txnCounter, 4, '0', STR_PAD_LEFT),
                'invoice_number'     => 'INV-2026-' . str_pad($txnCounter, 4, '0', STR_PAD_LEFT),
                'supplier'           => $itemData['supplier'],
                'department'         => 'Procurement',
                'requested_by'       => 'Admin',
                'work_order_number'  => null,
                'purpose'            => 'Initial stock purchase',
                'location'           => $itemData['stock_location'],
                'transaction_date'   => $itemData['purchase_date'],
                'remarks'            => 'Bulk purchase for inventory',
                'performed_by'       => $admin->id,
                'created_at'         => $inDate->toDateTimeString(),
                'updated_at'         => $inDate->toDateTimeString(),
            ];

            // Some stock out transactions for items with high quantity
            if ($item->quantity > 100) {
                $outQty = rand(5, 20);
                $outDate = now()->subDays(rand(1, 30));
                $transactions[] = [
                    'transaction_number' => 'TXN-' . str_pad($txnCounter++, 6, '0', STR_PAD_LEFT),
                    'inventory_item_id'  => $item->id,
                    'type'               => 'stock_out',
                    'quantity'           => -$outQty,
                    'unit_cost'          => $itemData['unit_price'],
                    'total_cost'         => $outQty * $itemData['unit_price'],
                    'reference_number'   => 'WO-2026-' . str_pad($txnCounter, 4, '0', STR_PAD_LEFT),
                    'invoice_number'     => null,
                    'supplier'           => null,
                    'department'         => 'Operations',
                    'requested_by'       => 'Field Team',
                    'work_order_number'  => 'WO-2026-' . str_pad($txnCounter, 4, '0', STR_PAD_LEFT),
                    'purpose'            => 'Field maintenance work',
                    'location'           => 'Baneshwor Area',
                    'transaction_date'   => $outDate->toDateString(),
                    'remarks'            => 'Issued for pipeline repair',
                    'performed_by'       => $admin->id,
                    'created_at'         => $outDate->toDateTimeString(),
                    'updated_at'         => $outDate->toDateTimeString(),
                ];
            }
        }

        foreach (array_chunk($transactions, 50) as $chunk) {
            \Illuminate\Support\Facades\DB::table('inventory_transactions')->insert($chunk);
        }
    }
}
