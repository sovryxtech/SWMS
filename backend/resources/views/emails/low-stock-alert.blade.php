<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 24px;">
  <div style="max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #DC2626, #EF4444); padding: 28px 24px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 22px;">Low Stock Alert</h1>
    </div>
    <div style="padding: 28px 24px;">
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">Dear Staff,</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
        The following inventory item is running low on stock:
      </p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #64748b;">Item Code</td><td style="padding: 8px 0; font-weight: 600;">{{ $item->item_code }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Item Name</td><td style="padding: 8px 0; font-weight: 600;">{{ $item->name }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Current Quantity</td><td style="padding: 8px 0; font-weight: 600; color: #DC2626;">{{ $item->quantity }} {{ $item->unit }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Minimum Quantity</td><td style="padding: 8px 0;">{{ $item->min_quantity }} {{ $item->unit }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Category</td><td style="padding: 8px 0;">{{ $item->category }}</td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Supplier</td><td style="padding: 8px 0;">{{ $item->supplier ?? 'N/A' }}</td></tr>
      </table>
      <p style="color: #64748b; font-size: 13px; margin: 16px 0 0;">
        Please reorder this item at the earliest to avoid stockouts.
      </p>
    </div>
  </div>
</body>
</html>
