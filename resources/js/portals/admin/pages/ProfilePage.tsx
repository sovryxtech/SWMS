import { useCallback, useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import {
  AlertTriangle, Bell, Camera, CheckCircle2, Copy, Eye, EyeOff,
  KeyRound, Loader2, Lock, Mail, Phone, RefreshCw, ShieldAlert,
  ShieldCheck, User, X,
} from 'lucide-react'
import { useT } from '@/i18n'
import { Panel, SectionHeader, SegmentedTabs, formInp, formLbl } from '@/components/admin'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { useAppSelector, useAppDispatch } from '@/hooks'
import {
  updateProfile,
  fetchTwoFactorStatus,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  listSettings,
  updateSettingByKey,
  type TwoFactorState,
} from '@/services/settings'
import { setUser } from '@/store/authSlice'
import { useQuery, invalidateCache } from '@/hooks/useQuery'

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

function PasswordInput({
  label, value, onChange, placeholder, show, onToggle,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; show: boolean; onToggle: () => void
}) {
  return (
    <div>
      <label className={formLbl}>{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${formInp} pr-10`}
          placeholder={placeholder}
        />
        <button type="button" onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const t = useT()
  const user = useAppSelector((s) => s.auth.user)
  const dispatch = useAppDispatch()

  const [activeTab, setActiveTab] = useState<'personal' | 'security' | 'notifications'>('personal')
  const [profile, setProfile] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '' })
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [profileError, setProfileError] = useState('')

  // Password state
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [showPw, setShowPw] = useState({ current: false, newPass: false, confirm: false })
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  // 2FA state
  const [twoFactor, setTwoFactor] = useState<TwoFactorState>({ enabled: false, confirmed_at: null })
  const [tfLoading, setTfLoading] = useState(true)
  const [tfError, setTfError] = useState('')
  const [tfBusy, setTfBusy] = useState(false)
  const [setup, setSetup] = useState<{ secret: string; otpauth_url: string } | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [verifyCode, setVerifyCode] = useState('')
  const [disableCode, setDisableCode] = useState('')
  const [copied, setCopied] = useState(false)

  // Notifications state
  const [settings, setSettings] = useState<Setting[]>([])
  const [notifSaving, setNotifSaving] = useState(false)
  const [notifSaved, setNotifSaved] = useState(false)

  const loadTwoFactor = useCallback(async () => {
    try {
      const s = await fetchTwoFactorStatus()
      setTwoFactor(s)
      setTfError('')
    } catch {
      setTfError('Failed to load two-factor authentication status.')
    } finally {
      setTfLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTwoFactor()
  }, [loadTwoFactor])

  const { data: settingsData, loading: settingsLoading } = useQuery({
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
    }
  }, [settingsData])

  const getSetting = (key: string): boolean => {
    const s = settings.find((s) => s.key === key)
    return s?.value === true || s?.value === 'true' || s?.value === '1'
  }

  const toggleSetting = (key: string, value: boolean) => {
    setSettings((prev) => prev.map((s) => (s.key === key ? { ...s, value } : s)))
  }

  const handleProfileSave = async () => {
    setProfileError('')
    if (!profile.name.trim()) { setProfileError('Name is required.'); return }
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
      setTimeout(() => setProfileSaved(false), 3000)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
      setProfileError(e.response?.data?.message ?? e.message ?? 'Failed to update profile.')
    }
    setProfileSaving(false)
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
      const e = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
      const d = e.response?.data
      setPasswordError(d?.errors ? Object.values(d.errors).flat().join('\n') : (d?.message ?? e.message ?? t('failedChangePassword')))
    }
    setPasswordSaving(false)
  }

  const handleSetup = async () => {
    setTfError('')
    setTfBusy(true)
    try {
      const s = await setupTwoFactor()
      setSetup(s)
      const url = await QRCode.toDataURL(s.otpauth_url, { margin: 1, width: 240 })
      setQrDataUrl(url)
      setVerifyCode('')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setTfError(e.response?.data?.message ?? e.message ?? 'Failed to start 2FA setup.')
    }
    setTfBusy(false)
  }

  const handleEnable = async () => {
    setTfError('')
    if (!verifyCode.trim()) { setTfError(t('twoFactorCodeRequired')); return }
    setTfBusy(true)
    try {
      const s = await enableTwoFactor(verifyCode.trim())
      setTwoFactor(s)
      setSetup(null)
      setQrDataUrl(null)
      setVerifyCode('')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setTfError(e.response?.data?.message ?? e.message ?? 'Verification failed.')
    }
    setTfBusy(false)
  }

  const handleDisable = async () => {
    setTfError('')
    if (!disableCode.trim()) { setTfError(t('twoFactorCodeRequired')); return }
    setTfBusy(true)
    try {
      const s = await disableTwoFactor(disableCode.trim())
      setTwoFactor(s)
      setDisableCode('')
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setTfError(e.response?.data?.message ?? e.message ?? 'Failed to disable 2FA.')
    }
    setTfBusy(false)
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore clipboard errors */
    }
  }

  const handleNotifSave = async () => {
    setNotifSaving(true)
    try {
      for (const s of settings) {
        if (s.key.startsWith('notifications.')) {
          await updateSettingByKey(s.key, s.value)
        }
      }
      invalidateCache('settings.list')
      setNotifSaved(true)
      setTimeout(() => setNotifSaved(false), 2000)
    } catch {
      /* ignore */
    }
    setNotifSaving(false)
  }

  const memberSince = user?.created_at ? new Date(user.created_at).getFullYear() : '—'

  return (
    <div className="space-y-5">
      <SectionHeader title={t('myProfile')} description={t('profilePageDesc')} />

      <SegmentedTabs<'personal' | 'security' | 'notifications'>
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { value: 'personal', label: t('tabPersonalInfo'), icon: User },
          { value: 'security', label: t('tabSecurity'), icon: KeyRound },
          { value: 'notifications', label: t('tabNotifications'), icon: Bell },
        ]}
      />

      {activeTab === 'personal' && (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <Panel title={t('accountOverview')} description={t('accountOverviewDesc')}>
            <div className="flex flex-col items-center gap-3 p-5">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full ring-4 ring-white shadow-lg">
                  {photoPreview ? (
                    <img src={photoPreview} alt="" className="h-full w-full object-cover" />
                  ) : user?.profile_photo ? (
                    <img src={user.profile_photo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-600 to-sky-400 text-3xl font-bold text-white">
                      {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition hover:bg-blue-700"
                >
                  <Camera className="h-4 w-4" />
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) { setProfileError(t('photoSizeHint')); return }
                        setPhotoFile(file)
                        setPhotoPreview(URL.createObjectURL(file))
                      }
                    }}
                  />
                </button>
              </div>
              <div className="text-center">
                <p className="text-base font-bold text-slate-900">{user?.name}</p>
                <p className="text-sm capitalize text-slate-500">{user?.role?.replace(/_/g, ' ')}</p>
              </div>
              <div className="w-full space-y-2">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" /> {t('account')}
                  </span>
                  <StatusBadge status={user?.is_active ? 'active' : 'suspended'} />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <KeyRound className="h-4 w-4 text-blue-600" /> {t('mfa')}
                  </span>
                  <StatusBadge status={twoFactor.enabled ? 'active' : 'pending'} />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-xs font-semibold text-slate-600">{t('memberSince')}</span>
                  <span className="text-xs font-semibold text-slate-700">{memberSince}</span>
                </div>
              </div>
            </div>
          </Panel>

          <Panel title={t('personalDetails')} description={t('personalDetailsDesc')}>
            {profileSaved && (
              <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {t('profileUpdated')}
              </div>
            )}
            {profileError && (
              <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                <AlertTriangle className="h-4 w-4 shrink-0" /> {profileError}
              </div>
            )}
            <div className="space-y-4 p-5">
              <div>
                <label className={formLbl}>{t('name')}</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className={`${formInp} pl-9`} />
                </div>
              </div>
              <div>
                <label className={formLbl}>{t('emailAddress')}</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} className={`${formInp} pl-9`} />
                </div>
              </div>
              <div>
                <label className={formLbl}>{t('phone')}</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className={`${formInp} pl-9`} />
                </div>
              </div>
              <p className="text-xs text-slate-400">{t('photoSizeHint')}</p>
              <Button variant="primary" size="sm" onClick={handleProfileSave} disabled={profileSaving}>
                {profileSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {t('updateProfile')}
              </Button>
            </div>
          </Panel>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title={t('changePassword')} description={t('changePasswordDesc')}>
            {passwordSaved && (
              <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {t('passwordChanged')}
              </div>
            )}
            {passwordError && (
              <div className="mx-5 mt-5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                <AlertTriangle className="h-4 w-4 shrink-0" /> {passwordError}
              </div>
            )}
            <div className="space-y-4 p-5">
              <PasswordInput label={t('currentPassword')} value={passwords.current} onChange={(v) => setPasswords((p) => ({ ...p, current: v }))} placeholder={t('enterCurrentPassword')} show={showPw.current} onToggle={() => setShowPw((p) => ({ ...p, current: !p.current }))} />
              <PasswordInput label={t('newPassword')} value={passwords.newPass} onChange={(v) => setPasswords((p) => ({ ...p, newPass: v }))} placeholder={t('enterNewPassword')} show={showPw.newPass} onToggle={() => setShowPw((p) => ({ ...p, newPass: !p.newPass }))} />
              <PasswordInput label={t('confirmNewPassword')} value={passwords.confirm} onChange={(v) => setPasswords((p) => ({ ...p, confirm: v }))} placeholder={t('confirmNewPasswordPlaceholder')} show={showPw.confirm} onToggle={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))} />
              {passwords.newPass && (
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  {passwords.newPass === passwords.confirm && passwords.confirm
                    ? <><CheckCircle2 size={14} className="text-emerald-600" /><span className="text-emerald-600">{t('passwordsMatch')}</span></>
                    : <><AlertTriangle size={14} className="text-rose-500" /><span className="text-rose-500">{t('passwordsDoNotMatch')}</span></>}
                </div>
              )}
              <Button variant="primary" size="sm" onClick={handlePasswordSave} disabled={passwordSaving}>
                {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                {t('updatePassword')}
              </Button>
            </div>
          </Panel>

          <Panel title={t('twoFactorAuth')} description={t('twoFactorAuthDesc')}>
            {tfLoading ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
              </div>
            ) : (
              <div className="space-y-4 p-5">
                {tfError && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
                    <AlertTriangle className="h-4 w-4 shrink-0" /> {tfError}
                  </div>
                )}

                {!setup && twoFactor.enabled && (
                  <>
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-emerald-800">{t('twoFactorOn')}</p>
                        <p className="text-xs text-emerald-700">{twoFactor.confirmed_at ? new Date(twoFactor.confirmed_at).toLocaleString() : ''}</p>
                      </div>
                    </div>
                    <div>
                      <label className={formLbl}>{t('verifyCodeLabel')}</label>
                      <input value={disableCode} onChange={(e) => setDisableCode(e.target.value)} className={`${formInp} text-center font-mono tracking-widest`} placeholder={t('verifyCodePlaceholder')} maxLength={6} inputMode="numeric" />
                    </div>
                    <Button variant="danger" size="sm" onClick={handleDisable} disabled={tfBusy}>
                      {tfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldAlert className="h-4 w-4" />}
                      {t('disable2FA')}
                    </Button>
                  </>
                )}

                {!setup && !twoFactor.enabled && (
                  <>
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <ShieldAlert className="h-5 w-5 shrink-0 text-slate-500" />
                      <div>
                        <p className="text-sm font-bold text-slate-800">{t('twoFactorOff')}</p>
                        <p className="text-xs text-slate-500">{t('twoFactorAuthDesc')}</p>
                      </div>
                    </div>
                    <Button variant="primary" size="sm" onClick={handleSetup} disabled={tfBusy}>
                      {tfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                      {t('enable2FA')}
                    </Button>
                  </>
                )}

                {setup && !twoFactor.enabled && (
                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-slate-700">{t('scanQrCode')}</p>
                    <p className="text-xs text-slate-500">{t('scanQrCodeDesc')}</p>
                    <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-4">
                      {qrDataUrl ? (
                        <img src={qrDataUrl} alt="QR Code" className="h-52 w-52" />
                      ) : (
                        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-600">{t('manualEntry')}</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 break-all rounded-lg bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700 ring-1 ring-slate-200">
                        {setup.secret}
                      </code>
                      <Button variant="outline" size="sm" onClick={() => handleCopy(setup.secret)}>
                        {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                        {copied ? t('copied') : t('copy')}
                      </Button>
                    </div>
                    <div>
                      <label className={formLbl}>{t('verifyCodeLabel')}</label>
                      <input value={verifyCode} onChange={(e) => setVerifyCode(e.target.value)} className={`${formInp} text-center font-mono tracking-widest`} placeholder={t('verifyCodePlaceholder')} maxLength={6} inputMode="numeric" />
                    </div>
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" onClick={handleEnable} disabled={tfBusy}>
                        {tfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                        {t('verifyAndEnable')}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { setSetup(null); setQrDataUrl(null) }}>
                        <X className="h-4 w-4" /> {t('cancel')}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Panel>

          <Panel className="lg:col-span-2" title={t('sessionSecurity')} description={t('sessionSecurityDesc')}>
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                  <RefreshCw className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t('session')}</p>
                  <p className="text-xs text-slate-500">{t('sessionDuration')}</p>
                </div>
              </div>
              <StatusBadge status="active" />
            </div>
          </Panel>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title={t('emailPreferences')} description={t('notificationPreferencesDesc')}>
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

          <Panel title={t('smsPreferences')} description={t('notificationPreferencesDesc')}>
            <div className="px-5">
              <PreferenceToggle label={t('billingAlerts')} description={t('billingAlertsDesc')}
                checked={getSetting('notifications.sms_billing_alerts')} onChange={(v) => toggleSetting('notifications.sms_billing_alerts', v)} />
              <PreferenceToggle label={t('complaintEscalation')} description={t('complaintEscalationDesc')}
                checked={getSetting('notifications.sms_complaint_escalation')} onChange={(v) => toggleSetting('notifications.sms_complaint_escalation', v)} />
              <PreferenceToggle label={t('supplyNoticeNotif')} description={t('supplyNoticeNotifDesc')}
                checked={getSetting('notifications.sms_supply_notices')} onChange={(v) => toggleSetting('notifications.sms_supply_notices', v)} />
            </div>
            {settingsLoading && <p className="px-5 pb-4 text-xs text-slate-400">Loading...</p>}
          </Panel>

          <div className="lg:col-span-2 flex justify-end">
            <Button variant="primary" size="sm" onClick={handleNotifSave} disabled={notifSaving || settingsLoading}>
              {notifSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {notifSaved ? t('recordSaved') : t('save')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
