<?php

namespace Database\Seeders;

use App\Modules\Inventory\Models\Asset;
use Illuminate\Database\Seeder;

class AssetSeeder extends Seeder
{
    public function run(): void
    {
        $assets = [
            [
                'asset_code'  => 'AST-001',
                'name'        => 'Main Distribution Pipe - Block A',
                'type'        => 'pipeline',
                'status'      => 'active',
                'description' => 'Primary water distribution pipeline serving Baneshwor area.',
                'location'    => 'Baneshwor, Kathmandu',
                'latitude'    => 27.7120,
                'longitude'   => 85.3470,
                'installation_date'      => '2022-01-15',
                'last_maintenance_date'  => '2026-03-10',
                'manufacturer'           => 'Nepal Pipe Industries',
                'model'                  => 'HDPE-110mm',
            ],
            [
                'asset_code'  => 'AST-002',
                'name'        => 'Water Pump Station - Jawalakhel',
                'type'        => 'pump_station',
                'status'      => 'active',
                'description' => 'Main pump station supplying water to Lalitpur area.',
                'location'    => 'Jawalakhel, Lalitpur',
                'latitude'    => 27.6710,
                'longitude'   => 85.3250,
                'installation_date'      => '2021-06-20',
                'last_maintenance_date'  => '2026-04-05',
                'manufacturer'           => 'Grundfos Nepal',
                'model'                  => 'CRN 15-5',
            ],
            [
                'asset_code'  => 'AST-003',
                'name'        => 'Overhead Tank - Swoyambhu',
                'type'        => 'storage_tank',
                'status'      => 'active',
                'description' => 'Elevated water storage tank serving Swoyambhu area.',
                'location'    => 'Swoyambhu, Kathmandu',
                'latitude'    => 27.7145,
                'longitude'   => 85.2890,
                'installation_date'      => '2020-11-10',
                'last_maintenance_date'  => '2026-02-18',
                'manufacturer'           => 'Joshi Metals',
                'model'                  => 'Steel-50000L',
            ],
            [
                'asset_code'  => 'AST-004',
                'name'        => 'Treatment Plant - Balkhu',
                'type'        => 'treatment_plant',
                'status'      => 'active',
                'description' => 'Water treatment facility at Balkhu river intake.',
                'location'    => 'Balkhu, Kathmandu',
                'latitude'    => 27.6920,
                'longitude'   => 85.2980,
                'installation_date'      => '2019-03-25',
                'last_maintenance_date'  => '2026-05-01',
                'manufacturer'           => 'Nepal Water Engineering',
                'model'                  => 'WTP-500KLD',
            ],
            [
                'asset_code'  => 'AST-005',
                'name'        => 'Distribution Pipe - Thimi',
                'type'        => 'pipeline',
                'status'      => 'maintenance',
                'description' => 'Secondary distribution pipeline in Thimi area. Under repair.',
                'location'    => 'Thimi, Bhaktapur',
                'latitude'    => 27.6780,
                'longitude'   => 85.4100,
                'installation_date'      => '2021-08-12',
                'last_maintenance_date'  => '2026-06-15',
                'manufacturer'           => 'Nepal Pipe Industries',
                'model'                  => 'PVC-90mm',
            ],
            [
                'asset_code'  => 'AST-006',
                'name'        => 'Booster Pump - Balaju',
                'type'        => 'pump',
                'status'      => 'active',
                'description' => 'Booster pump for Balaju highland areas.',
                'location'    => 'Balaju, Kathmandu',
                'latitude'    => 27.7310,
                'longitude'   => 85.3050,
                'installation_date'      => '2023-02-28',
                'last_maintenance_date'  => '2026-01-20',
                'manufacturer'           => 'Kirloskar Brothers',
                'model'                  => 'KBP-150',
            ],
            [
                'asset_code'  => 'AST-007',
                'name'        => 'Valve Chamber - Koteshwor',
                'type'        => 'valve',
                'status'      => 'active',
                'description' => 'Main isolation valve chamber at Koteshwor junction.',
                'location'    => 'Koteshwor, Kathmandu',
                'latitude'    => 27.6860,
                'longitude'   => 85.3500,
                'installation_date'      => '2022-05-14',
                'last_maintenance_date'  => '2026-04-22',
                'manufacturer'           => 'AVK Nepal',
                'model'                  => 'Butterfly-200mm',
            ],
            [
                'asset_code'  => 'AST-008',
                'name'        => 'Water Meter Testing Station',
                'type'        => 'testing_equipment',
                'status'      => 'active',
                'description' => 'Calibration and testing station for water meters.',
                'location'    => 'Office Premises, Kathmandu',
                'latitude'    => 27.7150,
                'longitude'   => 85.3490,
                'installation_date'      => '2024-01-10',
                'last_maintenance_date'  => '2026-05-30',
                'manufacturer'           => 'Kent Water Meters',
                'model'                  => 'MWT-TestBench',
            ],
        ];

        foreach ($assets as $asset) {
            Asset::updateOrCreate(
                ['asset_code' => $asset['asset_code']],
                $asset,
            );
        }
    }
}
