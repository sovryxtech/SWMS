<?php

use Illuminate\Support\Facades\Route;
use App\Modules\Auth\Controllers\AuthController;
use App\Modules\Consumer\Controllers\ConsumerController;
use App\Modules\Billing\Controllers\BillController;
use App\Modules\Billing\Controllers\PaymentController;
use App\Modules\MeterReading\Controllers\MeterReadingController;
use App\Modules\MeterReading\Controllers\MetersController;
use App\Modules\Complaint\Controllers\ComplaintController;
use App\Modules\Employee\Controllers\EmployeeController;
use App\Modules\Inventory\Controllers\InventoryController;
use App\Modules\Inventory\Controllers\AssetController;
use App\Modules\GIS\Controllers\GISController;
use App\Modules\Dashboard\Controllers\DashboardController;
use App\Modules\CitizenPortal\Controllers\CitizenPortalController;
use App\Modules\Report\Controllers\ReportController;
use App\Modules\Settings\Controllers\SettingsController;

// Public routes
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
});

// Citizen portal (public with consumer_code-based access)
Route::prefix('citizen')->group(function () {
    Route::post('lookup', [CitizenPortalController::class, 'getConsumerByCode']);
    Route::post('bills', [CitizenPortalController::class, 'getBills']);
    Route::post('complaints', [CitizenPortalController::class, 'submitComplaint']);
});

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Profile
    Route::prefix('auth')->group(function () {
        Route::get('profile', [AuthController::class, 'profile']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::put('profile', [AuthController::class, 'updateProfile']);
    });

    // Dashboard
    Route::get('dashboard/summary', [DashboardController::class, 'summary']);
    Route::get('dashboard/monthly-revenue', [DashboardController::class, 'monthlyRevenue']);
    Route::get('dashboard/recent-bills', [DashboardController::class, 'recentBills']);
    Route::get('dashboard/collection-efficiency', [DashboardController::class, 'collectionEfficiency']);

    // Consumers
    Route::get('consumers/stats', [ConsumerController::class, 'stats']);
    Route::get('consumers-search', [ConsumerController::class, 'search']);
    Route::apiResource('consumers', ConsumerController::class);

    // Billing
    Route::apiResource('bills', BillController::class)->except(['store', 'update']);
    Route::post('bills/generate', [BillController::class, 'generate']);
    Route::get('bills-overdue', [BillController::class, 'overdue']);

    // Payments
    Route::get('payments', [PaymentController::class, 'index']);
    Route::post('payments/process', [PaymentController::class, 'process']);

    // Meters
    Route::get('meters/stats', [MetersController::class, 'stats']);
    Route::apiResource('meters', MetersController::class);

    // Meter Readings
    Route::get('meter-readings', [MeterReadingController::class, 'index']);
    Route::post('meter-readings', [MeterReadingController::class, 'store']);
    Route::post('meter-readings/sync', [MeterReadingController::class, 'sync']);

    // Complaints
    Route::apiResource('complaints', ComplaintController::class)->except(['update']);
    Route::put('complaints/{complaint}/assign', [ComplaintController::class, 'assign']);
    Route::put('complaints/{complaint}/resolve', [ComplaintController::class, 'resolve']);
    Route::put('complaints/{complaint}/close', [ComplaintController::class, 'close']);

    // Employees
    Route::get('employees', [EmployeeController::class, 'index']);
    Route::post('employees', [EmployeeController::class, 'store']);
    Route::put('employees/{user}', [EmployeeController::class, 'update']);

    // Inventory
    Route::apiResource('inventory', InventoryController::class);

    // Assets
    Route::apiResource('assets', AssetController::class);

    // GIS
    Route::get('map-data', [GISController::class, 'getMapData']);
    Route::put('consumers/{consumer}/location', [GISController::class, 'updateConsumerLocation']);

    // Reports
    Route::get('reports/daily-collection', [ReportController::class, 'dailyCollection']);
    Route::get('reports/monthly-revenue', [ReportController::class, 'monthlyRevenue']);
    Route::get('reports/outstanding', [ReportController::class, 'outstandingReport']);
    Route::get('reports/consumers', [ReportController::class, 'consumerReport']);
    Route::get('reports/complaints', [ReportController::class, 'complaintReport']);

        // Settings
    Route::apiResource('settings', SettingsController::class);
    Route::get('settings/key/{key}', [SettingsController::class, 'getByKey'])->where('key', '.*');
    Route::put('settings/key/{key}', [SettingsController::class, 'updateByKey'])->where('key', '.*');

    // Locations
    Route::prefix('locations')->group(function () {
        Route::get('provinces', [\App\Modules\Location\Controllers\LocationController::class, 'provinces']);
        Route::get('districts', [\App\Modules\Location\Controllers\LocationController::class, 'districts']);
        Route::get('palikas', [\App\Modules\Location\Controllers\LocationController::class, 'palikas']);
        Route::get('wards', [\App\Modules\Location\Controllers\LocationController::class, 'wards']);
        Route::get('all', [\App\Modules\Location\Controllers\LocationController::class, 'all']);
    });
});
