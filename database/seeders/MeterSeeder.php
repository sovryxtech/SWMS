<?php

namespace Database\Seeders;

use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use Illuminate\Database\Seeder;

class MeterSeeder extends Seeder
{
    public function run(): void
    {
        $consumers = Consumer::all();

        if ($consumers->isEmpty()) {
            return;
        }

        $meterTypes = ['analog', 'digital', 'smart'];
        $statuses   = ['active', 'active', 'active', 'active', 'inactive', 'faulty'];

        $meters = [];
        $counter = 1;

        foreach ($consumers as $consumer) {
            $initialReading = rand(0, 500);
            $currentReading = $initialReading + rand(100, 2000);
            $type           = $meterTypes[array_rand($meterTypes)];
            $status         = $consumer->connection_status === 'inactive' ? 'inactive' : $statuses[array_rand($statuses)];

            $meters[] = [
                'meter_number'         => sprintf('MTR-%05d', $counter),
                'consumer_id'          => $consumer->id,
                'meter_type'           => $type,
                'initial_reading'      => $initialReading,
                'current_reading'      => $currentReading,
                'installation_date'    => $consumer->connection_date ?? now()->subYear()->toDateString(),
                'last_reading_date'    => now()->subDays(rand(1, 30))->toDateString(),
                'status'               => $status,
                'location_description' => $consumer->address,
                'province_id'          => $consumer->province_id,
                'district_id'          => $consumer->district_id,
                'palika_id'            => $consumer->palika_id,
                'ward_no'              => $consumer->ward_no,
                'ward_id'              => $consumer->ward_id,
                'ward_name'            => $consumer->ward_name,
            ];
            $counter++;
        }

        foreach ($meters as $meter) {
            Meter::updateOrCreate(
                ['meter_number' => $meter['meter_number']],
                $meter,
            );
        }
    }
}
