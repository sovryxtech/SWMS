import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Globe, Palette, Lock, LogOut, Bell, ChevronRight,
  User, Shield, Info, FileText, CheckCircle2, Loader2,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logout } from '@/store/authSlice'
import { updateSettingByKey } from '@/services/settings'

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

      {/* Profile */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">Profile Information</h2>
        </div>
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-100">
              <User className="h-7 w-7 text-sky-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{user?.name ?? 'Consumer'}</h3>
              <p className="text-sm text-slate-500 capitalize">{user?.role?.replace('_', ' ') ?? 'Consumer'}</p>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/consumer/edit-profile')}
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
            onClick={() => navigate('/consumer/edit-profile#password')}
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
          <button onClick={() => window.open('/terms', '_blank')} className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100"><FileText className="h-5 w-5 text-blue-600" /></div>
              <p className="text-sm font-semibold text-slate-900">Terms & Conditions</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </button>
          <button onClick={() => window.open('/privacy', '_blank')} className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100"><Shield className="h-5 w-5 text-purple-600" /></div>
              <p className="text-sm font-semibold text-slate-900">Privacy Policy</p>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  )
}