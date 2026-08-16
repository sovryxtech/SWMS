# Payment Gateway Configuration Guide

This guide explains how to configure various payment gateways for the QR-based bill payment feature.

## Supported Payment Methods

1. **eSewa** - Nepal's most popular digital wallet
2. **Khalti** - Digital wallet and payment gateway
3. **FonePay** - Mobile banking and payment
4. **Bank Transfer** - Direct bank transfers
5. **Cheque** - Traditional cheque payments
6. **Cash** - Cash payments (walk-in)
7. **QR** - Generic QR-based payments

## eSewa Configuration

### 1. Get eSewa Credentials
- Sign up for eSewa merchant account: https://esewa.com.np/merchant
- You will receive:
  - Merchant Code (Service Code)
  - Merchant Secret Key
  - Merchant ID

### 2. Add to Environment Variables
```env
# .env file
ESEWA_MERCHANT_CODE=your_merchant_code
ESEWA_MERCHANT_SECRET=your_secret_key
ESEWA_MERCHANT_ID=your_merchant_id
ESEWA_SUCCESS_URL=${APP_URL}/payment/esewa/success
ESEWA_FAILURE_URL=${APP_URL}/payment/esewa/failure
```

### 3. eSewa Payment Flow
```
Customer → eSewa Payment Page → Success/Failure → Webhook → Verify Payment
```

### 4. Integration Code (Future Enhancement)
```php
// app/Services/PaymentGateways/ESewaService.php
namespace App\Services\PaymentGateways;

class ESewaService
{
    public function initiatePayment($amount, $billId, $referenceId)
    {
        $params = [
            'amt' => $amount,
            'psc' => 0, // service charge
            'pdc' => 0, // delivery charge
            'txAmt' => 0, // tax amount
            'tAmt' => $amount, // total amount
            'pid' => $referenceId, // unique product id
            'scd' => config('esewa.merchant_code'),
            'su' => config('esewa.success_url'),
            'fu' => config('esewa.failure_url'),
        ];
        
        return view('payment.esewa', compact('params'));
    }
    
    public function verifyPayment($oid, $amt, $refId)
    {
        $url = "https://esewa.com.np/epay/transrec";
        $data = [
            'amt' => $amt,
            'scd' => config('esewa.merchant_code'),
            'rid' => $refId,
            'pid' => $oid,
        ];
        
        $response = Http::get($url, $data);
        
        // Parse XML response
        return $response->successful();
    }
}
```

## Khalti Configuration

### 1. Get Khalti Credentials
- Sign up for Khalti merchant: https://khalti.com/merchant
- You will receive:
  - Public Key
  - Secret Key
  - Merchant ID

### 2. Add to Environment Variables
```env
# .env file
KHALTI_PUBLIC_KEY=your_public_key
KHALTI_SECRET_KEY=your_secret_key
KHALTI_MERCHANT_ID=your_merchant_id
KHALTI_WEBHOOK_URL=${APP_URL}/webhooks/khalti
```

### 3. Khalti Payment Flow
```
Customer → Khalti Widget → Success Callback → Verify with API → Update Payment
```

### 4. Integration Code (Future Enhancement)
```php
// app/Services/PaymentGateways/KhaltiService.php
namespace App\Services\PaymentGateways;

use Illuminate\Support\Facades\Http;

class KhaltiService
{
    public function verifyPayment($token, $amount)
    {
        $response = Http::withHeaders([
            'Authorization' => 'Key ' . config('khalti.secret_key'),
        ])->post('https://khalti.com/api/v2/payment/verify/', [
            'token' => $token,
            'amount' => $amount * 100, // Convert to paisa
        ]);
        
        return $response->json();
    }
}
```

## FonePay Configuration

### 1. Get FonePay Credentials
- Contact FonePay: https://fonepay.com
- You will receive:
  - Merchant Code
  - Username
  - Password
  - Secret Key

### 2. Add to Environment Variables
```env
# .env file
FONEPAY_MERCHANT_CODE=your_merchant_code
FONEPAY_USERNAME=your_username
FONEPAY_PASSWORD=your_password
FONEPAY_SECRET=your_secret_key
FONEPAY_RETURN_URL=${APP_URL}/payment/fonepay/return
```

## Current Implementation

The current QR payment implementation accepts all payment methods but requires **manual verification** by admin staff. This means:

1. Customer submits payment with transaction ID
2. Payment status: `pending`
3. Admin verifies the transaction manually
4. Admin approves/rejects payment
5. Bill status updated accordingly

## Future: Automated Payment Verification

To automate payment verification, implement webhooks for each gateway:

### Webhook Endpoints Structure
```
POST /api/webhooks/esewa
POST /api/webhooks/khalti
POST /api/webhooks/fonepay
```

### Example Webhook Handler
```php
// app/Http/Controllers/Webhooks/ESewaWebhookController.php
namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Payment;
use Illuminate\Http\Request;

class ESewaWebhookController extends Controller
{
    public function handle(Request $request)
    {
        // Verify webhook signature
        if (!$this->verifySignature($request)) {
            return response()->json(['error' => 'Invalid signature'], 403);
        }
        
        $transactionId = $request->input('transaction_id');
        $status = $request->input('status');
        
        // Find payment by transaction ID
        $payment = Payment::where('transaction_id', $transactionId)
            ->where('payment_method', 'esewa')
            ->first();
        
        if (!$payment) {
            return response()->json(['error' => 'Payment not found'], 404);
        }
        
        // Update payment status
        if ($status === 'COMPLETE') {
            $payment->update(['payment_status' => 'verified']);
            
            // Update bill
            $bill = $payment->bill;
            $totalPaid = $bill->payments()
                ->where('payment_status', 'verified')
                ->sum('amount');
            
            $bill->update([
                'paid_amount' => $totalPaid,
                'due_amount' => max(0, $bill->total_amount - $totalPaid),
                'status' => $totalPaid >= $bill->total_amount ? 'paid' : 'partial',
            ]);
        } elseif ($status === 'FAILED') {
            $payment->update(['payment_status' => 'rejected']);
        }
        
        return response()->json(['success' => true]);
    }
    
    private function verifySignature(Request $request): bool
    {
        // Implement signature verification logic
        $signature = $request->header('X-ESewa-Signature');
        $payload = $request->getContent();
        $secret = config('esewa.merchant_secret');
        
        $expectedSignature = hash_hmac('sha256', $payload, $secret);
        
        return hash_equals($expectedSignature, $signature);
    }
}
```

## Testing Payment Gateways

### eSewa Test Environment
```env
# Use test credentials
ESEWA_MERCHANT_CODE=test_code
ESEWA_BASE_URL=https://esewa.com.np/epay/test
```

Test credentials:
- Test User ID: 9806800001
- Test Password: Nepal@123
- Test MPIN: 1122

### Khalti Test Environment
```env
# Use test credentials
KHALTI_PUBLIC_KEY=test_public_key_xxx
KHALTI_SECRET_KEY=test_secret_key_xxx
```

Test credentials:
- Test Mobile: 9800000000 to 9800000010
- Test MPIN: 1111
- Test OTP: 987654

## Rate Limiting Configuration

Add rate limiting to prevent abuse:

```php
// app/Http/Kernel.php
protected $middlewareGroups = [
    'api' => [
        // ... other middleware
        'throttle:60,1', // 60 requests per minute
    ],
];
```

For QR payment endpoints, use custom rate limiting:

```php
// routes/api.php
Route::middleware('throttle:qr-payment')->group(function () {
    Route::prefix('qr-payment')->group(function () {
        Route::post('pay/{qrToken}', [QRPaymentController::class, 'processQrPayment']);
    });
});
```

```php
// app/Providers/RouteServiceProvider.php
protected function configureRateLimiting()
{
    RateLimiter::for('qr-payment', function (Request $request) {
        return Limit::perHour(5)->by($request->route('qrToken'));
    });
}
```

## Security Best Practices

### 1. Webhook Security
- Always verify webhook signatures
- Use HTTPS only
- Implement IP whitelisting if possible
- Log all webhook attempts

### 2. API Security
- Use strong, unique tokens
- Implement CSRF protection
- Validate all inputs
- Sanitize transaction IDs

### 3. Database Security
- Never store payment gateway credentials in database
- Use environment variables
- Encrypt sensitive data
- Regular security audits

### 4. Payment Verification
```php
// Always verify payment with gateway before marking as paid
$verified = $gatewayService->verifyPayment($transactionId, $amount);

if ($verified) {
    $payment->update(['payment_status' => 'verified']);
} else {
    Log::warning("Payment verification failed: {$transactionId}");
    $payment->update(['payment_status' => 'rejected']);
}
```

## Monitoring and Logging

### Log Payment Attempts
```php
Log::channel('payments')->info('QR Payment Attempt', [
    'qr_token' => $qrToken,
    'amount' => $amount,
    'payment_method' => $paymentMethod,
    'ip_address' => $request->ip(),
    'user_agent' => $request->userAgent(),
]);
```

### Create Payment Log Channel
```php
// config/logging.php
'channels' => [
    'payments' => [
        'driver' => 'daily',
        'path' => storage_path('logs/payments.log'),
        'level' => 'info',
        'days' => 90,
    ],
],
```

## Error Handling

### Common Payment Errors

| Error | Cause | Solution |
|-------|-------|----------|
| Invalid transaction ID | Transaction not found in gateway | Ask customer to retry |
| Amount mismatch | Payment amount != bill amount | Verify transaction details |
| Expired QR | QR code > 90 days old | Generate new QR code |
| Duplicate payment | Same transaction ID used twice | Check for existing payment |
| Gateway timeout | Gateway not responding | Implement retry logic |

### Error Response Format
```json
{
  "success": false,
  "message": "Payment verification failed",
  "error_code": "PAYMENT_VERIFICATION_FAILED",
  "details": "Transaction not found in gateway records",
  "support_contact": "support@yourdomain.com"
}
```

## Production Deployment Checklist

- [ ] Switch to production gateway credentials
- [ ] Configure webhook URLs
- [ ] Set up SSL certificates (HTTPS)
- [ ] Configure rate limiting
- [ ] Set up payment logging
- [ ] Test all payment methods
- [ ] Configure error notifications
- [ ] Set up monitoring alerts
- [ ] Document support procedures
- [ ] Train staff on payment verification

## Support Contacts

### eSewa Support
- Website: https://esewa.com.np
- Email: support@esewa.com.np
- Phone: 01-5970032

### Khalti Support
- Website: https://khalti.com
- Email: support@khalti.com
- Phone: 01-5970002

### FonePay Support
- Website: https://fonepay.com
- Email: info@fonepay.com
- Phone: 01-4444074

## Additional Resources

- [eSewa API Documentation](https://developer.esewa.com.np/)
- [Khalti API Documentation](https://docs.khalti.com/)
- [FonePay Integration Guide](https://fonepay.com/developers)

## Next Steps

1. Choose payment gateways to integrate
2. Sign up for merchant accounts
3. Obtain API credentials
4. Add credentials to .env file
5. Implement gateway-specific payment flows
6. Set up webhooks for automated verification
7. Test thoroughly in sandbox/test mode
8. Deploy to production
9. Monitor payment success rates
10. Optimize based on user feedback
