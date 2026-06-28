<?php

namespace App\Helpers;

class NepaliNumber
{
    protected static array $nepaliDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

    public static function convert(string|int|float|null $number): string
    {
        if ($number === null) {
            return '';
        }

        $numberStr = (string) $number;
        $result = '';

        for ($i = 0; $i < mb_strlen($numberStr); $i++) {
            $char = mb_substr($numberStr, $i, 1);
            if (ctype_digit($char)) {
                $result .= self::$nepaliDigits[(int) $char];
            } else {
                $result .= $char;
            }
        }

        return $result;
    }

    public static function convertEnglish(string $nepaliNumber): string
    {
        $englishDigits = range(0, 9);
        $nepaliDigits = self::$nepaliDigits;

        return str_replace($nepaliDigits, $englishDigits, $nepaliNumber);
    }
}
