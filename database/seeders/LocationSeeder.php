<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LocationSeeder extends Seeder
{
    private array $suffixPatterns = [
        '/ rural municipality$/i',
        '/ sub-metropolitan city$/i',
        '/ sub-metropolitian city$/i',
        '/ metropolitan city$/i',
        '/ metropolitian city$/i',
        '/ municipality$/i',
        '/ sub-metropoltian city$/i',
    ];

    private array $provinceNe = [
        'Koshi Province' => 'कोशी प्रदेश',
        'Madesh Province' => 'मधेश प्रदेश',
        'Bagmati Province' => 'बागमती प्रदेश',
        'Gandaki Province' => 'गण्डकी प्रदेश',
        'Lumbini Province' => 'लुम्बिनी प्रदेश',
        'Karnali Province' => 'कर्णाली प्रदेश',
        'Sudurpaschim Province' => 'सुदूरपश्चिम प्रदेश',
    ];

    private array $districtNe = [
        'Taplejung' => 'ताप्लेजुङ', 'Panchthar' => 'पाँचथर', 'Ilam' => 'इलाम',
        'Jhapa' => 'झापा', 'Morang' => 'मोरङ', 'Sunsari' => 'सुनसरी',
        'Dhankuta' => 'धनकुटा', 'Terhathum' => 'तेह्रथुम', 'Sankhuwasabha' => 'सङ्खुवासभा',
        'Bhojpur' => 'भोजपुर', 'Solukhumbu' => 'सोलुखुम्बु', 'Okhaldhunga' => 'ओखलढुङ्गा',
        'Khotang' => 'खोटाङ', 'Udayapur' => 'उदयपुर',
        'Saptari' => 'सप्तरी', 'Siraha' => 'सिराहा', 'Dhanusa' => 'धनुषा',
        'Mahottari' => 'महोत्तरी', 'Sarlahi' => 'सर्लाही', 'Rautahat' => 'रौतहट',
        'Bara' => 'बारा', 'Parsa' => 'पर्सा',
        'Dolakha' => 'दोलखा', 'Sindhupalchok' => 'सिन्धुपाल्चोक', 'Rasuwa' => 'रसुवा',
        'Dhading' => 'धादिङ', 'Nuwakot' => 'नुवाकोट', 'Kathmandu' => 'काठमाडौं',
        'Bhaktapur' => 'भक्तपुर', 'Lalitpur' => 'ललितपुर', 'Kavrepalanchok' => 'काभ्रेपलाञ्चोक',
        'Sindhuli' => 'सिन्धुली', 'Ramechhap' => 'रामेछाप', 'Chitwan' => 'चितवन',
        'Makwanpur' => 'मकवानपुर',
        'Gorkha' => 'गोरखा', 'Kaski' => 'कास्की', 'Lamjung' => 'लमजुङ',
        'Syangja' => 'स्याङ्जा', 'Tanahu' => 'तनहुँ', 'Manag' => 'मनाङ',
        'Mustang' => 'मुस्ताङ', 'Myagdi' => 'म्याग्दी', 'Parbat' => 'पर्वत',
        'Baglung' => 'बागलुङ', 'Nawalparasi East' => 'नवलपरासी (बर्दघाट सुस्ता पूर्व)',
        'Rupandehi' => 'रूपन्देही', 'Kapilbastu' => 'कपिलवस्तु', 'Palpa' => 'पाल्पा',
        'Arghakhanchi' => 'अर्घाखाँची', 'Gulmi' => 'गुल्मी', 'Dang' => 'दाङ',
        'Pyuthan' => 'प्युठान', 'Rolpa' => 'रोल्पा', 'Rukum East' => 'पूर्वी रुकुम',
        'Banke' => 'बाँके', 'Bardiya' => 'बर्दिया',
        'Nawalparasi (Bardaghat Susta West)' => 'नवलपरासी (बर्दघाट सुस्ता पश्चिम)',
        'Salyan' => 'सल्यान', 'Dolpa' => 'डोल्पा', 'Mugu' => 'मुगु',
        'Jumla' => 'जुम्ला', 'Kalikot' => 'कालिकोट', 'Humla' => 'हुम्ला',
        'Jajarkot' => 'जाजरकोट', 'Dailekh' => 'दैलेख', 'Surkhet' => 'सुर्खेत',
        'Rukum West' => 'पश्चिमी रुकुम',
        'Bajura' => 'बाजुरा', 'Achham' => 'अछाम', 'Bajhang' => 'बझाङ',
        'Doti' => 'डोटी', 'Kailali' => 'कैलाली', 'Darchula' => 'दार्चुला',
        'Baitadi' => 'बैतडी', 'Dadeldhura' => 'डडेल्धुरा', 'Kanchanpur' => 'कञ्चनपुर',
    ];

    public function run(): void
    {
        $jsonPath = resource_path('js/data/nepal_locations.json');
        if (!file_exists($jsonPath)) {
            $this->command->error("nepal_locations.json not found at $jsonPath");
            return;
        }
        $data = json_decode(file_get_contents($jsonPath), true);
        if (!$data) {
            $this->command->error('Failed to parse nepal_locations.json');
            return;
        }

        // Load palika Nepali names
        $palikaNePath = resource_path('js/helpers/palikaNeNames.ts');
        $palikaNe = [];
        if (file_exists($palikaNePath)) {
            $content = file_get_contents($palikaNePath);
            preg_match_all("/\"([^\"]+)\":\s*\"([^\"]+)\"/", $content, $matches, PREG_SET_ORDER);
            foreach ($matches as $m) {
                $palikaNe[$m[1]] = $m[2];
            }
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        DB::table('wards')->truncate();
        DB::table('palikas')->truncate();
        DB::table('districts')->truncate();
        DB::table('provinces')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        $provinceId = 0;
        $districtId = 0;
        $palikaId = 0;
        $wardId = 0;

        $provinces = [];
        $districts = [];
        $palikas = [];
        $wards = [];

        foreach ($data as $provinceName => $districtsData) {
            $provinceId++;
            $provinces[] = [
                'id' => $provinceId,
                'name' => $provinceName,
                'name_np' => $this->provinceNe[$provinceName] ?? null,
                'code' => "P$provinceId",
                'created_at' => now(),
                'updated_at' => now(),
            ];

            foreach ($districtsData as $districtName => $palikasData) {
                $districtId++;
                $districts[] = [
                    'id' => $districtId,
                    'province_id' => $provinceId,
                    'name' => $districtName,
                    'name_np' => $this->districtNe[$districtName] ?? null,
                    'code' => 'D' . str_pad((string)$districtId, 2, '0', STR_PAD_LEFT),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];

                foreach ($palikasData as $palikaNameRaw => $wardNumbers) {
                    $palikaId++;
                    $trimmed = trim($palikaNameRaw);
                    $type = $this->parseType($trimmed);
                    $name = $this->stripEnglishSuffix($trimmed);
                    $palikas[] = [
                        'id' => $palikaId,
                        'district_id' => $districtId,
                        'name' => $name,
                        'name_np' => $palikaNe[$trimmed] ?? $name,
                        'type' => $type,
                        'code' => null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];

                    foreach ($wardNumbers as $wn) {
                        $wardId++;
                        $wards[] = [
                            'id' => $wardId,
                            'palika_id' => $palikaId,
                            'ward_number' => (int) $wn,
                            'name' => "Ward No. $wn",
                            'created_at' => now(),
                            'updated_at' => now(),
                        ];
                    }
                }
            }
        }

        DB::table('provinces')->insert($provinces);
        $this->command->info('Inserted ' . count($provinces) . ' provinces');

        DB::table('districts')->insert($districts);
        $this->command->info('Inserted ' . count($districts) . ' districts');

        foreach (array_chunk($palikas, 200) as $chunk) {
            DB::table('palikas')->insert($chunk);
        }
        $this->command->info('Inserted ' . count($palikas) . ' palikas');

        foreach (array_chunk($wards, 500) as $chunk) {
            DB::table('wards')->insert($chunk);
        }
        $this->command->info('Inserted ' . count($wards) . ' wards');
    }

    private function parseType(string $name): string
    {
        $lower = strtolower(trim($name));
        if (str_contains($lower, 'metropolitan') && !str_contains($lower, 'sub')) return 'metropolitan';
        if (str_contains($lower, 'sub')) return 'sub_metropolitan';
        if (str_contains($lower, 'rural')) return 'rural_municipality';
        if (str_contains($lower, 'municipality')) return 'municipality';
        return 'rural_municipality';
    }

    private function stripEnglishSuffix(string $name): string
    {
        $base = trim($name);
        foreach ($this->suffixPatterns as $pattern) {
            $stripped = preg_replace($pattern, '', $base);
            if ($stripped !== $base) return trim($stripped);
        }
        return $base;
    }
}
