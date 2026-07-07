<?php

namespace App\Helpers;

class Localization
{
    /**
     * Get the localized value of a bilingual field.
     * Returns English value by default or when 'en' is the current locale.
     * Returns Nepali value when 'ne' is the current locale.
     */
    public static function getLocalized(string $englishValue, ?string $nepaliValue, string $locale = null): string
    {
        $locale = $locale ?? app()->getLocale();

        if ($locale === 'ne' && !empty($nepaliValue)) {
            return $nepaliValue;
        }

        return $englishValue ?? '';
    }

    /**
     * Get the localized name from a model with name/name_ne fields
     */
    public static function getName(object $model, string $field = 'name'): string
    {
        $enField = $field;
        $neField = $field . '_ne';

        return self::getLocalized(
            $model->{$enField} ?? '',
            $model->{$neField} ?? null
        );
    }

    /**
     * Apply search across both English and Nepali fields
     */
    public static function applySearch($query, string $term, array $englishFields, array $nepaliFields = []): void
    {
        $query->where(function ($q) use ($term, $englishFields, $nepaliFields) {
            foreach ($englishFields as $field) {
                $q->orWhere($field, 'like', "%{$term}%");
            }
            foreach ($nepaliFields as $field) {
                $q->orWhere($field, 'like', "%{$term}%");
            }
        });
    }
}
