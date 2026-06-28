import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Globe, Palette, Lock, LogOut, Bell, ChevronRight,
  User, Shield, Info, FileText, CheckCircle2, X, HelpCircle,
  ChevronDown, ChevronUp, Loader2, Eye, EyeOff, MessageSquare,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logout } from '@/store/authSlice'
import { updateSettingByKey, updateProfile } from '@/services/settings'

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${on ? 'bg-sky-600' : 'bg-slate-200'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )
}

const FAQS = [
  { id: 1, q: 'How do I pay my water bill?', a: 'Go to the Payments section and choose Pay Online or Pay via QR. Select your payment method (eSewa, Khalti, etc.) and confirm payment.' },
  { id: 2, q: 'How do I register a complaint?', a: 'Go to the Complaints section, click "Register Complaint", select the complaint type, fill in the details, and submit.' },
  { id: 3, q: 'How long does it take to resolve a complaint?', a: 'Most complaints are addressed within 3–5 business days. You will receive a notification when your complaint status changes.' },
  { id: 4, q: 'Can I download my bill?', a: 'Yes. In the Bills section, click the "Download PDF" button next to any bill to download it.' },
  { id: 5, q: 'How do I update my profile information?', a: 'Go to the Profile section and click "Edit Profile" to update your name, phone, email, and address.' },
]

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) { setError('Passwords do not match'); return }
    if (newPassword.length < 8) { setError('Password must be at least 8 characters'); return }
    setSubmitting(true)
    try {
      await updateProfile({ current_password: currentPassword, password: newPassword, password_confirmation: confirmPassword })
      setSuccess(true)
      setTimeout(onClose, 1500)
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to change password')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            <h3 className="text-lg font-bold text-slate-900">Change Password</h3>
            <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
          </div>
          {success ? (
            <div className="px-6 pb-6">
              <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <p className="text-sm font-semibold text-emerald-800">Password changed successfully!</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6">
              {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Current Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 pr-10" />
                  <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">New Password</label>
                <input type={showPw ? 'text' : 'password'} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Confirm New Password</label>
                <input type={showPw ? 'text' : 'password'} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition disabled:opacity-60">
                {submitting ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : 'Change Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  )
}

function ContentModal({ title, content, onClose }: { title: string; content: string; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between sticky top-0 bg-white border-b border-slate-100 px-6 py-4">
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
          </div>
          <div className="px-6 py-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line">{content}</div>
        </div>
      </div>
    </>
  )
}

const TERMS_CONTENT = `Terms & Conditions

1. Acceptance of Terms
By using the SWMS consumer portal, you agree to these terms and conditions. If you do not agree, please do not use the service.

2. Water Supply Services
The water supply is subject to availability and may be interrupted for maintenance, repairs, or unforeseen circumstances. The organization shall not be liable for any inconvenience caused.

3. Billing & Payments
All bills must be paid by the due date. Late payments may incur penalties as per the organization's tariff policy. Payments once made are non-refundable.

4. Account Responsibility
You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.

5. Complaints & Resolution
Complaints will be addressed within 3-5 business days. The organization reserves the right to reject frivolous or repeated complaints.

6. Privacy
Your personal information will be handled in accordance with our Privacy Policy.

7. Modifications
The organization reserves the right to modify these terms at any time. Users will be notified of material changes.

Last updated: January 2026`

const PRIVACY_CONTENT = `Privacy Policy

1. Information We Collect
We collect personal information including your name, email address, phone number, address, and water consumption data necessary for billing and service delivery.

2. How We Use Your Information
Your information is used for billing, service management, complaint resolution, and communication regarding water supply services.

3. Data Protection
We implement appropriate security measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.

4. Data Sharing
We do not share your personal information with third parties except as required by law or with your explicit consent.

5. Data Retention
We retain your data for as long as your account is active and for a reasonable period thereafter to comply with legal obligations.

6. Your Rights
You have the right to access, correct, or request deletion of your personal data. Contact our support team to exercise these rights.

7. Cookies
Our portal may use cookies to enhance user experience. You can control cookie preferences through your browser settings.

8. Updates
This policy may be updated periodically. Continued use of the service constitutes acceptance of any changes.

Last updated: January 2026`

export default function ConsumerSettingsPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)

  const [language, setLanguage] = useState('English')
  const [theme, setTheme] = useState('Light')
  const [billNotif, setBillNotif] = useState(true)
  const [paymentNotif, setPaymentNotif] = useState(true)
  const [complaintNotif, setComplaintNotif] = useState(true)
  const [supplyNotif, setSupplyNotif] = useState(false)
  const [showPwModal, setShowPwModal] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('swms:consumer:settings')
    if (saved) {
      try {
        const prefs = JSON.parse(saved)
        if (prefs.language) setLanguage(prefs.language)
        if (prefs.theme) setTheme(prefs.theme)
        if (prefs.billNotif !== undefined) setBillNotif(prefs.billNotif)
        if (prefs.paymentNotif !== undefined) setPaymentNotif(prefs.paymentNotif)
        if (prefs.complaintNotif !== undefined) setComplaintNotif(prefs.complaintNotif)
        if (prefs.supplyNotif !== undefined) setSupplyNotif(prefs.supplyNotif)
      } catch { /* ignore */ }
    }
  }, [])

  const savePreferences = async () => {
    setSaving(true)
    const prefs = { language, theme, billNotif, paymentNotif, complaintNotif, supplyNotif }
    localStorage.setItem('swms:consumer:settings', JSON.stringify(prefs))
    try {
      await Promise.all([
        updateSettingByKey('consumer_language', language),
        updateSettingByKey('consumer_theme', theme),
        updateSettingByKey('consumer_notif_bill', billNotif),
        updateSettingByKey('consumer_notif_payment', paymentNotif),
        updateSettingByKey('consumer_notif_complaint', complaintNotif),
        updateSettingByKey('consumer_notif_supply', supplyNotif),
      ])
    } catch { /* saved locally */ }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/consumer/login')
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage your account and preferences</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Saved
          </div>
        )}
      </div>

      {/* Profile summary */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">Account</h2>
        </div>
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-100">
              <User className="h-7 w-7 text-sky-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{user?.name ?? 'Consumer'}</h3>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/consumer/profile')}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-100 transition"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* App Preferences */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">App Preferences</h2>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100"><Globe className="h-5 w-5 text-purple-600" /></div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Language</p>
                <p className="text-xs text-slate-500">Choose your preferred language</p>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-sky-500 cursor-pointer"
            >
              <option>English</option>
              <option>नेपाली</option>
              <option>हिंदी</option>
            </select>
          </div>
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100"><Palette className="h-5 w-5 text-orange-600" /></div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Theme</p>
                <p className="text-xs text-slate-500">Choose your app theme</p>
              </div>
            </div>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-sky-500 cursor-pointer"
            >
              <option>Light</option>
              <option>Dark</option>
              <option>Auto</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Notification Settings</h2>
          <button
            onClick={savePreferences}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 transition disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { label: 'New Bill Generated',  sub: 'Get notified when your bill is ready',   on: billNotif,      toggle: () => setBillNotif(v => !v),      bg: 'bg-amber-100',   icon: <Bell className="h-5 w-5 text-amber-600" /> },
            { label: 'Payment Received',    sub: 'Confirmation after successful payment',   on: paymentNotif,   toggle: () => setPaymentNotif(v => !v),    bg: 'bg-blue-100', icon: <Bell className="h-5 w-5 text-blue-600" /> },
            { label: 'Complaint Updates',   sub: 'Status changes on your tickets',          on: complaintNotif, toggle: () => setComplaintNotif(v => !v),  bg: 'bg-rose-100',    icon: <Bell className="h-5 w-5 text-rose-600" /> },
            { label: 'Supply Notices',      sub: 'Maintenance and interruption alerts',     on: supplyNotif,    toggle: () => setSupplyNotif(v => !v),     bg: 'bg-sky-100',     icon: <Bell className="h-5 w-5 text-sky-600" /> },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${row.bg}`}>{row.icon}</div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{row.label}</p>
                  <p className="text-xs text-slate-500">{row.sub}</p>
                </div>
              </div>
              <Toggle on={row.on} onToggle={row.toggle} />
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">Security</h2>
        </div>
        <div className="divide-y divide-slate-100">
          <button
            onClick={() => setShowPwModal(true)}
            className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100"><Lock className="h-5 w-5 text-amber-600" /></div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Change Password</p>
                <p className="text-xs text-slate-500">Update your account password</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-rose-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100"><LogOut className="h-5 w-5 text-rose-600" /></div>
              <div>
                <p className="text-sm font-semibold text-rose-700">Sign Out</p>
                <p className="text-xs text-slate-500">Sign out of your account</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* FAQ */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Frequently Asked Questions</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {FAQS.map((faq) => (
            <div key={faq.id}>
              <button
                onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition"
              >
                <p className="text-sm font-semibold text-slate-900 pr-4">{faq.q}</p>
                {expandedFaq === faq.id
                  ? <ChevronUp className="h-4 w-4 text-sky-600 shrink-0" />
                  : <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />}
              </button>
              {expandedFaq === faq.id && (
                <div className="px-5 pb-4">
                  <p className="text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* App Info */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">App Information</h2>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100"><Info className="h-5 w-5 text-blue-600" /></div>
              <p className="text-sm font-semibold text-slate-900">App Version</p>
            </div>
            <span className="text-sm font-semibold text-slate-700">1.0.0</span>
          </div>
          <button
            onClick={() => setShowTerms(true)}
            className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100"><FileText className="h-5 w-5 text-blue-600" /></div>
              <p className="text-sm font-semibold text-slate-900">Terms & Conditions</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </button>
          <button
            onClick={() => setShowPrivacy(true)}
            className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100"><Shield className="h-5 w-5 text-purple-600" /></div>
              <p className="text-sm font-semibold text-slate-900">Privacy Policy</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Contact Support */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Contact Support</h2>
        </div>
        <div className="p-5 space-y-3">
          <a href="tel:+977-1-4567890" className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 hover:bg-sky-50 hover:border-sky-200 transition">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100">
              <svg className="h-5 w-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Call Support</p>
              <p className="text-xs text-sky-600 font-semibold">+977-1-4567890</p>
              <p className="text-[10px] text-slate-400">Mon–Fri, 9AM–5PM</p>
            </div>
          </a>
          <a href="mailto:support@swms.gov.np" className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 hover:bg-sky-50 hover:border-sky-200 transition">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100">
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Email Support</p>
              <p className="text-xs text-blue-600 font-semibold">support@swms.gov.np</p>
              <p className="text-[10px] text-slate-400">Response within 24 hours</p>
            </div>
          </a>
        </div>
      </div>

      {showPwModal && <ChangePasswordModal onClose={() => setShowPwModal(false)} />}
      {showTerms && <ContentModal title="Terms & Conditions" content={TERMS_CONTENT} onClose={() => setShowTerms(false)} />}
      {showPrivacy && <ContentModal title="Privacy Policy" content={PRIVACY_CONTENT} onClose={() => setShowPrivacy(false)} />}
    </div>
  )
}