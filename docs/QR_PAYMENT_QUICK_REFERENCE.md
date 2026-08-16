# QR Payment - Quick Reference Card

## 🚀 Quick Start

### 1. Run Migration
```bash
php artisan migrate
```

### 2. Generate QR for Existing Bills (Optional)
```php
use App\Modules\Billing\Models\Bill;

Bill::whereNull('qr_token')
    ->whereIn('status', ['unpaid', 'partial', 'overdue'])
    ->chunk(100, function ($bills) {
        foreach ($bills as $bill) {
            $bill->generateQrToken();
        }
    });
```

## 📋 API Endpoints Cheat Sheet

### Public (No Auth Required)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/qr-payment/bill/{qrToken}` | Get bill details by QR token |
| POST | `/api/qr-payment/auto-login/{qrToken}` | Auto-login consumer if account exists |
| POST | `/api/qr-payment/pay/{qrToken}` | Submit payment (guest or authenticated) |

### Admin (Auth Required)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/bills/{billId}/qr-generate` | Generate/regenerate QR token |
| GET | `/api/bills/{billId}/qr-code` | Get QR code details |

## 💻 Code Examples

### Backend: Generate QR for Bill
```php
$bill = Bill::find(123);
$token = $bill->generateQrToken();
$url = $bill->getQrPaymentUrl();
```

### Backend: Check if QR is Valid
```php
if ($bill->isQrTokenValid()) {
    // QR code is valid and not expired
}
```

### Frontend: Get Bill by QR
```javascript
const response = await fetch(`/api/qr-payment/bill/${qrToken}`);
const data = await response.json();
console.log(data.data); // Bill details
```

### Frontend: Submit Payment
```javascript
const response = await fetch(`/api/qr-payment/pay/${qrToken}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    amount: 1500.00,
    payment_method: 'esewa',
    transaction_id: 'TXN123456',
    notes: 'Online payment',
    // Optional guest fields
    payer_name: 'John Doe',
    payer_phone: '9841234567'
  })
});
```

### Frontend: Generate QR Code
```jsx
import QRCode from 'qrcode.react';

<QRCode 
  value={bill.qr_payment_url} 
  size={200}
  level="H"
/>
```

## 🔒 Security Checklist

- [x] QR tokens are 64 characters (256-bit entropy)
- [x] Tokens expire after 90 days
- [x] Unique constraint on database
- [x] Payments start as "pending" status
- [x] Admin verification required
- [ ] Implement rate limiting (recommended: 5 attempts/hour per token)
- [ ] Use HTTPS only in production

## 📊 Payment Flow

```
┌─────────────────┐
│ Customer Scans  │
│    QR Code      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Get Bill Info  │
│  /bill/{token}  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────┐
│  Auto-Login?    │─Yes─▶│ Token Given  │
└────────┬────────┘      └──────────────┘
         │ No
         ▼
┌─────────────────┐
│ Guest Checkout  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Select Method   │
│ Enter Details   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Submit Payment  │
│  /pay/{token}   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Status: Pending │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Admin Verifies  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Bill Updated    │
│ Email Sent      │
└─────────────────┘
```

## 🎯 Testing Scenarios

### 1. Valid Payment
```bash
# Get bill
curl -X GET http://localhost:8000/api/qr-payment/bill/abc123...

# Submit payment
curl -X POST http://localhost:8000/api/qr-payment/pay/abc123... \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1500.00,
    "payment_method": "esewa",
    "transaction_id": "TXN123"
  }'
```

### 2. Expired QR
```bash
# Should return 410 Gone
curl -X GET http://localhost:8000/api/qr-payment/bill/expired_token
```

### 3. Already Paid
```bash
# Should return 400 Bad Request
curl -X POST http://localhost:8000/api/qr-payment/pay/paid_bill_token \
  -H "Content-Type: application/json" \
  -d '{"amount": 1500.00, "payment_method": "cash"}'
```

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| "Invalid or expired QR code" | Generate new QR token via admin panel |
| "Bill has already been paid" | Bill status is "paid", no action needed |
| Payment not updating bill | Payment is pending, admin must verify |
| Auto-login not working | Consumer has no account, use guest checkout |

## 📈 Database Queries

### Get all bills with valid QR codes
```sql
SELECT * FROM bills 
WHERE qr_token IS NOT NULL 
AND qr_expires_at > NOW();
```

### Get pending QR payments
```sql
SELECT p.*, b.bill_number 
FROM payments p
JOIN bills b ON p.bill_id = b.id
WHERE p.payment_status = 'pending'
AND b.qr_token IS NOT NULL
ORDER BY p.created_at DESC;
```

### Find expired QR tokens
```sql
SELECT id, bill_number, qr_expires_at 
FROM bills 
WHERE qr_token IS NOT NULL 
AND qr_expires_at < NOW()
AND status != 'paid';
```

## 🎨 Frontend Integration

### React Example
```jsx
import { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';

function BillPayment({ qrToken }) {
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/qr-payment/bill/${qrToken}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setBill(data.data);
        }
        setLoading(false);
      });
  }, [qrToken]);

  const handlePayment = async (paymentData) => {
    const response = await fetch(`/api/qr-payment/pay/${qrToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });
    
    const result = await response.json();
    if (result.success) {
      alert(`Payment submitted! Receipt: ${result.receipt_number}`);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!bill) return <div>Invalid QR code</div>;

  return (
    <div>
      <h2>Bill Payment</h2>
      <p>Bill Number: {bill.bill_number}</p>
      <p>Amount Due: Rs. {bill.due_amount}</p>
      <QRCode value={bill.qr_payment_url} />
      {/* Payment form here */}
    </div>
  );
}
```

## 📞 Support

- **Logs:** `storage/logs/laravel.log`
- **Database:** Check `bills` and `payments` tables
- **API Testing:** Use Postman or cURL
- **Documentation:** See `docs/QR_PAYMENT_FEATURE.md`

## ✅ Deployment Checklist

- [ ] Run migration
- [ ] Generate QR for existing bills
- [ ] Update bill receipt template
- [ ] Configure payment gateways (eSewa, Khalti)
- [ ] Set up rate limiting
- [ ] Test all payment methods
- [ ] Train staff on verification process
- [ ] Update frontend payment page
- [ ] Test on staging environment
- [ ] Deploy to production
