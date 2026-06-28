<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocaleController extends Controller
{
    public function setLocale(Request $request): JsonResponse
    {
        $request->validate(['locale' => 'required|in:en,ne']);

        app()->setLocale($request->locale);

        return response()->json([
            'success' => true,
            'message' => __('messages.locale_switched'),
            'data' => ['locale' => $request->locale],
        ]);
    }

    public function translations(Request $request): JsonResponse
    {
        $locale = $request->query('locale', app()->getLocale());

        if (!in_array($locale, ['en', 'ne'])) {
            $locale = 'en';
        }

        $path = resource_path("lang/{$locale}");

        if (!is_dir($path)) {
            return response()->json(['success' => false, 'message' => 'Locale not found'], 404);
        }

        $files = scandir($path);
        $translations = [];

        foreach ($files as $file) {
            if (pathinfo($file, PATHINFO_EXTENSION) === 'php') {
                $key = pathinfo($file, PATHINFO_FILENAME);
                $translations[$key] = require "{$path}/{$file}";
            }
        }

        return response()->json([
            'success' => true,
            'data' => $translations,
        ]);
    }

    public function transliterate(Request $request): JsonResponse
    {
        $request->validate(['text' => 'required|string']);

        $transliterator = new \App\Services\RomanToNepali();
        $nepali = $transliterator->convert($request->text);

        return response()->json([
            'success' => true,
            'data' => ['nepali' => $nepali],
        ]);
    }

    public function suggest(Request $request): JsonResponse
    {
        $request->validate(['query' => 'required|string|min:1']);

        $transliterator = new \App\Services\RomanToNepali();
        $suggestions = $transliterator->suggest($request->query);

        return response()->json([
            'success' => true,
            'data' => ['suggestions' => $suggestions],
        ]);
    }
}
