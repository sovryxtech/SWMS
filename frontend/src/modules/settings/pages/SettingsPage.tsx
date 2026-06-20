import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Camera, CheckCircle2, KeyRound, Loader2, Lock, Save, Server, ShieldCheck, User, X, Eye, EyeOff } from 'lucide-react'
import { Panel, SectionHeader, formInp, formLbl } from '@/components/admin'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { useAppSelector, useAppDispatch, useQuery } from '@/hooks'
import { Link, useLocation } from 'react-router-dom'
import { listSettings, updateSettingByKey, updateProfile } from '@/services/settings'
import { setUser } from '@/store/authSlice'

interface Setting {
  id: number
  key: string
  group: string | null
  value: Record<string, unknown> | string | boolean | null
  description: string | null
}

function PreferenceToggle({
  label, description, checked, onChange,
}: {
  label: string; description: string; checked: boolean; onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-start justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0">
      <span>
        <span className="block text-sm font-semibold text-slate-900">{label}</span>
        <span className="mt-1 block text-xs text-slate-500">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
    </label>
  )
}

export default function SettingsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const dispatch = useAppDispatch()
  const { pathname } = useLocation()
  const role = user?.role?.replace(/_/g, ' ') ?? 'System Administrator'
  const photoInputRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '' })
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [settings, setSettings] = useState<Setting[]>([])
  const [saving, setSaving] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [showPw, setShowPw] = useState({ current: false, newPass: false, confirm: false })
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const { data: settingsData, loading } = useQuery({
    key: 'settings.list',
    fetcher: async () => {
      const res = await listSettings()
      return Array.isArray(res) ? res : res.data ?? []
    },
    ttl: 60_000,
  })

  useEffect(() => {
    if (settingsData) setSettings(settingsData as Setting[])
  }, [settingsData])

  const getSetting = (key: string): boolean => {
    const s = settings.find((s) => s.key === key)
    return s?.value === true || s?.value === 'true' || s?.value === '1'
  }

  const toggleSetting = (key: string, value: boolean) => {
    setSettings((prev) => prev.map((s) => (s.key === key ? { ...s, value } : s)))
  }

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    try {
      for (const s of settings) {
        await updateSettingByKey(s.key, s.value)
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      alert('Failed to save settings')
    }
    setSaving(false)
  }

  const handleProfileSave = async () => {
    setProfileSaving(true)
    try {
      const hasPhoto = photoFile != null
      let result: Record<string, unknown>
      if (hasPhoto) {
        const fd = new FormData()
        fd.append('name', profile.name)
        fd.append('email', profile.email)
        fd.append('phone', profile.phone)
        fd.append('profile_photo', photoFile)
        result = await updateProfile(fd)
      } else {
        result = await updateProfile(profile)
      }
      dispatch(setUser(result))
      setProfileSaved(true)
      setProfileSaving(false)
      setTimeout(() => setProfileSaved(false), 3000)
    } catch {
      alert('Failed to update profile')
      setProfileSaving(false)
    }
  }

  const handlePasswordSave = async () => {
    setPasswordError('')
    if (!passwords.current.trim()) { setPasswordError('Current password is required'); return }
    if (passwords.newPass.length < 6) { setPasswordError('New password must be at least 6 characters'); return }
    if (passwords.newPass !== passwords.confirm) { setPasswordError('New passwords do not match'); return }
    setPasswordSaving(true)
    try {
      await updateProfile({
        current_password: passwords.current,
        password: passwords.newPass,
        password_confirmation: passwords.confirm,
      })
      setPasswords({ current: '', newPass: '', confirm: '' })
      setPasswordSaved(true)
      setTimeout(() => setPasswordSaved(false), 3000)
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
      const d = axiosErr.response?.data
      setPasswordError(d?.errors ? Object.values(d.errors).flat().join('\n') : (d?.message ?? axiosErr.message ?? 'Failed to change password'))
    }
    setPasswordSaving(false)
  }

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="System Settings"
        description="Manage profile details, access controls, notifications, and API configuration."
        actions={
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saved ? ' Saved' : ' Save Changes'}
          </Button>
        }
      />

      {/* Sub-navigation */}
      <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {[
          { to: '/settings', label: 'Profile' },
          { to: '/settings/billing', label: 'Billing Configuration' },
          { to: '/settings/organization-website', label: 'Organization & Website Management' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`flex-1 rounded-lg px-4 py-2 text-center text-sm font-semibold transition ${
              pathname === item.to
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <Panel title="Profile Details" description="Account information used across the admin portal.">
          {profileSaved && (
            <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Profile updated successfully
            </div>
          )}
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-20 h-20 rounded-full border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden hover:border-blue-500 transition"
                >
                  <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) { setPhotoFile(file); setPhotoPreview(URL.createObjectURL(file)) }
                  }} />
                  {photoPreview || user?.profile_photo ? (
                    <img src={photoPreview ?? user?.profile_photo ?? ''} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Camera size={20} className="text-slate-400" />
                      <span className="text-[10px] text-slate-500 font-medium">Photo</span>
                    </div>
                  )}
                </button>
                {(photoPreview || user?.profile_photo) && (
                  <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                    className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                    <X size={12} /> Remove
                  </button>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <label className={formLbl}>Name</label>
                <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className={formInp} />
                <label className={`${formLbl} mt-3`}>Email</label>
                <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} className={formInp} />
                <label className={`${formLbl} mt-3`}>Phone</label>
                <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className={formInp} />
                <div className="mt-4">
                  <Button variant="primary" size="sm" onClick={handleProfileSave} disabled={profileSaving}>
                    {profileSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Update Profile
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Access Summary" description="Current account state and security posture.">
          <div className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{user?.name ?? 'Admin Officer'}</p>
                <p className="text-xs capitalize text-slate-500">{role}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> Account
                </span>
                <StatusBadge status="active" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <KeyRound className="h-4 w-4 text-blue-600" /> MFA
                </span>
                <StatusBadge status="pending" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Lock className="h-4 w-4 text-violet-600" /> Session
                </span>
                <span className="text-xs font-semibold text-slate-700">30 minutes</span>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Notification Preferences" description="Alerts shown in the admin header and sent to staff.">
          <div className="px-5">
            <PreferenceToggle label="Billing alerts" description="Generated bills, overdue balances, and payment exceptions."
              checked={getSetting('notifications.billing_alerts')} onChange={(v) => toggleSetting('notifications.billing_alerts', v)} />
            <PreferenceToggle label="Complaint escalation" description="High priority or aging complaints requiring review."
              checked={getSetting('notifications.complaint_escalation')} onChange={(v) => toggleSetting('notifications.complaint_escalation', v)} />
            <PreferenceToggle label="Inventory warnings" description="Low-stock and reorder threshold notifications."
              checked={getSetting('notifications.inventory_warnings')} onChange={(v) => toggleSetting('notifications.inventory_warnings', v)} />
            <PreferenceToggle label="Email summaries" description="Daily operational digest delivered to the account email."
              checked={getSetting('notifications.email_summaries')} onChange={(v) => toggleSetting('notifications.email_summaries', v)} />
          </div>
        </Panel>

        <Panel title="Change Password" description="Update your account password.">
          {passwordSaved && (
            <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Password changed successfully
            </div>
          )}
          {passwordError && (
            <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {passwordError}
            </div>
          )}
          <div className="space-y-4 p-5">
            {/* Current Password */}
            <div>
              <label className={formLbl}>Current Password</label>
              <div className="relative">
                <input
                  type={showPw.current ? 'text' : 'password'}
                  value={passwords.current}
                  onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                  className={`${formInp} pr-10`}
                  placeholder="Enter current password"
                />
                <button type="button" onClick={() => setShowPw((p) => ({ ...p, current: !p.current }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className={formLbl}>New Password</label>
              <div className="relative">
                <input
                  type={showPw.newPass ? 'text' : 'password'}
                  value={passwords.newPass}
                  onChange={(e) => setPasswords((p) => ({ ...p, newPass: e.target.value }))}
                  className={`${formInp} pr-10`}
                  placeholder="Enter new password"
                />
                <button type="button" onClick={() => setShowPw((p) => ({ ...p, newPass: !p.newPass }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw.newPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwords.newPass && (
                <div className="mt-2">
                  {(() => {
                    const checks = [
                      passwords.newPass.length >= 8,
                      /[a-z]/.test(passwords.newPass),
                      /[A-Z]/.test(passwords.newPass),
                      /\d/.test(passwords.newPass),
                      /[^a-zA-Z0-9]/.test(passwords.newPass),
                    ]
                    const score = checks.filter(Boolean).length
                    const bars = [
                      { label: 'Weak', color: 'bg-red-500', min: 0 },
                      { label: 'Fair', color: 'bg-orange-500', min: 2 },
                      { label: 'Good', color: 'bg-yellow-500', min: 3 },
                      { label: 'Strong', color: 'bg-lime-500', min: 4 },
                      { label: 'Very strong', color: 'bg-emerald-500', min: 5 },
                    ]
                    const bar = [...bars].reverse().find((b) => score >= b.min) ?? bars[0]
                    return (
                      <>
                        <div className="flex gap-1">
                          {bars.map((b, i) => (
                            <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= score ? bar.color : 'bg-slate-200'}`} />
                          ))}
                        </div>
                        <p className={`mt-1 text-xs font-semibold ${score < 2 ? 'text-red-600' : score < 3 ? 'text-orange-600' : score < 4 ? 'text-yellow-600' : score < 5 ? 'text-lime-600' : 'text-emerald-600'}`}>
                          {bar.label}
                        </p>
                      </>
                    )
                  })()}
                </div>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <label className={formLbl}>Confirm New Password</label>
              <div className="relative">
                <input
                  type={showPw.confirm ? 'text' : 'password'}
                  value={passwords.confirm}
                  onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                  className={`${formInp} pr-10`}
                  placeholder="Confirm new password"
                />
                <button type="button" onClick={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwords.confirm && passwords.newPass && (
                <div className="mt-1.5 flex items-center gap-1.5">
                  {passwords.newPass === passwords.confirm ? (
                    <>
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      <span className="text-xs font-semibold text-emerald-600">Passwords match</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={14} className="text-rose-500" />
                      <span className="text-xs font-semibold text-rose-500">Passwords do not match</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="pt-1">
              <Button variant="primary" size="sm" onClick={handlePasswordSave} disabled={passwordSaving}>
                {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                Update Password
              </Button>
            </div>
          </div>
        </Panel>

        <Panel title="API Configuration" description="Development proxy and backend service status.">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Server className="h-4 w-4 text-blue-600" /> Backend Proxy
              </div>
              <code className="rounded bg-white px-2 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">/api</code>
              <p className="mt-3 text-xs text-slate-500">Laravel service on port 8000 in development.</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Service Status
              </div>
              <StatusBadge status="active" />
              <p className="mt-3 text-xs text-slate-500">Requests are routed through the Vite proxy.</p>
            </div>
            <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
              <label>
                <span className="mb-1.5 block text-xs font-semibold text-slate-500">Support Email</span>
                <input className="form-input" readOnly value="support@swms.local" />
              </label>
              <label>
                <span className="mb-1.5 block text-xs font-semibold text-slate-500">Helpdesk Phone</span>
                <input className="form-input" readOnly value="+977-9800003008" />
              </label>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
