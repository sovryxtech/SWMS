# QR-Based Bill Payment Feature

## Overview

This feature allows customers to scan a QR code printed on their water bill receipt and complete payment online through various payment methods. The system supports both authenticated and guest payment flows.

## Flow Diagram

```
Customer scans QR on printed receipt
          ↓
Redirect to payment page (/api/qr-payment/bill/{qrToken})
          ↓
Auto-login attempt (if consumer has account)
          ↓
     ┌────┴────┐
     │         │
  Has Account  No Account
     │         │
  Auto-login   Guest Checkout
     │         │
     └────┬────┘
          ↓
Bill details pre-filled
          ↓
Select payment method (QR/eSewa/Khalti/Fonepay/Bank Transfer/etc.)
          ↓
Complete payment (/api/qr-payment/pay/{qrToken})
          ↓
Payment pending verification
          ↓
Admin verifies payment
          ↓
Bill updated & notification sent
```

## Database Changes

### Migration: `add_qr_fields_to_bills_table`

Adds two new columns to the `bills` table:
- `qr_token` (string, 64 chars, unique, indexed) - Unique token for QR code
- `qr_expires_at` (timestamp) - QR code expiration date (default: 90 days)

## API Endpoints

### Public Endpoints (No Authentication Required)

#### 1. Get Bill by QR Token
```http
GET /api/qr-payment/bill/{qrToken}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 123,
    "bill_number": "BILL-ABC123",
    "consumer": {
      "id": 45,
      "name": "John Doe",
      "consumer_code": "CNS-12345678",
      "phone": "9841234567"
    },
    "total_amount": 1500.00,
    "paid_amount": 0.00,
    "due_amount": 1500.00,
    "status": "unpaid",
    "due_date": "2026-09-15"
  },
  "payment_url": "https://yourdomain.com/api/qr-payment/pay/abc123..."
}
```

#### 2. Auto-Login by QR Token
```http
POST /api/qr-payment/auto-login/{qrToken}
```

**Response (with account):**
```json
{
  "success": true,
  "auto_login": true,
  "message": "Logged in successfully",
  "token": "bearer_token_here",
  "user": {
    "id": 10,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen"
  },
  "data": { /* bill details */ },
  "payment_url": "..."
}
```

**Response (no account):**
```json
{
  "success": true,
  "auto_login": false,
  "message": "No account found. You can proceed as guest.",
  "data": { /* bill details */ },
  "payment_url": "..."
}
```

#### 3. Process QR Payment
```http
POST /api/qr-payment/pay/{qrToken}
Content-Type: application/json

{
  "amount": 1500.00,
  "payment_method": "esewa",
  "transaction_id": "TXN123456",
  "notes": "Payment via eSewa",
  
  // Optional guest fields (if not logged in)
  "payer_name": "John Doe",
  "payer_phone": "9841234567",
  "payer_email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment submitted successfully. Your payment is pending verification.",
  "data": {
    "id": 789,
    "receipt_number": "RCPT-2026-A1B2C3D4",
    "amount": 1500.00,
    "payment_method": "esewa",
    "payment_status": "pending",
    "transaction_id": "TXN123456"
  },
  "receipt_number": "RCPT-2026-A1B2C3D4"
}
```

### Admin Endpoints (Authentication Required)

#### 4. Generate QR Token for Bill
```http
POST /api/bills/{billId}/qr-generate
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "success": true,
  "message": "QR code generated successfully",
  "data": {
    "qr_token": "abc123...",
    "qr_url": "https://yourdomain.com/api/qr-payment/bill/abc123...",
    "qr_expires_at": "2026-11-15 12:00:00"
  }
}
```

#### 5. Get QR Code for Bill
```http
GET /api/bills/{billId}/qr-code
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "qr_url": "https://yourdomain.com/api/qr-payment/bill/abc123...",
    "qr_token": "abc123...",
    "qr_expires_at": "2026-11-15 12:00:00",
    "is_valid": true
  }
}
```

## Model Methods

### Bill Model

#### `generateQrToken(): string`
Generates a unique 64-character token for the bill QR code.
- Sets expiration to 90 days from now
- Returns the generated token

#### `isQrTokenValid(): bool`
Checks if the QR token exists and hasn't expired.
- Returns `true` if valid, `false` otherwise

#### `getQrPaymentUrl(): string`
Returns the full URL for QR payment.
- Auto-generates token if it doesn't exist
- Returns URL in format: `/api/qr-payment/bill/{qrToken}`

## Payment Flow Details

### 1. Bill Generation
- When a bill is generated, a QR token is automatically created
- The QR code can be printed on the bill receipt
- QR code expires after 90 days

### 2. Customer Scans QR
- Customer scans QR code with their phone camera
- Redirected to payment page with bill details pre-filled

### 3. Auto-Login (Optional)
- System checks if consumer has a user account (by email)
- If yes, automatically logs them in with a temporary token
- If no, allows guest checkout

### 4. Payment Submission
- Customer selects payment method
- Enters transaction details (if applicable)
- Submits payment
- Payment status: **pending** (awaiting admin verification)

### 5. Admin Verification
- Admin views pending payments
- Verifies transaction details
- Approves or rejects payment
- If approved, bill status updates and consumer is notified

## Payment Methods Supported

- `qr` - QR Code Payment
- `esewa` - eSewa Digital Wallet
- `khalti` - Khalti Digital Wallet
- `fonepay` - FonePay
- `bank_transfer` - Bank Transfer
- `cheque` - Cheque
- `cash` - Cash (for walk-in payments)

## Security Features

### 1. Token Security
- 64-character random hex tokens (256-bit entropy)
- Unique constraint on database level
- Indexed for fast lookup

### 2. Expiration
- QR codes expire after 90 days
- Expired tokens are rejected with 410 Gone status
- Can be regenerated by admin if needed

### 3. Payment Verification
- All online payments go to "pending" status first
- Admin must manually verify before bill is updated
- Prevents fraudulent payment claims

### 4. Rate Limiting
- Should implement rate limiting on payment endpoints
- Recommend: 5 payment attempts per QR token per hour

## Integration with Existing System

### Bill Generation
- `BillController::generate()` now auto-generates QR token
- No changes needed to existing bill creation workflow

### Payment Verification
- Uses existing `PaymentController::verify()` method
- Existing payment verification flow works unchanged

### Notifications
- Uses existing notification system
- Sends email and in-app notifications
- Notifications sent on:
  - Payment received (pending)
  - Payment verified
  - Payment rejected

## Frontend Integration Notes

### QR Code Display
The frontend should:
1. Fetch bill details including `qr_payment_url`
2. Generate QR code image using a library (e.g., `qrcode.react`, `qr-code-styling`)
3. Display QR code on printable receipt
4. Include text: "Scan to pay online"

### Payment Page
The frontend payment page should:
1. Parse QR token from URL
2. Call `/api/qr-payment/bill/{qrToken}` to get bill details
3. Attempt auto-login via `/api/qr-payment/auto-login/{qrToken}`
4. Display bill details (read-only)
5. Show payment method selector
6. Collect transaction ID (for digital wallets)
7. Submit to `/api/qr-payment/pay/{qrToken}`
8. Show success/pending message with receipt number

### Example QR Code URL
```
https://yourdomain.com/pay?qr=abc123def456...
```

Frontend should extract token and call API.

## Testing

### Test Scenarios

1. **Valid QR Payment Flow**
   - Generate bill with QR
   - Scan QR and get bill details
   - Submit payment
   - Verify payment appears in admin panel

2. **Expired QR Token**
   - Create bill with expired QR token
   - Attempt to access
   - Should return 410 Gone

3. **Guest Payment**
   - Use QR for consumer without account
   - Complete payment as guest
   - Verify payment recorded

4. **Authenticated Payment**
   - Use QR for consumer with account
   - Verify auto-login works
   - Complete payment

5. **Overpayment**
   - Pay more than bill amount
   - Verify excess applied to older bills
   - Check all bills updated correctly

## Environment Configuration

No additional environment variables required. The feature uses existing configuration.

## Deployment Checklist

- [ ] Run migration: `php artisan migrate`
- [ ] Update existing bills with QR tokens (optional): Run command or script
- [ ] Configure frontend payment page
- [ ] Set up QR code generator library
- [ ] Test payment gateway integrations
- [ ] Configure rate limiting
- [ ] Update bill receipt template to include QR code
- [ ] Train staff on payment verification process

## Future Enhancements

1. **Webhook Integration**
   - Auto-verify payments from eSewa/Khalti webhooks
   - Eliminate manual verification step

2. **SMS Integration**
   - Send QR payment link via SMS
   - Useful for customers without printed bills

3. **QR Code Regeneration**
   - Auto-regenerate expired QR codes
   - Send new QR via email/SMS

4. **Payment Analytics**
   - Track QR payment adoption
   - Monitor payment method preferences
   - Analyze payment completion rates

5. **Multi-Bill Payment**
   - Allow paying multiple bills in one transaction
   - Single QR for all unpaid bills

## Support

For issues or questions:
- Check logs: `storage/logs/laravel.log`
- Verify QR token validity in database
- Check payment status in `payments` table
- Review bill status in `bills` table
