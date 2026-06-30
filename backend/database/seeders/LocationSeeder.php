<?php

namespace Database\Seeders;

use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\Ward;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LocationSeeder extends Seeder
{
    private function parseType(string $name): string
    {
        $lower = strtolower($name);
        if (str_contains($lower, 'metropolitan')) {
            return 'metropolitan';
        }
        if (str_contains($lower, 'sub-metropolitan') || str_contains($lower, 'sub metropolitan')) {
            return 'sub_metropolitan';
        }
        if (str_contains($lower, 'municipality')) {
            return 'municipality';
        }
        return 'rural_municipality';
    }

    public function run(): void
    {
        $jsonPath = __DIR__ . '/data/nepal_locations.json';
        $jsonData = json_decode(file_get_contents($jsonPath), true);

        if (!$jsonData) {
            $this->command->error('Failed to parse nepal_locations.json');
            return;
        }

        DB::statement('SET FOREIGN_KEY_CHECKS = 0');

        Province::query()->delete();
        District::query()->delete();
        Palika::query()->delete();
        Ward::query()->delete();

        $provinceId = 0;
        $districtId = 0;
        $palikaId = 0;
        $wardCount = 0;

        foreach ($jsonData as $provinceName => $districts) {
            $provinceId++;
            $province = Province::create([
                'id' => $provinceId,
                'name' => $provinceName,
                'code' => 'P' . $provinceId,
            ]);

            foreach ($districts as $districtName => $palikas) {
                $districtId++;
                $district = District::create([
                    'id' => $districtId,
                    'province_id' => $province->id,
                    'name' => $districtName,
                    'code' => 'D' . str_pad($districtId, 2, '0', STR_PAD_LEFT),
                ]);

                foreach ($palikas as $palikaName => $wards) {
                    $palikaId++;
                    $palika = Palika::create([
                        'id' => $palikaId,
                        'district_id' => $district->id,
                        'name' => trim($palikaName),
                        'type' => $this->parseType($palikaName),
                    ]);

                    foreach ($wards as $wardNum) {
                        Ward::create([
                            'palika_id' => $palika->id,
                            'ward_number' => (int) $wardNum,
                            'name' => "Ward No. {$wardNum}",
                        ]);
                        $wardCount++;
                    }
                }
            }
        }

        DB::statement('SET FOREIGN_KEY_CHECKS = 1');

        $this->command->info("✅ Seeded {$provinceId} provinces, {$districtId} districts, {$palikaId} palikas, {$wardCount} wards");
    }
}
