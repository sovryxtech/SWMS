<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\District;

// Check a few districts
$districts = ['Taplejung', 'Kathmandu', 'Morang', 'Kailali'];
foreach ($districts as $dName) {
    $d = District::where('name', $dName)->first();
    if (!$d) { echo "$dName: NOT FOUND\n"; continue; }
    echo "\n=== $dName ===\n";
    $palikas = Palika::where('district_id', $d->id)->pluck('name');
    foreach ($palikas as $p) {
        echo "  '$p'\n";
    }
}
