<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
| All non-API routes serve the React SPA. React Router handles client-side
| routing. The API is served separately via routes/api.php under /api/*.
*/

Route::get('/{any?}', function () {
    return view('app');
})->where('any', '.*');
