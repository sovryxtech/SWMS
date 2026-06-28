<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Read locale from (in priority order):
     *  1. X-Locale header  (explicit override from frontend toggle)
     *  2. Accept-Language header
     *  3. Default: 'en'
     */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->header('X-Locale')
            ?? $request->header('Accept-Language', 'en');

        // Normalise known Nepali variants
        if (in_array($locale, ['ne', 'np', 'nep', 'ne-NP'])) {
            $locale = 'ne';
        }

        // Only allow en / ne; everything else falls back to en
        if (!in_array($locale, ['en', 'ne'])) {
            $locale = 'en';
        }

        app()->setLocale($locale);

        return $next($request);
    }
}
