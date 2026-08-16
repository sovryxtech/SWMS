# QR Payment Feature - Installation & Setup Guide

## 📋 Prerequisites

- PHP >= 8.1
- Laravel >= 10.x
- Node.js >= 18.x
- NPM or Yarn
- MySQL/MariaDB database
- Composer

## 🚀 Installation Steps

### Step 1: Run Database Migration

```bash
# Navigate to project root
cd /path/to/SWMS

# Run migration
php artisan migrate
```

This will add the `qr_token` and `qr_expires_at` columns to the `bills` table.

**Verify migration:**
```bash
php artisan migrate:status
```

### Step 2: Install Frontend Dependencies

```bash
# Install qrcode.react library
npm install qrcode.react@^4.1.0

# Or if using yarn
yarn add qrcode.react@^4.1.0

# Rebuild frontend assets
npm run build

# Or for development
npm run dev
```

### Step 3: Generate QR Codes for Existing Bills (Optional)

If you have existing bills that need QR codes, run this command:

```bash
php artisan tinker
```

Then execute:

```php
use App\Modules\Billing\Models\Bill;

Bill::whereNull('qr_token')
    ->whereIn('status', ['unpaid', 'partial', 'overdue'])
    ->chunk(100, function ($bills) {
        foreach ($bills as $bill) {
            $bill->generateQrToken();
            echo "Generated QR for Bill #{$bill->bill_number}\n";
        }
    });
```

Exit tinker:
```php
exit
```

### Step 4: Configure Payment Gateways

#### A. Update .env File

Copy the payment gateway configuration from `.env.example` to your `.env` file:

```bash
# eSewa Configuration (Test Mode)
ESEWA_MERCHANT_CODE=test_code
ESEWA_MERCHANT_SECRET=test_secret
ESEWA_MERCHANT_ID=test_merchant
ESEWA_SUCCESS_URL="${APP_URL}/payment/esewa/success"
ESEWA_FAILURE_URL="${APP_URL}/payment/esewa/failure"
ESEWA_BASE_URL=https://esewa.com.np/epay/test

# Khalti Configuration (Test Mode)
KHALTI_PUBLIC_KEY=test_public_key_xxx
KHALTI_SECRET_KEY=test_secret_key_xxx
KHALTI_MERCHANT_ID=test_merchant
KHALTI_WEBHOOK_URL="${APP_URL}/webhooks/khalti"

# FonePay Configuration (Test Mode)
FONEPAY_MERCHANT_CODE=test_merchant
FONEPAY_USERNAME=test_user
FONEPAY_PASSWORD=test_pass
FONEPAY_SECRET=test_secret
FONEPAY_RETURN_URL="${APP_URL}/payment/fonepay/return"
```

**For Production:**
Replace test credentials with actual merchant credentials from the payment gateway providers.

#### B. Clear Configuration Cache

```bash
php artisan config:clear
php artisan cache:clear
```

### Step 5: Configure Rate Limiting (Recommended)

Add rate limiting to prevent abuse:

**Edit `app/Providers/RouteServiceProvider.php`:**

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

protected function configureRateLimiting()
{
    RateLimiter::for('api', function (Request $request) {
        return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
    });
    
    // QR Payment specific rate limiting
    RateLimiter::for('qr-payment', function (Request $request) {
        return Limit::perHour(5)->by($request->route('qrToken'));
    });
}
```

**Update `routes/api.php`:**

```php
Route::middleware('throttle:qr-payment')->group(function () {
    Route::post('qr-payment/pay/{qrToken}', [QRPaymentController::class, 'processQrPayment']);
});
```

### Step 6: Update Bill Receipt Template (Optional)

To display QR codes on printed receipts, update your bill view to include the QR code component.

**Example for admin bill view page:**

```typescript
// In your BillViewPage.tsx or similar component
import BillQRCode from '@/components/payments/BillQRCode';

// Inside your component
<BillQRCode 
  billId={bill.id}
  billNumber={bill.bill_number}
  initialQrUrl={bill.qr_payment_url}
  initialExpiresAt={bill.qr_expires_at}
/>
```

### Step 7: Test the Implementation

#### A. Test QR Code Generation

1. Login as admin
2. Navigate to Billing section
3. Generate a new bill
4. Verify QR code is displayed
5. Try downloading the QR code

#### B. Test QR Payment Flow (Guest)

1. Get the QR payment URL from a bill
2. Open in incognito/private browser window
3. You should see the bill details
4. Fill in payment information as guest
5. Submit payment
6. Verify payment appears in admin panel as "pending"

#### C. Test QR Payment Flow (Authenticated)

1. Create a consumer user account with same email as consumer
2. Get the QR payment URL
3. Open in browser
4. Should auto-login
5. Complete payment
6. Verify in system

#### D. Test Payment Verification

1. Login as admin
2. Go to Payments section
3. Find the pending payment
4. Click "Verify"
5. Check bill status updated to "paid" or "partial"

### Step 8: Production Deployment Checklist

- [ ] Run migration: `php artisan migrate --force`
- [ ] Generate QR for existing bills (if needed)
- [ ] Update .env with production payment gateway credentials
- [ ] Clear all caches: `php artisan optimize`
- [ ] Rebuild frontend: `npm run build`
- [ ] Test QR payment end-to-end
- [ ] Configure rate limiting
- [ ] Set up SSL/HTTPS (required for payment gateways)
- [ ] Configure webhook endpoints (if using automated verification)
- [ ] Train staff on payment verification process
- [ ] Monitor logs for any errors

## 🧪 Testing

### Unit Test Example

Create a test file:

```bash
php artisan make:test QRPaymentTest
```

**tests/Feature/QRPaymentTest.php:**

```php
<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Foundation\Testing\RefreshDatabase;

class QRPaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_generate_qr_token()
    {
        $bill = Bill::factory()->create();
        $token = $bill->generateQrToken();
        
        $this->assertNotNull($token);
        $this->assertEquals(64, strlen($token));
        $this->assertNotNull($bill->qr_expires_at);
    }
    
    public function test_can_get_bill_by_qr_token()
    {
        $bill = Bill::factory()->create();
        $token = $bill->generateQrToken();
        
        $response = $this->getJson("/api/qr-payment/bill/{$token}");
        
        $response->assertStatus(200)
                 ->assertJson(['success' => true])
                 ->assertJsonStructure([
                     'data' => ['id', 'bill_number', 'consumer', 'due_amount']
                 ]);
    }
    
    public function test_expired_qr_token_returns_error()
    {
        $bill = Bill::factory()->create([
            'qr_token' => 'test_token',
            'qr_expires_at' => now()->subDays(1), // Expired
        ]);
        
        $response = $this->getJson("/api/qr-payment/bill/test_token");
        
        $response->assertStatus(410); // Gone
    }
    
    public function test_can_submit_guest_payment()
    {
        $bill = Bill::factory()->create();
        $token = $bill->generateQrToken();
        
        $response = $this->postJson("/api/qr-payment/pay/{$token}", [
            'amount' => 1500,
            'payment_method' => 'esewa',
            'transaction_id' => 'TEST123',
            'payer_name' => 'John Doe',
            'payer_phone' => '9841234567',
        ]);
        
        $response->assertStatus(201)
                 ->assertJson(['success' => true]);
        
        $this->assertDatabaseHas('payments', [
            'bill_id' => $bill->id,
            'amount' => 1500,
            'payment_status' => 'pending',
        ]);
    }
}
```

Run tests:

```bash
php artisan test --filter=QRPaymentTest
```

## 📊 Monitoring

### Check Payment Logs

```bash
tail -f storage/logs/laravel.log | grep -i payment
```

### Database Queries for Monitoring

**Check pending QR payments:**

```sql
SELECT 
    p.id, 
    p.receipt_number, 
    p.amount, 
    p.payment_method, 
    p.payment_status,
    b.bill_number,
    c.name as consumer_name,
    p.created_at
FROM payments p
JOIN bills b ON p.bill_id = b.id
JOIN consumers c ON p.consumer_id = c.id
WHERE p.payment_status = 'pending'
AND b.qr_token IS NOT NULL
ORDER BY p.created_at DESC;
```

**Check QR payment success rate:**

```sql
SELECT 
    COUNT(*) as total_qr_payments,
    SUM(CASE WHEN payment_status = 'verified' THEN 1 ELSE 0 END) as verified,
    SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN payment_status = 'rejected' THEN 1 ELSE 0 END) as rejected
FROM payments
WHERE notes LIKE '%QR%' OR notes LIKE '%qr%';
```

**Find expired QR codes:**

```sql
SELECT 
    id, 
    bill_number, 
    qr_expires_at, 
    status
FROM bills
WHERE qr_token IS NOT NULL
AND qr_expires_at < NOW()
AND status != 'paid'
ORDER BY qr_expires_at DESC;
```

## 🐛 Troubleshooting

### Issue: QR code not displaying

**Solution:**
1. Check if `qrcode.react` is installed: `npm list qrcode.react`
2. Rebuild frontend: `npm run build`
3. Clear browser cache
4. Check browser console for errors

### Issue: "Invalid or expired QR code" error

**Solutions:**
- Check if bill still exists in database
- Verify `qr_token` column has data
- Check if `qr_expires_at` is in the future
- Regenerate QR code from admin panel

### Issue: Payment submission fails

**Solutions:**
- Check API endpoint is accessible
- Verify CORS settings if frontend/backend on different domains
- Check rate limiting (may be blocked)
- Review `storage/logs/laravel.log` for errors
- Verify database connection

### Issue: Auto-login not working

**Solutions:**
- Verify consumer has a user account with matching email
- Check if JWT/Sanctum tokens are working
- Ensure consumer role is set correctly
- Check `auth:sanctum` middleware is applied

### Issue: QR code download not working

**Solution:**
- Ensure browser allows downloads
- Check JavaScript console for errors
- Try right-click → Save Image As on QR code

## 🔐 Security Recommendations

1. **Use HTTPS Only**
   - Payment gateways require HTTPS
   - Protects QR tokens in transit

2. **Implement Rate Limiting**
   - Prevents brute force attacks on QR tokens
   - Limits payment submission attempts

3. **Monitor Suspicious Activity**
   - Track multiple failed payment attempts
   - Alert on unusual payment patterns
   - Log all QR access attempts

4. **Regular Token Rotation**
   - Automatically regenerate expired QR codes
   - Implement shorter expiration for high-risk bills

5. **Audit Trail**
   - Log all payment verifications
   - Track who verified each payment
   - Keep payment history immutable

## 📞 Support

If you encounter issues:

1. Check logs: `storage/logs/laravel.log`
2. Review database tables: `bills`, `payments`
3. Test API endpoints with Postman
4. Consult documentation: `docs/QR_PAYMENT_FEATURE.md`

## 🎉 Success Indicators

Your QR payment feature is working correctly if:

- [x] New bills automatically get QR codes
- [x] QR codes display in admin bill view
- [x] Scanning QR redirects to payment page
- [x] Payment page loads bill details correctly
- [x] Guests can submit payments
- [x] Authenticated users auto-login
- [x] Payments appear as "pending" in admin
- [x] Admin can verify/reject payments
- [x] Bill status updates after verification
- [x] Consumers receive notifications

## 📚 Additional Resources

- [Complete Feature Documentation](./QR_PAYMENT_FEATURE.md)
- [Quick Reference Guide](./QR_PAYMENT_QUICK_REFERENCE.md)
- [Payment Gateway Configuration](./PAYMENT_GATEWAY_CONFIGURATION.md)
- [Implementation Summary](./QR_PAYMENT_IMPLEMENTATION_SUMMARY.md)
