import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, User, Camera, CheckCircle2, AlertTriangle,
  X, Phone, Mail, Loader2, Eye, EyeOff,
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { fetchProfile } from '@/store/authSlice'
import { updateProfile } from '@/services/settings'
import { useT } from '@/i18n'

export default function MeterReaderEditProfilePage() {
  const t = useT() as any
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)

  const [profile, setProfile] = useState({
    fullName: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  })

  const [passwords, setPasswords] = useState({
    current: '',
    newPass: '',
    confirm: '',
  })

  const [showCurrent, setShowCurrent]   = useState(false)
  const [showNew,     setShowNew]       = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [avatarFile,  setAvatarFile]     = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [saving,      setSaving]        = useState(false)
  const [savingPass,  setSavingPass]    = useState(false)
  const [success,     setSuccess]       = useState<string | null>(null)
  const [error,       setError]         = useState<string | null>(null)
  const [activeTab,   setActiveTab]     = useState<'profile' | 'password'>('profile')

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError(t('photoSizeLimit5MB') || 'Photo must be less than 5MB'); return }
    setAvatarFile(file)
    const reader = new FileReader()
    reader.onload = () => setAvatarPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = async () => {
    setError(null)
    if (!profile.fullName.trim()) { setError(t('nameRequired')); return }
    if (!profile.phone.trim())    { setError(t('phoneRequired')); return }

    setSaving(true)
    try {
      if (avatarFile) {
        const fd = new FormData()
        fd.append('profile_photo', avatarFile)
        fd.append('name', profile.fullName.trim())
        fd.append('email', profile.email.trim())
        fd.append('phone', profile.phone.trim())
        await updateProfile(fd)
      } else {
        await updateProfile({
          name: profile.fullName.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
        })
      }
      dispatch(fetchProfile())
      setSuccess(t('profileUpdatedSuccess'))
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err?.response?.data?.message ?? err?.message ?? t('failedUpdateProfile')) || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleSavePassword = async () => {
    setError(null)
    if (!passwords.current.trim()) { setError(t('currentPasswordRequired')); return }
    if (passwords.newPass.length < 6) { setError(t('passwordLengthError')); return }
    if (passwords.newPass !== passwords.confirm) { setError(t('passwordsDoNotMatch')); return }

    setSavingPass(true)
    try {
      await updateProfile({
        current_password: passwords.current,
        password: passwords.newPass,
        password_confirmation: passwords.confirm,
      })
      dispatch(fetchProfile())
      setPasswords({ current: '', newPass: '', confirm: '' })
      setSuccess(t('passwordChangedSuccess'))
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError((err?.response?.data?.message ?? err?.message ?? t('failedChangePassword')) || 'Failed to change password')
    } finally {
      setSavingPass(false)
    }
  }

  const field = (
    label: string,
    key: 'fullName' | 'email' | 'phone',
    placeholder: string,
    icon: React.ReactNode,
    disabled = false,
  ) => (
    <div>
      <label className="text-xs font-semibold text-slate-700 block mb-1.5">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</div>
        <input
          type="text"
          value={profile[key]}
          onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
          disabled={disabled}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/meter-reader/settings')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('editProfile')}</h1>
          <p className="mt-0.5 text-sm text-slate-500">{t('personalInformation')}</p>
        </div>
      </div>

      {/* Success / Error banners */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3">
          <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
          <p className="text-sm font-semibold text-blue-800">{success}</p>
          <button onClick={() => setSuccess(null)} className="ml-auto text-blue-500 hover:text-blue-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-3">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <p className="text-sm font-semibold text-red-800">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 w-fit">
        <button
          onClick={() => setActiveTab('profile')}
          className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
            activeTab === 'profile' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('profileInfo')}
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
            activeTab === 'password' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {t('changePassword')}
        </button>
      </div>

      {activeTab === 'profile' && (
        <div className="grid lg:grid-cols-[280px,1fr] gap-5">
          {/* Avatar */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 flex flex-col items-center gap-4">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 overflow-hidden ring-4 ring-white shadow-lg">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Profile" className="h-full w-full object-cover" />
                ) : (user as any)?.profile_photo ? (
                  <img src={(user as any).profile_photo} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-12 w-12 text-blue-600" />
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition">
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="sr-only" />
              </label>
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-slate-900">{profile.fullName}</p>
              <p className="text-sm text-slate-500 capitalize">{t(user?.role) || user?.role?.replace('_', ' ') || t('meterReader')}</p>
              <p className="text-xs font-mono text-slate-400 mt-0.5">{user?.email ?? ''}</p>
            </div>
            <p className="text-xs text-slate-400 text-center">JPG, PNG up to 5MB</p>
          </div>

          {/* Form */}
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <h2 className="text-sm font-bold text-slate-800">{t('personalInformation')}</h2>
              </div>
              <div className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field(t('fullName') + ' *', 'fullName', t('enterFullName'), <User className="h-4 w-4" />)}
                {field(t('mobileNumber') + ' *', 'phone', '98XXXXXXXX', <Phone className="h-4 w-4" />)}
                {field(t('emailAddress') || 'Email Address', 'email', 'example@swms.com.np', <Mail className="h-4 w-4" />)}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate('/meter-reader/settings')}
                className="flex-1 rounded-xl border border-slate-300 bg-white py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" />{t('saving') || 'Saving...'}</> : <><CheckCircle2 className="h-4 w-4" />{t('saveChanges')}</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'password' && (
        <div className="max-w-lg">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('changePassword')}</h2>
            </div>
            <div className="p-5 space-y-4">
              {(
                [
                  { label: t('currentPassword'), key: 'current' as const, show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
                  { label: t('newPassword'), key: 'newPass' as const, show: showNew, toggle: () => setShowNew(!showNew) },
                  { label: t('confirmNewPassword'), key: 'confirm' as const, show: showConfirm, toggle: () => setShowConfirm(!showConfirm) },
                ]
              ).map(({ label, key, show, toggle }) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">{label} *</label>
                  <div className="relative">
                    <input
                      type={show ? 'text' : 'password'}
                      value={passwords[key]}
                      onChange={(e) => setPasswords((p) => ({ ...p, [key]: e.target.value }))}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                    />
                    <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}
              <p className="text-xs text-slate-500">{t('passwordLengthDesc')}</p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setPasswords({ current: '', newPass: '', confirm: '' })}
                  className="flex-1 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  {t('cancel')}
                </button>
                <button
                  onClick={handleSavePassword}
                  disabled={savingPass}
                  className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {savingPass ? <><Loader2 className="h-4 w-4 animate-spin" />{t('saving') || 'Saving...'}</> : <><CheckCircle2 className="h-4 w-4" />{t('updatePassword')}</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
