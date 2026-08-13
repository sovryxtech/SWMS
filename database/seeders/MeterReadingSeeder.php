<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Billing\Models\Tariff;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MeterReadingSeeder extends Seeder
{
    public function run(): void
    {
        $reader = User::where('role', 'meter_reader')->first();
        if (!$reader) {
            return;
        }

        $meters = Meter::with('consumer')->get();
        if ($meters->isEmpty()) {
            return;
        }

        $readingTypes = ['manual', 'manual', 'manual', 'smart', 'estimated'];
        $sources      = ['pos', 'pos', 'mobile', 'manual'];

        $batch = [];

        foreach ($meters as $meter) {
            if ($meter->status === 'inactive') {
                continue;
            }

            $numReadings   = rand(3, 8);
            $prevReading   = (float) $meter->initial_reading;
            $baseDate      = $meter->installation_date
                ? \Carbon\Carbon::parse($meter->installation_date)
                : now()->subMonths($numReadings);

            for ($i = 0; $i < $numReadings; $i++) {
                $readingDate = $baseDate->copy()->addMonths($i + 1);
                if ($readingDate->isFuture()) {
                    break 2;
                }

                $consumption   = rand(3, 25) + (rand(0, 99) / 100);
                $currentReading = round($prevReading + $consumption, 3);

                $batch[] = [
                    'meter_id'         => $meter->id,
                    'consumer_id'      => $meter->consumer_id,
                    'reader_id'        => $reader->id,
                    'previous_reading' => $prevReading,
                    'current_reading'  => $currentReading,
                    'consumption'      => $consumption,
                    'reading_date'     => $readingDate->toDateString(),
                    'reading_type'     => $readingTypes[array_rand($readingTypes)],
                    'latitude'         => $meter->consumer?->latitude ? (float) $meter->consumer->latitude + (rand(-5, 5) / 1000) : null,
                    'longitude'        => $meter->consumer?->longitude ? (float) $meter->consumer->longitude + (rand(-5, 5) / 1000) : null,
                    'is_synced'        => (bool) rand(0, 1),
                    'synced_at'        => now()->toDateTimeString(),
                    'source'           => $sources[array_rand($sources)],
                    'notes'            => $i === 0 ? 'Initial reading recorded' : null,
                    'created_at'       => $readingDate->toDateTimeString(),
                    'updated_at'       => $readingDate->toDateTimeString(),
                ];

                $prevReading = $currentReading;
            }
        }

        // Insert in chunks to avoid memory issues
        foreach (array_chunk($batch, 100) as $chunk) {
            DB::table('meter_readings')->insert($chunk);
        }
    }
}
