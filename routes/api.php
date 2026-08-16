<?php

use Illuminate\Support\Facades\Route;
use App\Modules\Auth\Controllers\AuthController;
use App\Modules\Consumer\Controllers\ConsumerController;
use App\Modules\Billing\Controllers\BillController;
use App\Modules\Billing\Controllers\PaymentController;
use App\Modules\MeterReading\Controllers\MeterReadingController;
use App\Modules\MeterReading\Controllers\MetersController;
use App\Modules\Complaint\Controllers\ComplaintController;
use App\Modules\Support\Controllers\SupportTicketController;
use App\Modules\Employee\Controllers\EmployeeController;
use App\Modules\Inventory\Controllers\InventoryController;
use App\Modules\Inventory\Controllers\AssetController;
use App\Modules\GIS\Controllers\GISController;
use App\Modules\Dashboard\Controllers\DashboardController;
use App\Modules\MeterReader\Controllers\MeterReaderController;
use App\Modules\CitizenPortal\Controllers\CitizenPortalController;
use App\Modules\Report\Controllers\ReportController;
use App\Modules\Report\Controllers\ReportManageController;
use App\Modules\Platform\Controllers\PlatformController;
use App\Modules\Settings\Controllers\SettingsController;
use App\Modules\Settings\Controllers\OrganizationWebsiteController;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Notification\NotificationController;
use App\Modules\Auth\Controllers\ConsumerRegistrationController;

// ──────────────────────────────────────────────────────────────
// PUBLIC ROUTES (no authentication required)
// ──────────────────────────────────────────────────────────────

Route::prefix('locale')->group(function () {
    Route::post('set', [\App\Http\Controllers\Api\LocaleController::class, 'setLocale']);
    Route::get('translations', [\App\Http\Controllers\Api\LocaleController::class, 'translations']);
    Route::post('transliterate', [\App\Http\Controllers\Api\LocaleController::class, 'transliterate']);
    Route::get('suggest', [\App\Http\Controllers\Api\LocaleController::class, 'suggest']);
});

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    Route::post('forgot-password', [ForgotPasswordController::class, 'sendResetLink']);
    Route::post('reset-password', [ForgotPasswordController::class, 'resetPassword']);
    Route::post('verify-reset-token', [ForgotPasswordController::class, 'verifyToken']);
});

// Citizen public lookup (no auth — consumer_code based)
Route::prefix('citizen')->group(function () {
    Route::post('lookup', [CitizenPortalController::class, 'getConsumerByCode']);
    Route::post('bills', [CitizenPortalController::class, 'getBills']);
    Route::post('complaints', [CitizenPortalController::class, 'submitComplaint']);
});

// QR Payment (public - no auth required)
Route::prefix('qr-payment')->group(function () {
    Route::get('bill/{qrToken}', [\App\Modules\Billing\Controllers\QRPaymentController::class, 'getBillByQrToken']);
    Route::post('auto-login/{qrToken}', [\App\Modules\Billing\Controllers\QRPaymentController::class, 'autoLoginByQrToken']);
    Route::post('pay/{qrToken}', [\App\Modules\Billing\Controllers\QRPaymentController::class, 'processQrPayment']);
});

Route::post('register-consumer', [ConsumerRegistrationController::class, 'register']);

Route::get('portal/public', [OrganizationWebsiteController::class, 'publicBundle']);

// Global SaaS website (public)
Route::get('global-website/public', [\App\Modules\Platform\Controllers\GlobalWebsiteController::class, 'publicBundle']);

// ──────────────────────────────────────────────────────────────
// AUTHENTICATED — SHARED (any role)
// Profile, logout, two-factor, notifications
// ──────────────────────────────────────────────────────────────

Route::middleware(['auth:sanctum', 'tenant'])->group(function () {

    // Profile & auth
    Route::prefix('auth')->group(function () {
        Route::get('profile', [AuthController::class, 'profile']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::put('profile', [AuthController::class, 'updateProfile']);
        Route::get('two-factor/status', [AuthController::class, 'twoFactorStatus']);
        Route::post('two-factor/setup', [AuthController::class, 'twoFactorSetup']);
        Route::post('two-factor/enable', [AuthController::class, 'twoFactorEnable']);
        Route::post('two-factor/disable', [AuthController::class, 'twoFactorDisable']);
    });

    // Notifications
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('unread-count', [NotificationController::class, 'unreadCount']);
        Route::post('mark-all-read', [NotificationController::class, 'markAllAsRead']);
        Route::post('{notification}/read', [NotificationController::class, 'markAsRead'])->whereNumber('notification');
        Route::delete('{notification}', [NotificationController::class, 'destroy'])->whereNumber('notification');
    });

    // Locations (any authenticated user)
    Route::prefix('locations')->group(function () {
        Route::get('provinces', [\App\Modules\Location\Controllers\LocationController::class, 'provinces']);
        Route::get('districts', [\App\Modules\Location\Controllers\LocationController::class, 'districts']);
        Route::get('palikas', [\App\Modules\Location\Controllers\LocationController::class, 'palikas']);
        Route::get('wards', [\App\Modules\Location\Controllers\LocationController::class, 'wards']);
        Route::get('all', [\App\Modules\Location\Controllers\LocationController::class, 'all']);
    });

    // ──────────────────────────────────────────────────────────
    // CITIZEN ONLY
    // ──────────────────────────────────────────────────────────

    Route::middleware('citizen')->group(function () {
        Route::get('citizen/dashboard', [CitizenPortalController::class, 'dashboard']);
        Route::get('citizen/connection', [CitizenPortalController::class, 'getConnection']);
        Route::get('citizen/bills', [CitizenPortalController::class, 'getMyBills']);
        Route::get('citizen/bills/{id}', [CitizenPortalController::class, 'getMyBill']);
        Route::get('citizen/payments', [CitizenPortalController::class, 'getMyPayments']);
        Route::post('citizen/payments', [CitizenPortalController::class, 'recordPayment']);
        Route::get('citizen/complaints', [CitizenPortalController::class, 'getMyComplaints']);
        Route::get('citizen/complaints/{id}', [CitizenPortalController::class, 'getMyComplaint']);
        Route::post('citizen/complaints', [CitizenPortalController::class, 'fileComplaint']);
        Route::put('citizen/profile', [CitizenPortalController::class, 'updateProfile']);
    });

    // ──────────────────────────────────────────────────────────
    // METER READER ONLY
    // ──────────────────────────────────────────────────────────

    Route::middleware('meter_reader')->group(function () {
        Route::prefix('meter-reader')->group(function () {
            Route::get('dashboard', [MeterReaderController::class, 'dashboard']);
            Route::get('consumers', [MeterReaderController::class, 'consumers']);
            Route::get('pending-count', [MeterReaderController::class, 'pendingCount']);
            Route::get('tasks', [MeterReaderController::class, 'tasks']);
            Route::get('sync-status', [MeterReaderController::class, 'syncStatus']);
            Route::post('sync-readings', [MeterReaderController::class, 'syncReadings']);
            Route::get('offline-consumers', [MeterReaderController::class, 'offlineConsumers']);
            Route::get('offline-status', [MeterReaderController::class, 'offlineStatus']);
            Route::get('last-sync', [MeterReaderController::class, 'lastOfflineSync']);
            Route::post('offline-sync', [MeterReaderController::class, 'offlineSyncReadings']);
        });
        
        // Meter Readings (meter reader can create readings)
        Route::post('meter-readings', [MeterReadingController::class, 'store']);
        Route::get('meter-readings', [MeterReadingController::class, 'index']);
        
        // Bill generation (meter reader can generate bills after taking readings)
        Route::post('bills/generate', [BillController::class, 'generate']);
        Route::get('bills/{bill}', [BillController::class, 'show']);
        
        // Payment processing (meter reader can collect payments in the field)
        Route::post('payments/process', [PaymentController::class, 'process']);
    });

    // ──────────────────────────────────────────────────────────
    // SUPER ADMIN ONLY
    // Platform management, organizations, plans, subscriptions,
    // announcements, settings, payment gateways, global website
    // ──────────────────────────────────────────────────────────

    Route::middleware('super_admin')->group(function () {

        // Platform stats & audit
        Route::prefix('platform')->group(function () {
            Route::get('stats', [PlatformController::class, 'stats']);
            Route::get('audit-logs', [PlatformController::class, 'auditLogs']);
        });

        // Organizations
        Route::get('organizations', [PlatformController::class, 'organizations']);
        Route::post('organizations', [PlatformController::class, 'storeOrganization']);
        Route::get('organizations/{organization}', [PlatformController::class, 'showOrganization']);
        Route::put('organizations/{organization}', [PlatformController::class, 'updateOrganization']);
        Route::delete('organizations/{organization}', [PlatformController::class, 'destroyOrganization']);

        // Plans
        Route::get('plans', [PlatformController::class, 'plans']);
        Route::post('plans', [PlatformController::class, 'storePlan']);
        Route::put('plans/{plan}', [PlatformController::class, 'updatePlan']);
        Route::delete('plans/{plan}', [PlatformController::class, 'destroyPlan']);

        // Subscriptions
        Route::get('subscriptions', [PlatformController::class, 'subscriptions']);
        Route::post('subscriptions', [PlatformController::class, 'storeSubscription']);
        Route::put('subscriptions/{subscription}', [PlatformController::class, 'updateSubscription']);
        Route::delete('subscriptions/{subscription}', [PlatformController::class, 'destroySubscription']);

        // Announcements
        Route::get('announcements', [PlatformController::class, 'announcements']);
        Route::post('announcements', [PlatformController::class, 'storeAnnouncement']);
        Route::put('announcements/{announcement}', [PlatformController::class, 'updateAnnouncement']);
        Route::delete('announcements/{announcement}', [PlatformController::class, 'destroyAnnouncement']);

        // Platform settings
        Route::get('platform-settings', [PlatformController::class, 'settings']);
        Route::get('platform-settings/key/{key}', [PlatformController::class, 'settingByKey']);
        Route::put('platform-settings', [PlatformController::class, 'saveSettings']);

        // Platform payment gateways
        Route::get('platform-payment-gateways', [PlatformController::class, 'gateways']);
        Route::post('platform-payment-gateways', [PlatformController::class, 'storeGateway']);
        Route::put('platform-payment-gateways/{gateway}', [PlatformController::class, 'updateGateway']);
        Route::delete('platform-payment-gateways/{gateway}', [PlatformController::class, 'destroyGateway']);

        // Global SaaS website management
        Route::prefix('super-admin/global-website')->group(function () {
            $gwc = \App\Modules\Platform\Controllers\GlobalWebsiteController::class;
            Route::get('/', [$gwc, 'show']);
            Route::put('/', [$gwc, 'update']);
            Route::post('upload', [$gwc, 'uploadFile']);

            Route::get('testimonials', [$gwc, 'indexTestimonials']);
            Route::post('testimonials', [$gwc, 'storeTestimonial']);
            Route::put('testimonials/{id}', [$gwc, 'updateTestimonial']);
            Route::delete('testimonials/{id}', [$gwc, 'destroyTestimonial']);

            Route::get('faqs', [$gwc, 'indexFaqs']);
            Route::post('faqs', [$gwc, 'storeFaq']);
            Route::put('faqs/{id}', [$gwc, 'updateFaq']);
            Route::delete('faqs/{id}', [$gwc, 'destroyFaq']);

            Route::get('sections', [$gwc, 'indexSections']);
            Route::put('sections/{key}', [$gwc, 'updateSection']);
        });
    });

    // ──────────────────────────────────────────────────────────
    // ADMIN PORTAL (admin, billing_staff, accountant, technician)
    // Dashboard, consumers, billing, payments, meters, readings,
    // complaints, employees, inventory, assets, GIS, reports,
    // settings, portal management
    // ──────────────────────────────────────────────────────────

    Route::middleware('admin')->group(function () {

        // Dashboard
        Route::get('dashboard/summary', [DashboardController::class, 'summary']);
        Route::get('dashboard/monthly-revenue', [DashboardController::class, 'monthlyRevenue']);
        Route::get('dashboard/recent-bills', [DashboardController::class, 'recentBills']);
        Route::get('dashboard/collection-efficiency', [DashboardController::class, 'collectionEfficiency']);
        Route::get('dashboard/payment-verification', [DashboardController::class, 'paymentVerification']);
        Route::get('dashboard/new-consumers', [DashboardController::class, 'newConsumers']);
        Route::get('dashboard/notifications', [DashboardController::class, 'notifications']);

        // Consumers
        Route::get('consumers/stats', [ConsumerController::class, 'stats']);
        Route::get('consumers/verification-stats', [ConsumerController::class, 'verificationStats']);
        Route::patch('consumers/{consumer}/verify', [ConsumerController::class, 'verify']);
        Route::patch('consumers/{consumer}/reject', [ConsumerController::class, 'reject']);
        Route::get('consumers-search', [ConsumerController::class, 'search']);
        Route::post('consumers/verify-link', [ConsumerController::class, 'verifyLink']);
        Route::apiResource('consumers', ConsumerController::class);

        // Billing
        Route::get('bills/stats', [BillController::class, 'stats']);
        Route::get('bills-overdue', [BillController::class, 'overdue']);
        Route::apiResource('bills', BillController::class)->except(['store', 'update']);
        Route::post('bills/generate', [BillController::class, 'generate']);
        
        // QR Code management for bills (admin only)
        Route::post('bills/{bill}/qr-generate', [\App\Modules\Billing\Controllers\QRPaymentController::class, 'generateQrToken']);
        Route::get('bills/{bill}/qr-code', [\App\Modules\Billing\Controllers\QRPaymentController::class, 'getQrCode']);

        // Payments
        Route::get('payments', [PaymentController::class, 'index']);
        Route::get('payments/stats', [PaymentController::class, 'stats']);
        Route::post('payments/process', [PaymentController::class, 'process']);
        Route::patch('payments/{payment}/verify', [PaymentController::class, 'verify']);
        Route::patch('payments/{payment}/reject', [PaymentController::class, 'reject']);
        Route::patch('payments/{payment}/request-info', [PaymentController::class, 'requestInfo']);

        // Meters
        Route::get('meters/stats', [MetersController::class, 'stats']);
        Route::apiResource('meters', MetersController::class);

        // Meter Readings
        Route::get('meter-readings', [MeterReadingController::class, 'index']);
        Route::post('meter-readings', [MeterReadingController::class, 'store']);
        Route::post('meter-readings/sync', [MeterReadingController::class, 'sync']);

        // Complaints
        Route::get('complaints/stats', [ComplaintController::class, 'stats']);
        Route::apiResource('complaints', ComplaintController::class)->except(['update']);
        Route::put('complaints/{complaint}', [ComplaintController::class, 'update']);
        Route::put('complaints/{complaint}/assign', [ComplaintController::class, 'assign']);
        Route::put('complaints/{complaint}/resolve', [ComplaintController::class, 'resolve']);
        Route::put('complaints/{complaint}/close', [ComplaintController::class, 'close']);

        // Employees
        Route::get('employees/stats', [EmployeeController::class, 'stats']);
        Route::get('employees', [EmployeeController::class, 'index']);
        Route::post('employees', [EmployeeController::class, 'store']);
        Route::get('employees/{user}', [EmployeeController::class, 'show']);
        Route::match(['put', 'post'], 'employees/{user}', [EmployeeController::class, 'update']);
        Route::delete('employees/{user}', [EmployeeController::class, 'destroy']);

        // Inventory
        Route::get('inventory/categories', [InventoryController::class, 'categories']);
        Route::get('inventory/stats', [InventoryController::class, 'stats']);
        Route::get('inventory/transactions', [InventoryController::class, 'transactions']);
        Route::post('inventory/stock-in', [InventoryController::class, 'stockIn']);
        Route::post('inventory/stock-out', [InventoryController::class, 'stockOut']);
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
        Route::get('reports/readings', [ReportController::class, 'readingReport']);
        Route::get('reports/billings', [ReportController::class, 'billingReport']);
        Route::get('reports/collections', [ReportController::class, 'collectionReport']);
        Route::get('reports/payments', [ReportController::class, 'paymentReport']);
        Route::get('reports/meters', [ReportController::class, 'meterReport']);
        Route::get('reports/wards', [ReportController::class, 'wardReport']);
        Route::get('reports/staff', [ReportController::class, 'staffReport']);
        Route::get('reports/audit', [ReportController::class, 'auditReport']);

        // Report History
        Route::get('reports/history', [ReportManageController::class, 'indexHistory']);
        Route::post('reports/history', [ReportManageController::class, 'storeHistory']);
        Route::put('reports/history/{id}/export', [ReportManageController::class, 'markExported']);
        Route::delete('reports/history/{id}', [ReportManageController::class, 'destroyHistory']);

        // Saved Reports
        Route::get('reports/saved', [ReportManageController::class, 'indexSaved']);
        Route::post('reports/saved', [ReportManageController::class, 'storeSaved']);
        Route::put('reports/saved/{id}/pin', [ReportManageController::class, 'togglePin']);
        Route::delete('reports/saved/{id}', [ReportManageController::class, 'destroySaved']);

        // Scheduled Reports
        Route::get('reports/scheduled', [ReportManageController::class, 'indexScheduled']);
        Route::post('reports/scheduled', [ReportManageController::class, 'storeScheduled']);
        Route::put('reports/scheduled/{id}/toggle', [ReportManageController::class, 'toggleScheduled']);
        Route::delete('reports/scheduled/{id}', [ReportManageController::class, 'destroyScheduled']);

        // Settings
        Route::apiResource('settings', SettingsController::class);
        Route::get('settings/key/{key}', [SettingsController::class, 'getByKey'])->where('key', '.*');
        Route::put('settings/key/{key}', [SettingsController::class, 'updateByKey'])->where('key', '.*');

        // Portal management
        Route::prefix('portal-management')->group(function () {
            Route::get('/', [OrganizationWebsiteController::class, 'show']);
            Route::post('upload', [OrganizationWebsiteController::class, 'uploadFile']);
            Route::put('organization', [OrganizationWebsiteController::class, 'updateOrganization']);
            Route::put('{section}', [OrganizationWebsiteController::class, 'updateSingle'])
                ->whereIn('section', ['homepage', 'contact', 'footer', 'seo']);
            Route::get('{section}', [OrganizationWebsiteController::class, 'indexCollection'])
                ->whereIn('section', ['notices', 'water-schedules', 'quick-services', 'downloads', 'payment-providers']);
            Route::post('{section}', [OrganizationWebsiteController::class, 'storeCollection'])
                ->whereIn('section', ['notices', 'water-schedules', 'quick-services', 'downloads', 'payment-providers']);
            Route::put('{section}/{id}', [OrganizationWebsiteController::class, 'updateCollection'])
                ->whereIn('section', ['notices', 'water-schedules', 'quick-services', 'downloads', 'payment-providers']);
            Route::delete('{section}/{id}', [OrganizationWebsiteController::class, 'destroyCollection'])
                ->whereIn('section', ['notices', 'water-schedules', 'quick-services', 'downloads', 'payment-providers']);
        });

        // Support tickets (admin + citizen can create; admin manages all)
        Route::prefix('support')->group(function () {
            Route::get('tickets', [SupportTicketController::class, 'index']);
            Route::get('tickets/stats', [SupportTicketController::class, 'stats']);
            Route::post('tickets', [SupportTicketController::class, 'store']);
            Route::get('tickets/admin', [SupportTicketController::class, 'all']);
            Route::get('tickets/{ticket}', [SupportTicketController::class, 'show']);
            Route::get('tickets/{ticket}/messages', [SupportTicketController::class, 'messages']);
            Route::post('tickets/{ticket}/messages', [SupportTicketController::class, 'reply']);
            Route::put('tickets/{ticket}/status', [SupportTicketController::class, 'updateStatus']);
            Route::put('tickets/{ticket}/assign', [SupportTicketController::class, 'assign']);
        });
    });
});
