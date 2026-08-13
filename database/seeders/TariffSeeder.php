<?php

namespace Database\Seeders;

use App\Modules\Billing\Models\Tariff;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TariffSeeder extends Seeder
{
    public function run(): void
    {
        $tariffs = [
            [
                'name'            => 'Domestic Residential',
                'name_ne'         => 'घरेलु आवासीय',
                'connection_type' => 'domestic',
                'min_charge'      => 100,
                'min_usage'       => 5,
                'rate_per_unit'   => 15,
                'service_charge'  => 50,
                'penalty_rate'    => 5,
                'effective_from'  => '2026-01-01',
                'effective_to'    => null,
                'is_active'       => true,
            ],
            [
                'name'            => 'Commercial',
                'name_ne'         => 'व्यापारिक',
                'connection_type' => 'commercial',
                'min_charge'      => 200,
                'min_usage'       => 10,
                'rate_per_unit'   => 25,
                'service_charge'  => 100,
                'penalty_rate'    => 5,
                'effective_from'  => '2026-01-01',
                'effective_to'    => null,
                'is_active'       => true,
            ],
            [
                'name'            => 'Industrial',
                'name_ne'         => 'औद्योगिक',
                'connection_type' => 'industrial',
                'min_charge'      => 500,
                'min_usage'       => 20,
                'rate_per_unit'   => 35,
                'service_charge'  => 200,
                'penalty_rate'    => 5,
                'effective_from'  => '2026-01-01',
                'effective_to'    => null,
                'is_active'       => true,
            ],
            [
                'name'            => 'Government / Institutional',
                'name_ne'         => 'सरकारी / संस्थागत',
                'connection_type' => 'government',
                'min_charge'      => 300,
                'min_usage'       => 15,
                'rate_per_unit'   => 20,
                'service_charge'  => 150,
                'penalty_rate'    => 3,
                'effective_from'  => '2026-01-01',
                'effective_to'    => null,
                'is_active'       => true,
            ],
            [
                'name'            => 'Domestic Residential (Legacy)',
                'name_ne'         => 'घरेलु आवासीय (पुरानो)',
                'connection_type' => 'domestic',
                'min_charge'      => 80,
                'min_usage'       => 5,
                'rate_per_unit'   => 12,
                'service_charge'  => 40,
                'penalty_rate'    => 5,
                'effective_from'  => '2025-01-01',
                'effective_to'    => '2025-12-31',
                'is_active'       => false,
            ],
        ];

        foreach ($tariffs as $tariff) {
            Tariff::updateOrCreate(
                ['name' => $tariff['name']],
                $tariff,
            );
        }

        // Tariff slabs for Domestic Residential
        $domestic = Tariff::where('name', 'Domestic Residential')->first();
        if ($domestic) {
            $slabs = [
                ['from_unit' => 0, 'to_unit' => 5, 'rate' => 15],
                ['from_unit' => 6, 'to_unit' => 10, 'rate' => 18],
                ['from_unit' => 11, 'to_unit' => 20, 'rate' => 22],
                ['from_unit' => 21, 'to_unit' => null, 'rate' => 28],
            ];
            foreach ($slabs as $slab) {
                DB::table('tariff_slabs')->updateOrInsert(
                    ['tariff_id' => $domestic->id, 'from_unit' => $slab['from_unit']],
                    ['to_unit' => $slab['to_unit'], 'rate' => $slab['rate']],
                );
            }
        }

        // Tariff slabs for Commercial
        $commercial = Tariff::where('name', 'Commercial')->first();
        if ($commercial) {
            $slabs = [
                ['from_unit' => 0, 'to_unit' => 10, 'rate' => 25],
                ['from_unit' => 11, 'to_unit' => 30, 'rate' => 30],
                ['from_unit' => 31, 'to_unit' => null, 'rate' => 40],
            ];
            foreach ($slabs as $slab) {
                DB::table('tariff_slabs')->updateOrInsert(
                    ['tariff_id' => $commercial->id, 'from_unit' => $slab['from_unit']],
                    ['to_unit' => $slab['to_unit'], 'rate' => $slab['rate']],
                );
            }
        }
    }
}
