<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Database\Seeder;

class ComplaintSeeder extends Seeder
{
    public function run(): void
    {
        $technician = User::where('role', 'technician')->first();
        $admin      = User::where('role', 'super_admin')->first()
            ?? User::where('role', 'admin')->first();

        $consumers = Consumer::all();
        if ($consumers->isEmpty()) {
            return;
        }

        $complaints = [
            [
                'subject'    => 'Water leakage near main pipe',
                'subject_ne' => 'मुख्य पाइप नजिक पानी चुहावट',
                'description'=> 'There is a significant water leakage near the main distribution pipe in our area. Water is wasting and the road is getting muddy.',
                'description_ne' => 'हाम्रो क्षेत्रमा मुख्य वितरण पाइप नजिक ठूलो पानी चुहावट छ। पानी बर्बाद हुँदैछ र सडक चिप्लो भइरहेको छ।',
                'category'  => 'leakage',
                'priority'  => 'high',
                'status'    => 'resolved',
            ],
            [
                'subject'    => 'Low water pressure in morning',
                'subject_ne' => 'बिहान पानीको चाप कम',
                'description'=> 'Water pressure is very low during morning hours (6-9 AM). It becomes difficult to fill overhead tank.',
                'description_ne' => 'बिहान (६-९ बजे) पानीको चाप धेरै कम छ। माथिल्लो ट्यांक भर्न कठिन हुन्छ।',
                'category'  => 'pressure',
                'priority'  => 'medium',
                'status'    => 'in_progress',
            ],
            [
                'subject'    => 'No water supply for 3 days',
                'subject_ne' => '३ दिनदेखि पानी आपूर्ति छैन',
                'description'=> 'There has been no water supply in our area for the past 3 days. Please look into this urgently.',
                'description_ne' => 'हाम्रो क्षेत्रमा पछिल्लो ३ दिनदेखि पानी आपूर्ति छैन। कृपया यसलाई तत्काल हेर्नुहोस्।',
                'category'  => 'no_supply',
                'priority'  => 'critical',
                'status'    => 'open',
            ],
            [
                'subject'    => 'Dirty water coming from tap',
                'subject_ne' => 'ट्याबबाट मैलो पानी आइरहेको छ',
                'description'=> 'The water coming from the tap is brownish and dirty. It is not safe for drinking.',
                'description_ne' => 'ट्याबबाट आउने पानी हरियो र मैलो छ। यो पिउनको लागि सुरक्षित छैन।',
                'category'  => 'quality',
                'priority'  => 'high',
                'status'    => 'pending',
            ],
            [
                'subject'    => 'Meter not working properly',
                'subject_ne' => 'मिटरले सही काम गर्दैन',
                'description'=> 'My water meter is showing incorrect readings. It shows higher consumption than actual usage.',
                'description_ne' => 'मेरो पानी मिटरले गलत रिडिङ देखाइरहेको छ। वास्तविक प्रयोगभन्दा बढी खपत देखाउँछ।',
                'category'  => 'meter_issue',
                'priority'  => 'medium',
                'status'    => 'open',
            ],
            [
                'subject'    => 'Burst pipe on main road',
                'subject_ne' => 'मुख्य सडकमा पाइप फुटेको',
                'description'=> 'A pipe has burst on the main road causing flooding. Water is flowing onto the street and into nearby houses.',
                'description_ne' => 'मुख्य सडकमा पाइप फुटेर बाढी आएको छ। पानी सडक र नजिकका घरहरूमा बगिरहेको छ।',
                'category'  => 'leakage',
                'priority'  => 'critical',
                'status'    => 'in_progress',
            ],
            [
                'subject'    => 'Billing amount seems incorrect',
                'subject_ne' => 'बिलको रकम गलत देखिन्छ',
                'description'=> 'My water bill amount seems unusually high this month. I think there is an error in meter reading or calculation.',
                'description_ne' => 'मेरो पानी बिलको रकम यो महिना असामान्य रूपमा बढी छ। मिटर रिडिङ वा गणनामा गल्ती छ भन्ने लाग्छ।',
                'category'  => 'billing',
                'priority'  => 'low',
                'status'    => 'resolved',
            ],
            [
                'subject'    => 'Request for new connection',
                'subject_ne' => 'नयाँ कनेक्सनको लागि अनुरोध',
                'description'=> 'I would like to request a new water connection for my newly constructed house. Please guide me through the process.',
                'description_ne' => 'मैले नयाँ बनाएको घरको लागि नयाँ पानी कनेक्सनको अनुरोध गर्न चाहन्छु। कृपया प्रक्रियाबारे मार्गदर्शन गर्नुहोस्।',
                'category'  => 'new_connection',
                'priority'  => 'low',
                'status'    => 'open',
            ],
        ];

        foreach ($consumers->random(min(8, $consumers->count())) as $index => $consumer) {
            $data = $complaints[$index % count($complaints)];

            $assignedTo    = null;
            $assignedAt    = null;
            $resolvedAt    = null;
            $resolutionNotes = null;

            if ($data['status'] === 'in_progress' && $technician) {
                $assignedTo = $technician->id;
                $assignedAt = now()->subDays(rand(1, 5))->toDateTimeString();
            } elseif ($data['status'] === 'resolved') {
                $assignedTo = $technician?->id;
                $assignedAt = now()->subDays(rand(6, 10))->toDateTimeString();
                $resolvedAt = now()->subDays(rand(1, 5))->toDateTimeString();
                $resolutionNotes = 'Issue has been resolved. Pipeline repaired/replaced.';
            }

            Complaint::create([
                'ticket_number'     => 'CMP-' . str_pad($index + 1, 5, '0', STR_PAD_LEFT),
                'consumer_id'       => $consumer->id,
                'subject'           => $data['subject'],
                'subject_ne'        => $data['subject_ne'],
                'description'       => $data['description'],
                'description_ne'    => $data['description_ne'],
                'category'          => $data['category'],
                'priority'          => $data['priority'],
                'status'            => $data['status'],
                'assigned_to'       => $assignedTo,
                'assigned_at'       => $assignedAt,
                'resolved_at'       => $resolvedAt,
                'resolution_notes'  => $resolutionNotes,
                'province_id'       => $consumer->province_id,
                'district_id'       => $consumer->district_id,
                'palika_id'         => $consumer->palika_id,
                'ward_no'           => $consumer->ward_no,
                'ward_id'           => $consumer->ward_id,
                'ward_name'         => $consumer->ward_name,
                'created_by'        => $admin?->id ?? 1,
            ]);
        }
    }
}
