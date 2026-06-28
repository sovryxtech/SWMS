<?php

namespace App\Services;

class RomanToNepali
{
    protected array $mapping = [];

    protected array $suggestionMap = [];

    public function __construct()
    {
        $this->mapping = [
            'a' => 'अ', 'aa' => 'आ', 'A' => 'आ',
            'i' => 'इ', 'ii' => 'ई', 'I' => 'ई',
            'u' => 'उ', 'uu' => 'ऊ', 'U' => 'ऊ',
            'e' => 'ए', 'E' => 'ए',
            'o' => 'ओ', 'O' => 'ओ',
            'ai' => 'ऐ',
            'au' => 'औ',
            'ka' => 'क', 'kha' => 'ख', 'ga' => 'ग', 'gha' => 'घ', 'gna' => 'ङ',
            'cha' => 'च', 'chha' => 'छ', 'ja' => 'ज', 'jha' => 'झ', 'yna' => 'ञ',
            'ta' => 'ट', 'tha' => 'ठ', 'da' => 'ड', 'dha' => 'ढ', 'nna' => 'ण',
            'ta' => 'त', 'tha' => 'थ', 'da' => 'द', 'dha' => 'ध', 'na' => 'न',
            'pa' => 'प', 'pha' => 'फ', 'ba' => 'ब', 'bha' => 'भ', 'ma' => 'म',
            'ya' => 'य', 'ra' => 'र', 'la' => 'ल', 'wa' => 'व',
            'sha' => 'श', 'ssa' => 'ष', 'sa' => 'स', 'ha' => 'ह',
            'ksha' => 'क्ष', 'tra' => 'त्र', 'gya' => 'ज्ञ',
            'ka' => 'क', 'ki' => 'कि', 'ku' => 'कु', 'ke' => 'के', 'ko' => 'को',
            'kam' => 'कं', 'kah' => 'कः',
            'ri' => 'ऋ',
            'anga' => 'ं', 'ah' => 'ः',
            'ttha' => 'ठ',
            'ddha' => 'ढ',
            'dha' => 'ध',
            'dhya' => 'ध्य',
            '0' => '०', '1' => '१', '2' => '२', '3' => '३', '4' => '४',
            '5' => '५', '6' => '६', '7' => '७', '8' => '८', '9' => '९',
        ];

        $this->suggestionMap = [
            'ram' => ['राम'],
            'ram' => ['राम'],
            'hari' => ['हरि'],
            'shyam' => ['श्याम'],
            'kumar' => ['कुमार'],
            'prasad' => ['प्रसाद'],
            'bahadur' => ['बहादुर'],
            'kathmandu' => ['काठमाडौं'],
            'lalitpur' => ['ललितपुर'],
            'bhaktapur' => ['भक्तपुर'],
            'pokhara' => ['पोखरा'],
            'sundarijal' => ['सुन्दरीजल'],
            'nepal' => ['नेपाल'],
            'pani' => ['पानी'],
            'pani' => ['पानी'],
            'ghar' => ['घर'],
            'bato' => ['बाटो'],
            'sadak' => ['सडक'],
            'sarkar' => ['सरकार'],
            'karyalaya' => ['कार्यालय'],
            'prabidhik' => ['प्राविधिक'],
            'sahayak' => ['सहायक'],
            'samiti' => ['समिति'],
            'bibhag' => ['विभाग'],
            'nagar' => ['नगर'],
            'gaun' => ['गाउँ'],
            'palika' => ['पालिका'],
            'wada' => ['वडा'],
            'pramukh' => ['प्रमुख'],
            'adhikrit' => ['अधिकृत'],
            'karmachari' => ['कर्मचारी'],
            'prabidh' => ['प्राविधिक'],
            'saharsa' => ['सहर्ष'],
        ];
    }

    public function convert(string $text): string
    {
        $text = trim($text);
        if (empty($text)) {
            return '';
        }

        // Check if text is already in Nepali (Devanagari)
        if (preg_match('/[\x{0900}-\x{097F}]/u', $text)) {
            return $text;
        }

        $words = preg_split('/\s+/', $text);
        $result = [];

        foreach ($words as $word) {
            $result[] = $this->convertWord($word);
        }

        return implode(' ', $result);
    }

    protected function convertWord(string $word): string
    {
        $word = strtolower($word);
        $len = strlen($word);
        $nepali = '';
        $i = 0;

        // Try whole-word matches first
        if (isset($this->suggestionMap[$word])) {
            return $this->suggestionMap[$word][0];
        }

        // Character-by-character conversion
        while ($i < $len) {
            $matched = false;

            // Try 4-char match
            if ($i + 4 <= $len) {
                $sub = substr($word, $i, 4);
                if (isset($this->mapping[$sub])) {
                    $nepali .= $this->mapping[$sub];
                    $i += 4;
                    $matched = true;
                    continue;
                }
            }

            // Try 3-char match
            if ($i + 3 <= $len) {
                $sub = substr($word, $i, 3);
                if (isset($this->mapping[$sub])) {
                    $nepali .= $this->mapping[$sub];
                    $i += 3;
                    $matched = true;
                    continue;
                }
            }

            // Try 2-char match
            if ($i + 2 <= $len) {
                $sub = substr($word, $i, 2);
                if (isset($this->mapping[$sub])) {
                    $nepali .= $this->mapping[$sub];
                    $i += 2;
                    $matched = true;
                    continue;
                }
            }

            // Try 1-char match
            $char = $word[$i];
            if (isset($this->mapping[$char])) {
                $nepali .= $this->mapping[$char];
                $i++;
                continue;
            }

            // If it's a consonant followed by a vowel modifier
            if (preg_match('/[bcdfghjklmnpqrstvwxyz]/', $char)) {
                $nepali .= $char;
            } else {
                $nepali .= $char;
            }
            $i++;
        }

        return $nepali;
    }

    public function suggest(string $query): array
    {
        $query = strtolower(trim($query));
        if (empty($query)) {
            return [];
        }

        $suggestions = [];

        // Check if already Nepali
        if (preg_match('/[\x{0900}-\x{097F}]/u', $query)) {
            return [[
                'nepali' => $query,
                'roman' => $query,
                'type' => 'exact',
            ]];
        }

        foreach ($this->suggestionMap as $key => $values) {
            if (strpos($key, $query) === 0 || strpos($key, $query) !== false) {
                foreach ($values as $nepaliValue) {
                    $suggestions[] = [
                        'nepali' => $nepaliValue,
                        'roman' => $key,
                        'type' => 'common',
                    ];
                }
            }
        }

        // Always include converted version
        $converted = $this->convert($query);
        if (!empty($converted)) {
            array_unshift($suggestions, [
                'nepali' => $converted,
                'roman' => $query,
                'type' => 'converted',
            ]);
        }

        return array_slice($suggestions, 0, 8);
    }
}
