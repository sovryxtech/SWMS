<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 24px;">
  <div style="max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, {{ $status === 'verified' ? '#059669' : ($status === 'info_requested' ? '#D97706' : '#DC2626') }}, {{ $status === 'verified' ? '#10B981' : ($status === 'info_requested' ? '#F59E0B' : '#EF4444') }}); padding: 28px 24px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 22px;">Payment {{ $status === 'verified' ? 'Verified' : ($status === 'info_requested' ? 'Additional Info Required' : 'Rejected') }}</h1>
    </div>
    <div style="padding: 28px 24px;">
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">Dear Consumer,</p>
      @if($status === 'verified')
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
          Your payment of <strong>Rs. {{ number_format($payment->amount, 2) }}</strong> has been verified successfully.
        </p>
      @elseif($status === 'info_requested')
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
          Additional information is required for your payment of <strong>Rs. {{ number_format($payment->amount, 2) }}</strong>.
        </p>
        @if($remarks)
          <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px; background: #FEF3C7; padding: 12px; border-radius: 8px;">
            <strong>Details:</strong> {{ $remarks }}
          </p>
        @endif
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
          Please provide the required information by contacting the office or resubmitting your payment.
        </p>
      @else
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
          Unfortunately, your payment of <strong>Rs. {{ number_format($payment->amount, 2) }}</strong> has been rejected.
          @if($remarks)
            <br><br><strong>Reason:</strong> {{ $remarks }}
          @else
            <br>Please contact the office for further details.
          @endif
        </p>
      @endif
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #64748b;">Receipt No.</td><td style="padding: 8px 0; font-weight: 600;">{{ $payment->receipt_number }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Amount</td><td style="padding: 8px 0; font-weight: 600;">Rs. {{ number_format($payment->amount, 2) }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Status</td><td style="padding: 8px 0; font-weight: 600; color: {{ $status === 'verified' ? '#059669' : '#DC2626' }};">{{ ucfirst($status) }}</td></tr>
      </table>
    </div>
  </div>
</body>
</html>
