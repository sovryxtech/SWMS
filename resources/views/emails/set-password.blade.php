<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 24px;">
  <div style="max-width: 520px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #059669, #10B981); padding: 28px 24px; text-align: center;">
      <h1 style="color: #fff; margin: 0; font-size: 22px;">Account Approved</h1>
    </div>
    <div style="padding: 28px 24px;">
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">Hello {{ $user->name }},</p>
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
        Your water connection registration has been <strong>approved</strong>. You can now set your password and access your account.
      </p>
      <div style="text-align: center; margin: 24px 0;">
        <a href="{{ rtrim(config('app.frontend_url'), '/') }}/reset-password?token={{ $token }}&email={{ urlencode($user->email) }}"
           style="display: inline-block; background: #059669; color: #fff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-size: 15px; font-weight: 600;">
          Set Password
        </a>
      </div>
      <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin: 0 0 8px;">
        This link will expire in 60 minutes. If you did not register for SWMS, please ignore this email.
      </p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
      <p style="color: #94a3b8; font-size: 12px; margin: 0;">
        SWMS - Water Management System
      </p>
    </div>
  </div>
</body>
</html>
