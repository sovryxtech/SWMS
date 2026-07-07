<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\Ward;

$jsonPath = 'C:\Users\user\Downloads\english.json';
$jsonData = json_decode(file_get_contents($jsonPath), true);
if (!$jsonData) { die("Failed to parse JSON\n"); }

$provinceAliases = [
    'Koshi Province' => 'Koshi Pradesh',
    'Madesh Province' => 'Madhesh Pradesh',
    'Bagmati Province' => 'Bagmati Pradesh',
    'Gandaki Province' => 'Gandaki Pradesh',
    'Lumbini Province' => 'Lumbini Pradesh',
    'Karnali Province' => 'Karnali Pradesh',
    'Sudurpaschim Province' => 'Sudurpashchim Pradesh',
];

$districtAliases = [
    'Terhathum' => 'Tehrathum',
    'Manag' => 'Manang',
    'Tanahu' => 'Tanahun',
    'Kapilbastu' => 'Kapilvastu',
    'Nawalparasi (Bardaghat Susta West)' => 'Nawalparasi West',
    'Nawalparasi East' => 'Nawalparasi East',
];

Ward::query()->delete();
echo "Deleted all existing wards\n";

$totalWards = 0;
$matchedPalikas = 0;
$unmatched = [];

foreach ($jsonData as $provinceName => $districts) {
    $dbName = $provinceAliases[$provinceName] ?? $provinceName;
    $dbProvince = Province::where('name', $dbName)->first();
    if (!$dbProvince) {
        echo "Province not found: $provinceName (tried: $dbName)\n";
        continue;
    }

    foreach ($districts as $districtName => $palikas) {
        $lookup = $districtAliases[$districtName] ?? $districtName;
        $dbDistrict = District::where('province_id', $dbProvince->id)
            ->where('name', $lookup)
            ->first();
        
        // Try alternative names
        if (!$dbDistrict) {
            $alt = str_replace([' ', '-'], '', $lookup);
            $dbDistrict = District::where('province_id', $dbProvince->id)
                ->whereRaw("REPLACE(REPLACE(name, ' ', ''), '-', '') = ?", [$alt])
                ->first();
        }
        
        if (!$dbDistrict) {
            echo "  District not found in {$dbProvince->name}: $districtName (tried: $lookup)\n";
            continue;
        }

        $dbPalikas = Palika::where('district_id', $dbDistrict->id)
            ->orderBy('id')
            ->get();

        if (count($dbPalikas) !== count($palikas)) {
            echo "  Palika count mismatch in {$dbDistrict->name}: DB has " . count($dbPalikas) . ", JSON has " . count($palikas) . "\n";
            // Still match by position
        }

        $idx = 0;
        foreach ($palikas as $palikaName => $wards) {
            if (!isset($dbPalikas[$idx])) {
                $unmatched[] = "{$dbDistrict->name}: {$palikaName} (no palika at position $idx)";
                $idx++;
                continue;
            }
            $matchedPalika = $dbPalikas[$idx];

            Ward::where('palika_id', $matchedPalika->id)->delete();
            foreach ($wards as $wardNum) {
                Ward::create([
                    'palika_id' => $matchedPalika->id,
                    'ward_number' => (int)$wardNum,
                    'name' => "Ward No. {$wardNum}",
                ]);
                $totalWards++;
            }
            $matchedPalikas++;
            $idx++;
        }
    }
}

echo "\n=== Summary ===\n";
echo "Matched palikas: $matchedPalikas\n";
echo "Total wards created: $totalWards\n";

if (count($unmatched) > 0) {
    echo "\nUnmatched entries:\n";
    foreach ($unmatched as $u) echo "  $u\n";
}
