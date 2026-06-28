<?php

namespace App\Modules\Location\Services;

class LocationHelper
{
    private array $data;
    private array $provinces = [];
    private array $districts = [];
    private array $palikas = [];
    private array $wards = [];

    public function __construct()
    {
        $path = database_path('seeders/data/nepal_locations.json');
        $this->data = json_decode(file_get_contents($path), true);
        $this->build();
    }

    private function build(): void
    {
        $provinceId = 0;
        $districtId = 0;
        $palikaId = 0;
        $wardId = 0;

        foreach ($this->data as $provinceName => $districts) {
            $provinceId++;
            $this->provinces[$provinceId] = [
                'id'   => $provinceId,
                'name' => $provinceName,
                'code' => 'P' . $provinceId,
            ];

            foreach ($districts as $districtName => $palikas) {
                $districtId++;
                $this->districts[$districtId] = [
                    'id'          => $districtId,
                    'province_id' => $provinceId,
                    'name'        => $districtName,
                    'code'        => 'D' . str_pad($districtId, 2, '0', STR_PAD_LEFT),
                ];

                foreach ($palikas as $palikaName => $wards) {
                    $palikaId++;
                    $this->palikas[$palikaId] = [
                        'id'          => $palikaId,
                        'district_id' => $districtId,
                        'name'        => trim($palikaName),
                        'type'        => $this->parseType($palikaName),
                        'code'        => null,
                    ];

                    foreach ($wards as $wardNum) {
                        $wardId++;
                        $this->wards[$wardId] = [
                            'id'           => $wardId,
                            'palika_id'    => $palikaId,
                            'ward_number'  => (int) $wardNum,
                            'name'         => "Ward No. {$wardNum}",
                        ];
                    }
                }
            }
        }
    }

    private function parseType(string $name): string
    {
        $lower = strtolower($name);
        if (str_contains($lower, 'metropolitan') && !str_contains($lower, 'sub')) {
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

    public function getProvinces(): array
    {
        return array_values($this->provinces);
    }

    public function getDistricts(?int $provinceId = null): array
    {
        $result = [];
        foreach ($this->districts as $d) {
            if ($provinceId === null || $d['province_id'] === $provinceId) {
                $result[] = $d;
            }
        }
        return $result;
    }

    public function getPalikas(?int $districtId = null): array
    {
        $result = [];
        foreach ($this->palikas as $p) {
            if ($districtId === null || $p['district_id'] === $districtId) {
                $result[] = $p;
            }
        }
        return $result;
    }

    public function getWards(?int $palikaId = null): array
    {
        $result = [];
        foreach ($this->wards as $w) {
            if ($palikaId === null || $w['palika_id'] === $palikaId) {
                $result[] = $w;
            }
        }
        return $result;
    }

    public function getAll(): array
    {
        $result = [];
        foreach ($this->provinces as $province) {
            $province['districts'] = [];
            $districts = $this->getDistricts($province['id']);
            foreach ($districts as $district) {
                $district['palikas'] = $this->getPalikas($district['id']);
                $province['districts'][] = $district;
            }
            $result[] = $province;
        }
        return $result;
    }
}
