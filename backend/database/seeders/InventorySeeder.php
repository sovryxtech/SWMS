<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryTransaction;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class InventorySeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'sitalmahato077@gmail.com')->first();
        if (! $admin) {
            $this->command->warn('Admin user not found. Run DatabaseSeeder first.');
            return;
        }

        // ── 1. Inventory Items ──────────────────────────────────────────

        $items = [
            [
                'item_code'      => 'PIPE-15-PPR',
                'name'           => '15mm PPR Pipe',
                'category'       => 'Pipe',
                'unit'           => 'mtr',
                'quantity'       => 120,
                'min_quantity'   => 25,
                'unit_price'     => 800.00,
                'supplier'       => 'Nepal Pipes Pvt. Ltd.',
                'stock_location' => 'Rack A-2',
                'purchase_date'  => '2026-05-24',
                'description'    => 'Standard 15mm PPR pipe for distribution lines',
            ],
            [
                'item_code'      => 'VALVE-20-GI',
                'name'           => '20mm Valve',
                'category'       => 'Valve',
                'unit'           => 'pcs',
                'quantity'       => 5,
                'min_quantity'   => 18,
                'unit_price'     => 1500.00,
                'supplier'       => 'Swastik Traders',
                'stock_location' => 'Shelf B-1',
                'purchase_date'  => '2026-05-24',
                'description'    => 'Heavy duty brass ball valves 20mm',
            ],
            [
                'item_code'      => 'MTR-15-DOM',
                'name'           => 'Water Meter 15mm',
                'category'       => 'Meter',
                'unit'           => 'pcs',
                'quantity'       => 3,
                'min_quantity'   => 20,
                'unit_price'     => 4500.00,
                'supplier'       => 'National Meters',
                'stock_location' => 'Central Room',
                'purchase_date'  => '2026-05-23',
                'description'    => 'Residential single-jet water meters 15mm',
            ],
            [
                'item_code'      => 'PIPE-25-PPR',
                'name'           => 'PPR Pipe 25mm',
                'category'       => 'Pipe',
                'unit'           => 'mtr',
                'quantity'       => 8,
                'min_quantity'   => 20,
                'unit_price'     => 1100.00,
                'supplier'       => 'Nepal Pipes Pvt. Ltd.',
                'stock_location' => 'Rack A-3',
                'purchase_date'  => '2026-05-23',
                'description'    => '25mm PPR pipe for main line connections',
            ],
            [
                'item_code'      => 'MTR-20-COM',
                'name'           => 'Water Meter 20mm',
                'category'       => 'Meter',
                'unit'           => 'pcs',
                'quantity'       => 47,
                'min_quantity'   => 15,
                'unit_price'     => 5500.00,
                'supplier'       => 'National Meters',
                'stock_location' => 'Central Room',
                'purchase_date'  => '2026-05-22',
                'description'    => 'Commercial multi-jet water meters 20mm',
            ],
            [
                'item_code'      => 'CLAMP-15',
                'name'           => 'Meter Clamp 15mm',
                'category'       => 'Fitting',
                'unit'           => 'pcs',
                'quantity'       => 84,
                'min_quantity'   => 30,
                'unit_price'     => 200.00,
                'supplier'       => 'Swastik Traders',
                'stock_location' => 'Bin 4',
                'purchase_date'  => '2026-05-22',
                'description'    => 'Galvanized iron meter clamps 15mm',
            ],
            [
                'item_code'      => 'TAPE-PTFE',
                'name'           => 'PTFE Tape',
                'category'       => 'Consumable',
                'unit'           => 'roll',
                'quantity'       => 126,
                'min_quantity'   => 40,
                'unit_price'     => 50.00,
                'supplier'       => 'Hardware Junction',
                'stock_location' => 'Bin 12',
                'purchase_date'  => '2026-05-21',
                'description'    => 'Standard PTFE thread seal tape',
            ],
            [
                'item_code'      => 'BOX-MTR',
                'name'           => 'Meter Chamber Box',
                'category'       => 'Fitting',
                'unit'           => 'pcs',
                'quantity'       => 22,
                'min_quantity'   => 12,
                'unit_price'     => 2600.00,
                'supplier'       => 'Duraplast Industry',
                'stock_location' => 'Yard 1',
                'purchase_date'  => '2026-05-20',
                'description'    => 'Outdoor meter protective chamber boxes',
            ],
            [
                'item_code'      => 'VALVE-50-GI',
                'name'           => '50mm Gate Valve',
                'category'       => 'Valve',
                'unit'           => 'pcs',
                'quantity'       => 0,
                'min_quantity'   => 5,
                'unit_price'     => 3200.00,
                'supplier'       => 'Swastik Traders',
                'stock_location' => 'Shelf B-2',
                'purchase_date'  => '2026-04-15',
                'description'    => 'Main line gate valves 50mm',
            ],
            [
                'item_code'      => 'PIPE-63-HDPE',
                'name'           => 'HDPE Pipe 63mm',
                'category'       => 'Pipe',
                'unit'           => 'mtr',
                'quantity'       => 45,
                'min_quantity'   => 50,
                'unit_price'     => 1800.00,
                'supplier'       => 'Nepal Pipes Pvt. Ltd.',
                'stock_location' => 'Rack C-1',
                'purchase_date'  => '2026-04-10',
                'description'    => 'HDPE pipe 63mm for main distribution lines',
            ],
            [
                'item_code'      => 'ELBOW-20-PPR',
                'name'           => '20mm Elbow Fitting',
                'category'       => 'Fitting',
                'unit'           => 'pcs',
                'quantity'       => 38,
                'min_quantity'   => 10,
                'unit_price'     => 120.00,
                'supplier'       => 'Hardware Junction',
                'stock_location' => 'Rack A-2',
                'purchase_date'  => '2026-04-08',
                'description'    => '90-degree elbow fittings 20mm PPR',
            ],
            [
                'item_code'      => 'COUP-15-PPR',
                'name'           => '15mm Coupling',
                'category'       => 'Fitting',
                'unit'           => 'pcs',
                'quantity'       => 95,
                'min_quantity'   => 30,
                'unit_price'     => 85.00,
                'supplier'       => 'Hardware Junction',
                'stock_location' => 'Rack A-1',
                'purchase_date'  => '2026-04-05',
                'description'    => 'Straight couplings 15mm PPR',
            ],
        ];

        $createdItems = [];
        foreach ($items as $data) {
            $item = InventoryItem::updateOrCreate(
                ['item_code' => $data['item_code']],
                $data,
            );
            $createdItems[] = $item;
        }

        // ── 2. Inventory Transactions ───────────────────────────────────

        $transactions = [
            // Stock In transactions
            [
                'transaction_number' => 'GRN-2026-0001',
                'item_code'          => 'PIPE-15-PPR',
                'type'               => 'stock_in',
                'quantity'           => 50,
                'unit_cost'          => 800.00,
                'reference_number'   => 'GRN-2026-0001',
                'invoice_number'     => 'INV-2026-001',
                'supplier'           => 'Nepal Pipes Pvt. Ltd.',
                'location'           => 'Central Warehouse',
                'transaction_date'   => '2026-05-24',
                'remarks'            => 'Purchase from Nepal Pipes Pvt. Ltd.',
            ],
            [
                'transaction_number' => 'GRN-2026-0002',
                'item_code'          => 'VALVE-20-GI',
                'type'               => 'stock_in',
                'quantity'           => 20,
                'unit_cost'          => 1500.00,
                'reference_number'   => 'GRN-2026-0002',
                'invoice_number'     => 'INV-2026-002',
                'supplier'           => 'Swastik Traders',
                'location'           => 'Central Warehouse',
                'transaction_date'   => '2026-05-24',
                'remarks'            => 'Purchase from Swastik Traders',
            ],
            [
                'transaction_number' => 'GRN-2026-0003',
                'item_code'          => 'MTR-15-DOM',
                'type'               => 'stock_in',
                'quantity'           => 25,
                'unit_cost'          => 4500.00,
                'reference_number'   => 'GRN-2026-0003',
                'invoice_number'     => 'INV-2026-003',
                'supplier'           => 'National Meters',
                'location'           => 'Central Room',
                'transaction_date'   => '2026-05-23',
                'remarks'            => 'Purchased new stock of water meters',
            ],
            [
                'transaction_number' => 'GRN-2026-0004',
                'item_code'          => 'VALVE-20-GI',
                'type'               => 'stock_in',
                'quantity'           => 19,
                'unit_cost'          => 1500.00,
                'reference_number'   => 'GRN-2026-0004',
                'invoice_number'     => 'INV-2026-010',
                'supplier'           => 'Swastik Traders',
                'location'           => 'Central Warehouse',
                'transaction_date'   => '2026-06-19',
                'remarks'            => 'Purchase from Swastik Traders',
            ],
            // Stock Out transactions
            [
                'transaction_number' => 'SOUT-2026-0001',
                'item_code'          => 'PIPE-15-PPR',
                'type'               => 'stock_out',
                'quantity'           => -18,
                'unit_cost'          => 800.00,
                'reference_number'   => 'SOUT-2026-0001',
                'department'         => 'Field Maintenance',
                'requested_by'       => 'Ramesh Adhikari',
                'work_order_number'  => 'WO-2026-021',
                'purpose'            => 'Pipe Leakage Repair',
                'location'           => 'Central Warehouse',
                'transaction_date'   => '2026-06-20',
                'remarks'            => 'Leakage repair near Kirtipur Chowk',
            ],
            [
                'transaction_number' => 'SOUT-2026-0002',
                'item_code'          => 'PIPE-15-PPR',
                'type'               => 'stock_out',
                'quantity'           => -1,
                'unit_cost'          => 4500.00,
                'reference_number'   => 'SOUT-2026-0002',
                'department'         => 'Meter Installation',
                'requested_by'       => 'Ramesh Adhikari',
                'work_order_number'  => 'WO-2026-019',
                'purpose'            => 'New Connection Installation',
                'location'           => 'Central Room',
                'transaction_date'   => '2026-06-18',
                'remarks'            => 'New connection installation Ward 3',
            ],
            // Adjustment
            [
                'transaction_number' => 'ADJ-2026-0001',
                'item_code'          => 'TAPE-PTFE',
                'type'               => 'adjustment',
                'quantity'           => -2,
                'unit_cost'          => 50.00,
                'reference_number'   => 'ADJ-2026-0001',
                'location'           => 'Central Room',
                'transaction_date'   => '2026-06-19',
                'remarks'            => 'Stock adjustment after physical count',
            ],
        ];

        $itemMap = InventoryItem::pluck('id', 'item_code')->toArray();

        foreach ($transactions as $txData) {
            $itemCode = $txData['item_code'];
            if (! isset($itemMap[$itemCode])) {
                continue;
            }

            $qty       = abs($txData['quantity']);
            $unitCost  = $txData['unit_cost'];

            InventoryTransaction::updateOrCreate(
                ['transaction_number' => $txData['transaction_number']],
                [
                    'inventory_item_id'  => $itemMap[$itemCode],
                    'type'               => $txData['type'],
                    'quantity'           => $txData['quantity'],
                    'unit_cost'          => $unitCost,
                    'total_cost'         => $qty * $unitCost,
                    'reference_number'   => $txData['reference_number'],
                    'invoice_number'     => $txData['invoice_number'] ?? null,
                    'supplier'           => $txData['supplier'] ?? null,
                    'department'         => $txData['department'] ?? null,
                    'requested_by'       => $txData['requested_by'] ?? null,
                    'work_order_number'  => $txData['work_order_number'] ?? null,
                    'purpose'            => $txData['purpose'] ?? null,
                    'location'           => $txData['location'] ?? null,
                    'transaction_date'   => $txData['transaction_date'],
                    'remarks'            => $txData['remarks'] ?? null,
                    'performed_by'       => $admin->id,
                ],
            );
        }

        $this->command->info('✅ Seeded: ' . count($createdItems) . ' inventory items, ' . count($transactions) . ' transactions');
    }
}
