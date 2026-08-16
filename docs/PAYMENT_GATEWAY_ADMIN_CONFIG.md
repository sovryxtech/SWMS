# Payment Gateway Configuration via Admin Panel

## Overview

Payment gateway credentials for QR-based bill payments are managed through the **Super Admin Platform** and **Organization Settings**, not through `.env` files. This allows each organization in the multi-tenant system to configure their own payment gateway credentials.

## Configuration Locations

### 1. Super Admin Platform Management
**Path:** `/platform/payment-gateways`

**Purpose:** Super admin can manage global payment gateway configurations that apply across all organizations or set default configurations.

**Access:**
- Login as Super Admin
- Navigate to Platform → Payment Gateways
- Add/Edit payment gateway credentials

### 2. Organization Settings
**Path:** `/settings/organization-website` or organization-specific settings

**Purpose:** Each organization can configure their own payment gateway credentials specific to their merchant accounts.

**Access:**
- Login as Admin
- Navigate to Settings → Organization Settings
- Configure payment gateway credentials for your organization

## Payment Gateway Data Structure

The existing `platform_payment_gateways` table structure:

```sql
CREATE TABLE platform_payment_gateways (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    organization_id BIGINT UNSIGNED NULL,  -- NULL for global, ID for org-specific
    gateway_name VARCHAR(50) NOT NULL,     -- esewa, khalti, fonepay, etc.
    is_enabled BOOLEAN DEFAULT true,
    merchant_code VARCHAR(255) NULL,
    merchant_id VARCHAR(255) NULL,
    public_key TEXT NULL,
    secret_key TEXT NULL,
    username VARCHAR(255) NULL,
    password VARCHAR(255) NULL,
    success_url VARCHAR(500) NULL,
    failure_url VARCHAR(500) NULL,
    webhook_url VARCHAR(500) NULL,
    base_url VARCHAR(500) NULL,
    test_mode BOOLEAN DEFAULT true,
    additional_config JSON NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);
```

## Gateway-Specific Configuration Fields

### eSewa
```json
{
  "gateway_name": "esewa",
  "merchant_code": "EPAYTEST",
  "merchant_id": "your_merchant_id",
  "secret_key": "your_secret_key",
  "success_url": "https://yourdomain.com/payment/esewa/success",
  "failure_url": "https://yourdomain.com/payment/esewa/failure",
  "base_url": "https://esewa.com.np/epay/main",
  "test_mode": false
}
```

### Khalti
```json
{
  "gateway_name": "khalti",
  "public_key": "your_public_key",
  "secret_key": "your_secret_key",
  "merchant_id": "your_merchant_id",
  "webhook_url": "https://yourdomain.com/webhooks/khalti",
  "test_mode": false
}
```

### FonePay
```json
{
  "gateway_name": "fonepay",
  "merchant_code": "your_merchant_code",
  "username": "your_username",
  "password": "your_password",
  "secret_key": "your_secret",
  "success_url": "https://yourdomain.com/payment/fonepay/return",
  "test_mode": false
}
```

## Using Gateway Configuration in Code

### Backend (Laravel)

Update the `QRPaymentController` or create a `PaymentGatewayService`:

```php
<?php

namespace App\Services;

use App\Modules\Platform\Models\PaymentGateway;
use Illuminate\Support\Facades\Cache;

class PaymentGatewayService
{
    /**
     * Get payment gateway configuration for an organization
     */
    public function getGatewayConfig(int $organizationId, string $gatewayName): ?PaymentGateway
    {
        $cacheKey = "gateway.{$organizationId}.{$gatewayName}";
        
        return Cache::remember($cacheKey, 3600, function () use ($organizationId, $gatewayName) {
            // First, try to get organization-specific config
            $gateway = PaymentGateway::where('organization_id', $organizationId)
                ->where('gateway_name', $gatewayName)
                ->where('is_enabled', true)
                ->first();
            
            // If not found, try global config
            if (!$gateway) {
                $gateway = PaymentGateway::whereNull('organization_id')
                    ->where('gateway_name', $gatewayName)
                    ->where('is_enabled', true)
                    ->first();
            }
            
            return $gateway;
        });
    }
    
    /**
     * Get all enabled gateways for an organization
     */
    public function getEnabledGateways(int $organizationId): array
    {
        $orgGateways = PaymentGateway::where('organization_id', $organizationId)
            ->where('is_enabled', true)
            ->get();
        
        $globalGateways = PaymentGateway::whereNull('organization_id')
            ->where('is_enabled', true)
            ->get();
        
        // Merge with organization-specific taking precedence
        $gateways = $orgGateways->keyBy('gateway_name')
            ->merge($globalGateways->keyBy('gateway_name'));
        
        return $gateways->values()->toArray();
    }
    
    /**
     * Verify payment with gateway
     */
    public function verifyPayment(int $organizationId, string $gatewayName, string $transactionId, float $amount): bool
    {
        $config = $this->getGatewayConfig($organizationId, $gatewayName);
        
        if (!$config) {
            throw new \Exception("Payment gateway {$gatewayName} not configured");
        }
        
        switch ($gatewayName) {
            case 'esewa':
                return $this->verifyEsewa($config, $transactionId, $amount);
            case 'khalti':
                return $this->verifyKhalti($config, $transactionId, $amount);
            case 'fonepay':
                return $this->verifyFonepay($config, $transactionId, $amount);
            default:
                return false;
        }
    }
    
    private function verifyEsewa(PaymentGateway $config, string $transactionId, float $amount): bool
    {
        // Implement eSewa verification logic
        $url = $config->base_url . "/epay/transrec";
        $data = [
            'amt' => $amount,
            'scd' => $config->merchant_code,
            'rid' => $transactionId,
        ];
        
        // Make HTTP request and verify
        // Return true if verified, false otherwise
        return true;
    }
    
    private function verifyKhalti(PaymentGateway $config, string $transactionId, float $amount): bool
    {
        // Implement Khalti verification logic
        return true;
    }
    
    private function verifyFonepay(PaymentGateway $config, string $transactionId, float $amount): bool
    {
        // Implement FonePay verification logic
        return true;
    }
}
```

### Update QRPaymentController

```php
// In QRPaymentController.php
use App\Services\PaymentGatewayService;

class QRPaymentController extends Controller
{
    protected $gatewayService;
    
    public function __construct(PaymentGatewayService $gatewayService)
    {
        $this->gatewayService = $gatewayService;
    }
    
    public function processQrPayment(Request $request, string $qrToken)
    {
        // ... existing code ...
        
        $bill = Bill::where('qr_token', $qrToken)->first();
        $organizationId = $bill->organization_id;
        
        // Verify if payment gateway is enabled for this organization
        $gatewayConfig = $this->gatewayService->getGatewayConfig(
            $organizationId, 
            $validated['payment_method']
        );
        
        if (!$gatewayConfig) {
            return response()->json([
                'success' => false,
                'message' => 'Payment method not available for this organization',
            ], 400);
        }
        
        // ... rest of payment processing ...
    }
}
```

### Frontend Integration

Update the QR payment page to fetch available payment methods from the API:

```typescript
// In QRPaymentPage.tsx
const [availableMethods, setAvailableMethods] = useState<PaymentMethod[]>([]);

useEffect(() => {
  if (bill) {
    // Fetch available payment methods for this organization
    fetchAvailablePaymentMethods(bill.consumer.organization_id);
  }
}, [bill]);

const fetchAvailablePaymentMethods = async (organizationId: number) => {
  try {
    const response = await apiClient.get(`/organizations/${organizationId}/payment-methods`);
    if (response.data.success) {
      setAvailableMethods(response.data.data);
    }
  } catch (error) {
    console.error('Failed to fetch payment methods');
  }
};
```

## Migration Steps

### Step 1: Create Service

```bash
php artisan make:service PaymentGatewayService
```

### Step 2: Add API Endpoint

Add to `routes/api.php`:

```php
// Public endpoint to get available payment methods for an organization
Route::get('organizations/{id}/payment-methods', [PaymentGatewayController::class, 'getAvailableMethods']);
```

### Step 3: Update QR Payment Flow

The QR payment flow should:
1. Fetch bill details including organization ID
2. Fetch available payment methods for that organization
3. Display only enabled payment methods
4. Verify payment using organization-specific credentials

## Admin UI Considerations

### Super Admin View
- View all payment gateways across all organizations
- Set global default configurations
- Enable/disable gateways globally
- Monitor gateway usage and transactions

### Organization Admin View
- Configure organization-specific payment gateways
- Override global settings with org-specific credentials
- Enable/disable payment methods for their organization
- View payment gateway transaction logs

## Security Best Practices

1. **Encryption:** Encrypt sensitive fields (secret_key, password) in database
2. **Audit Logs:** Log all configuration changes
3. **Validation:** Validate credentials before saving
4. **Test Mode:** Always start with test_mode = true
5. **Access Control:** Only admins can modify gateway settings
6. **API Keys:** Never expose secret keys to frontend

## Testing

### Test Gateway Configuration

```php
// In tinker or test file
use App\Services\PaymentGatewayService;
use App\Modules\Platform\Models\PaymentGateway;

$service = new PaymentGatewayService();

// Test getting gateway config
$config = $service->getGatewayConfig(1, 'esewa');
dd($config);

// Test getting enabled gateways
$gateways = $service->getEnabledGateways(1);
dd($gateways);
```

## Migration from .env to Database

If you have existing `.env` configurations, migrate them to the database:

```php
// Run this once to migrate .env configs to database
use App\Modules\Platform\Models\PaymentGateway;

// Migrate eSewa
PaymentGateway::create([
    'organization_id' => null, // Global config
    'gateway_name' => 'esewa',
    'is_enabled' => true,
    'merchant_code' => env('ESEWA_MERCHANT_CODE'),
    'merchant_id' => env('ESEWA_MERCHANT_ID'),
    'secret_key' => env('ESEWA_MERCHANT_SECRET'),
    'success_url' => env('ESEWA_SUCCESS_URL'),
    'failure_url' => env('ESEWA_FAILURE_URL'),
    'base_url' => env('ESEWA_BASE_URL'),
    'test_mode' => env('APP_ENV') !== 'production',
]);

// Migrate Khalti
PaymentGateway::create([
    'organization_id' => null,
    'gateway_name' => 'khalti',
    'is_enabled' => true,
    'public_key' => env('KHALTI_PUBLIC_KEY'),
    'secret_key' => env('KHALTI_SECRET_KEY'),
    'merchant_id' => env('KHALTI_MERCHANT_ID'),
    'webhook_url' => env('KHALTI_WEBHOOK_URL'),
    'test_mode' => env('APP_ENV') !== 'production',
]);

// Migrate FonePay
PaymentGateway::create([
    'organization_id' => null,
    'gateway_name' => 'fonepay',
    'is_enabled' => true,
    'merchant_code' => env('FONEPAY_MERCHANT_CODE'),
    'username' => env('FONEPAY_USERNAME'),
    'password' => env('FONEPAY_PASSWORD'),
    'secret_key' => env('FONEPAY_SECRET'),
    'success_url' => env('FONEPAY_RETURN_URL'),
    'test_mode' => env('APP_ENV') !== 'production',
]);
```

## Benefits of Admin Panel Configuration

1. ✅ **Multi-Tenant Support** - Each organization can have their own credentials
2. ✅ **No Code Deployment** - Change credentials without redeploying
3. ✅ **Flexibility** - Enable/disable gateways per organization
4. ✅ **Security** - Credentials encrypted in database, not in codebase
5. ✅ **Audit Trail** - Track who changed what and when
6. ✅ **Easy Testing** - Switch between test and live modes easily
7. ✅ **Centralized Management** - Super admin oversight of all gateways

## Next Steps

1. Verify `platform_payment_gateways` table exists
2. Create `PaymentGatewayService`
3. Update `QRPaymentController` to use service
4. Add frontend API endpoint for fetching available methods
5. Update QR payment page to fetch methods dynamically
6. Test with multiple organizations
7. Document for end users

---

**Note:** The existing super admin platform already has payment gateway management. This document describes how to integrate it with the QR payment feature.
