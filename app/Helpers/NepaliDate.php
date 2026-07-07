<?php

namespace App\Helpers;

use Carbon\Carbon;

class NepaliDate
{
    protected static array $bsMonths = [
        'बैशाख', 'जेठ', 'असार', 'साउन',
        'भदौ', 'असोज', 'कार्तिक', 'मंसिर',
        'पुष', 'माघ', 'फागुन', 'चैत',
    ];

    protected static array $enMonths = [
        'Baisakh', 'Jestha', 'Asar', 'Shrawan',
        'Bhadra', 'Ashwin', 'Kartik', 'Mangsir',
        'Poush', 'Magh', 'Falgun', 'Chaitra',
    ];

    protected static array $nepaliDays = [
        'आइतबार', 'सोमबार', 'मङ्गलबार', 'बुधबार',
        'बिहिबार', 'शुक्रबार', 'शनिबार',
    ];

    protected static array $engDays = [
        'Sunday', 'Monday', 'Tuesday', 'Wednesday',
        'Thursday', 'Friday', 'Saturday',
    ];

    /**
     * Convert AD date to BS (Bikram Sambat).
     * Uses a lookup-based approach for years 2000-2090.
     */
    public static function toBS(string|Carbon $date): array
    {
        if (is_string($date)) {
            $date = Carbon::parse($date);
        }

        $adYear = (int) $date->format('Y');
        $adMonth = (int) $date->format('m');
        $adDay = (int) $date->format('d');

        $nepaliDate = self::convertADtoBS($adYear, $adMonth, $adDay);

        if (!$nepaliDate) {
            return [
                'year' => $adYear,
                'month' => $adMonth,
                'day' => $adDay,
                'month_name' => '',
                'day_name' => '',
                'formatted' => $date->format('Y-m-d'),
            ];
        }

        $monthName = self::$bsMonths[$nepaliDate['month'] - 1] ?? '';
        $dayIndex = (int) $date->format('w');
        $dayName = self::$nepaliDays[$dayIndex] ?? '';

        $formatted = "{$nepaliDate['year']} {$monthName} {$nepaliDate['day']}, {$dayName}";
        $shortFormatted = "{$nepaliDate['year']}-{$nepaliDate['month']}-{$nepaliDate['day']}";

        return [
            'year' => $nepaliDate['year'],
            'month' => $nepaliDate['month'],
            'day' => $nepaliDate['day'],
            'month_name' => $monthName,
            'day_name' => $dayName,
            'formatted' => $formatted,
            'short_formatted' => $shortFormatted,
        ];
    }

    /**
     * Format a date in BS for display
     */
    public static function format(string|Carbon $date, string $format = 'full'): string
    {
        $bs = self::toBS($date);

        return match ($format) {
            'short' => $bs['short_formatted'],
            'month_day' => $bs['month_name'] . ' ' . $bs['day'],
            'year_only' => (string) $bs['year'],
            default => $bs['formatted'],
        };
    }

    /**
     * Get Nepali month name
     */
    public static function getMonthName(int $month): string
    {
        return self::$bsMonths[$month - 1] ?? '';
    }

    /**
     * Get Nepali day name
     */
    public static function getDayName(int $dayIndex): string
    {
        return self::$nepaliDays[$dayIndex] ?? '';
    }

    /**
     * Convert AD to BS using lookup table for years 2000-2090
     */
    protected static function convertADtoBS(int $yy, int $mm, int $dd): ?array
    {
        $referenceDate = [
            'year' => 2000,
            'month' => 1,
            'day' => 1,
            'bs_year' => 2056,
            'bs_month' => 10,
            'bs_day' => 17,
            'day_of_week' => 3,
        ];

        $monthDays = [
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
            [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
            [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
            [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
        ];

        $bsYearIndex = $yy - 2000;

        if ($bsYearIndex < 0 || $bsYearIndex >= count($monthDays)) {
            return null;
        }

        $daysFromRef = self::daysBetween($referenceDate['year'], $referenceDate['month'], $referenceDate['day'], $yy, $mm, $dd);

        $bsYear = $referenceDate['bs_year'];
        $bsMonth = $referenceDate['bs_month'];
        $bsDay = $referenceDate['bs_day'];

        $remainingDays = $daysFromRef;

        while ($remainingDays > 0) {
            $yearIndex = $bsYear - 2056;
            if ($yearIndex < 0 || $yearIndex >= count($monthDays)) {
                break;
            }
            $daysInMonth = $monthDays[$yearIndex][$bsMonth - 1];
            $daysLeft = $daysInMonth - $bsDay + 1;

            if ($remainingDays >= $daysLeft) {
                $remainingDays -= $daysLeft;
                $bsDay = 1;
                $bsMonth++;
                if ($bsMonth > 12) {
                    $bsMonth = 1;
                    $bsYear++;
                }
            } else {
                $bsDay += $remainingDays;
                $remainingDays = 0;
            }
        }

        return [
            'year' => $bsYear,
            'month' => $bsMonth,
            'day' => $bsDay,
        ];
    }

    protected static function daysBetween(int $y1, int $m1, int $d1, int $y2, int $m2, int $d2): int
    {
        $date1 = Carbon::create($y1, $m1, $d1);
        $date2 = Carbon::create($y2, $m2, $d2);

        return (int) $date1->diffInDays($date2, false);
    }
}
