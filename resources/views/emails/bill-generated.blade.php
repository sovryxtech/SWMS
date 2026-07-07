<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 24px;">
  <div style="max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #059669, #10B981); padding: 28px 24px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 22px;">Bill Generated</h1>
    </div>
    <div style="padding: 28px 24px;">
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">Dear Consumer,</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
        A new water bill has been generated for your connection.
      </p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #64748b;">Bill Number</td><td style="padding: 8px 0; font-weight: 600;">{{ $bill->bill_number }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Period</td><td style="padding: 8px 0;">{{ $bill->billing_period_start->format('M d, Y') }} - {{ $bill->billing_period_end->format('M d, Y') }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Due Date</td><td style="padding: 8px 0; font-weight: 600;">{{ $bill->due_date->format('M d, Y') }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Consumption</td><td style="padding: 8px 0;">{{ $bill->consumption }} units</td></tr>
        <tr style="border-top: 2px solid #e2e8f0;"><td style="padding: 10px 0; font-weight: 700;">Total Amount</td><td style="padding: 10px 0; font-weight: 700; font-size: 18px; color: #059669;">Rs. {{ number_format($bill->total_amount, 2) }}</td></tr>
      </table>
      <div style="text-align: center; margin: 20px 0;">
        <a href="{{ config('app.frontend_url') }}/consumer/bills/{{ $bill->id }}"
           style="display: inline-block; background: #059669; color: #fff; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-size: 14px; font-weight: 600;">
          View Bill
        </a>
      </div>
    </div>
  </div>
</body>
</html>
