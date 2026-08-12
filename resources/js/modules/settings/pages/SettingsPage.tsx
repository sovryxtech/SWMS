import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Camera, CheckCircle2, CreditCard, KeyRound, Loader2, Lock, Save, Server, ShieldCheck, User, X, Eye, EyeOff } from 'lucide-react'
import { useT } from '@/i18n'
import { Panel, SectionHeader, formInp, formLbl } from '@/components/admin'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { useAppSelector, useAppDispatch, useQuery } from '@/hooks'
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
  const t = useT()
  const user = useAppSelector((s) => s.auth.user)
  const dispatch = useAppDispatch()
  const role = user?.role?.replace(/_/g, ' ') ?? t('systemAdministrator')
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
  const [gatewaySaving, setGatewaySaving] = useState(false)
  const [gatewaySaved, setGatewaySaved] = useState(false)
  const [gatewayConfig, setGatewayConfig] = useState({
    provider: '',
    merchant_id: '',
    merchant_code: '',
    api_key: '',
    secret_key: '',
    environment: 'sandbox',
    is_enabled: true,
  })

  const { data: settingsData, loading } = useQuery({
    key: 'settings.list',
    fetcher: async () => {
      const res = await listSettings()
      return Array.isArray(res) ? res : res.data ?? []
    },
    ttl: 60_000,
  })

  useEffect(() => {
    if (settingsData) {
      setSettings(settingsData as Setting[])
      const gateway = (settingsData as Setting[]).find((s) => s.key === 'organization.payment_gateway')?.value
      if (gateway && typeof gateway === 'object') {
        setGatewayConfig((prev) => ({ ...prev, ...(gateway as typeof gatewayConfig) }))
      }
    }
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
      alert(t('failedSaveSettings'))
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
      alert(t('failedUpdateProfile'))
      setProfileSaving(false)
    }
  }

  const handleGatewaySave = async () => {
    setGatewaySaving(true)
    await updateSettingByKey('organization.payment_gateway', gatewayConfig)
    setGatewaySaved(true)
    setGatewaySaving(false)
    setTimeout(() => setGatewaySaved(false), 2500)
  }

  const handlePasswordSave = async () => {
    setPasswordError('')
    if (!passwords.current.trim()) { setPasswordError(t('currentPasswordRequired')); return }
    if (passwords.newPass.length < 6) { setPasswordError(t('newPasswordMinLength')); return }
    if (passwords.newPass !== passwords.confirm) { setPasswordError(t('passwordsDoNotMatch')); return }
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
      setPasswordError(d?.errors ? Object.values(d.errors).flat().join('\n') : (d?.message ?? axiosErr.message ?? t('failedChangePassword')))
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
        title={t('settings')}
        description={t('manageAccountPrefs')}
        actions={
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saved ? t('recordSaved') : t('save')}
          </Button>
        }
      />


      
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <Panel title={t('profileDetails')} description={t('profileDetailsDesc')}>
          {profileSaved && (
            <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {t('profileUpdated')}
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
                      <span className="text-[10px] text-slate-500 font-medium">{t('photo')}</span>
                    </div>
                  )}
                </button>
                {(photoPreview || user?.profile_photo) && (
                  <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                    className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                    <X size={12} /> {t('remove')}
                  </button>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <label className={formLbl}>{t('name')}</label>
                <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className={formInp} />
                <label className={`${formLbl} mt-3`}>{t('emailAddress')}</label>
                <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} className={formInp} />
                <label className={`${formLbl} mt-3`}>{t('phone')}</label>
                <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className={formInp} />
                <div className="mt-4">
                  <Button variant="primary" size="sm" onClick={handleProfileSave} disabled={profileSaving}>
                    {profileSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {t('updateProfile')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title={t('accessSummary')} description={t('accessSummaryDesc')}>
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
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> {t('account')}
                </span>
                <StatusBadge status="active" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <KeyRound className="h-4 w-4 text-blue-600" /> {t('mfa')}
                </span>
                <StatusBadge status="pending" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Lock className="h-4 w-4 text-violet-600" /> {t('session')}
                </span>
                <span className="text-xs font-semibold text-slate-700">{t('sessionDuration')}</span>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Organization payment gateway" description="Payment credentials used by this office organization.">
        <div className="space-y-4 p-5">
          {gatewaySaved && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> Payment gateway configuration saved.
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={formLbl}>Gateway Provider</label>
              <input value={gatewayConfig.provider} onChange={(e) => setGatewayConfig((p) => ({ ...p, provider: e.target.value }))} placeholder="eSewa / Khalti / Fonepay" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Environment</label>
              <select value={gatewayConfig.environment} onChange={(e) => setGatewayConfig((p) => ({ ...p, environment: e.target.value }))} className={formInp}>
                <option value="sandbox">Sandbox</option>
                <option value="production">Production</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>Merchant ID</label>
              <input value={gatewayConfig.merchant_id} onChange={(e) => setGatewayConfig((p) => ({ ...p, merchant_id: e.target.value }))} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Merchant Code</label>
              <input value={gatewayConfig.merchant_code} onChange={(e) => setGatewayConfig((p) => ({ ...p, merchant_code: e.target.value }))} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>API Key</label>
              <input value={gatewayConfig.api_key} onChange={(e) => setGatewayConfig((p) => ({ ...p, api_key: e.target.value }))} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Secret Key</label>
              <input type="password" value={gatewayConfig.secret_key} onChange={(e) => setGatewayConfig((p) => ({ ...p, secret_key: e.target.value }))} className={formInp} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={gatewayConfig.is_enabled} onChange={(e) => setGatewayConfig((p) => ({ ...p, is_enabled: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
            Enable online payments for this organization
          </label>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <span className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-blue-600" /> Current status: {gatewayConfig.is_enabled ? 'Enabled' : 'Disabled'}</span>
            <Button variant="primary" size="sm" onClick={handleGatewaySave} disabled={gatewaySaving}>
              {gatewaySaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {t('save')}
            </Button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={t('notificationPreferences')} description={t('notificationPreferencesDesc')}>
          <div className="px-5">
            <PreferenceToggle label={t('billingAlerts')} description={t('billingAlertsDesc')}
              checked={getSetting('notifications.billing_alerts')} onChange={(v) => toggleSetting('notifications.billing_alerts', v)} />
            <PreferenceToggle label={t('complaintEscalation')} description={t('complaintEscalationDesc')}
              checked={getSetting('notifications.complaint_escalation')} onChange={(v) => toggleSetting('notifications.complaint_escalation', v)} />
            <PreferenceToggle label={t('inventoryWarnings')} description={t('inventoryWarningsDesc')}
              checked={getSetting('notifications.inventory_warnings')} onChange={(v) => toggleSetting('notifications.inventory_warnings', v)} />
            <PreferenceToggle label={t('emailSummaries')} description={t('emailSummariesDesc')}
              checked={getSetting('notifications.email_summaries')} onChange={(v) => toggleSetting('notifications.email_summaries', v)} />
          </div>
        </Panel>

        <Panel title={t('changePassword')} description={t('changePasswordDesc')}>
          {passwordSaved && (
            <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {t('passwordChanged')}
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
              <label className={formLbl}>{t('currentPassword')}</label>
              <div className="relative">
                <input
                  type={showPw.current ? 'text' : 'password'}
                  value={passwords.current}
                  onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                  className={`${formInp} pr-10`}
                  placeholder={t('enterCurrentPassword')}
                />
                <button type="button" onClick={() => setShowPw((p) => ({ ...p, current: !p.current }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className={formLbl}>{t('newPassword')}</label>
              <div className="relative">
                <input
                  type={showPw.newPass ? 'text' : 'password'}
                  value={passwords.newPass}
                  onChange={(e) => setPasswords((p) => ({ ...p, newPass: e.target.value }))}
                  className={`${formInp} pr-10`}
                  placeholder={t('enterNewPassword')}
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
                      { label: t('weak'), color: 'bg-red-500', min: 0 },
                      { label: t('fair'), color: 'bg-orange-500', min: 2 },
                      { label: t('good'), color: 'bg-yellow-500', min: 3 },
                      { label: t('strong'), color: 'bg-lime-500', min: 4 },
                      { label: t('veryStrong'), color: 'bg-emerald-500', min: 5 },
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
              <label className={formLbl}>{t('confirmNewPassword')}</label>
              <div className="relative">
                <input
                  type={showPw.confirm ? 'text' : 'password'}
                  value={passwords.confirm}
                  onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                  className={`${formInp} pr-10`}
                  placeholder={t('confirmNewPasswordPlaceholder')}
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
                      <span className="text-xs font-semibold text-emerald-600">{t('passwordsMatch')}</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={14} className="text-rose-500" />
                      <span className="text-xs font-semibold text-rose-500">{t('passwordsDoNotMatch')}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="pt-1">
              <Button variant="primary" size="sm" onClick={handlePasswordSave} disabled={passwordSaving}>
                {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                {t('updatePassword')}
              </Button>
            </div>
          </div>
        </Panel>

        <Panel title={t('apiConfiguration')} description={t('apiConfigurationDesc')}>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Server className="h-4 w-4 text-blue-600" /> {t('backendProxy')}
              </div>
              <code className="rounded bg-white px-2 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">/api</code>
              <p className="mt-3 text-xs text-slate-500">{t('laravelServiceDesc')}</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {t('serviceStatus')}
              </div>
              <StatusBadge status="active" />
              <p className="mt-3 text-xs text-slate-500">{t('viteProxyDesc')}</p>
            </div>
            <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
              <label>
                <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t('supportEmail')}</span>
                <input className="form-input" readOnly value="support@swms.local" />
              </label>
              <label>
                <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t('helpdeskPhone')}</span>
                <input className="form-input" readOnly value="+977-9800003008" />
              </label>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
