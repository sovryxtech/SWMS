import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, User, Camera, CheckCircle2, AlertTriangle,
  X, Phone, Mail, MapPin, Loader2, Eye, EyeOff,
} from 'lucide-react'

interface ProfileData {
  fullName: string
  email: string
  phone: string
  address: string
  employeeId: string
  role: string
  ward: string
  zone: string
}

interface PasswordData {
  current: string
  newPass: string
  confirm: string
}

export default function MeterReaderEditProfilePage() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState<ProfileData>({
    fullName:   'Hari Meter Reader',
    email:      'hari@swms.com.np',
    phone:      '9801234567',
    address:    'Kathmandu-16, New Baneshwor',
    employeeId: 'MR-00175',
    role:       'Meter Reader',
    ward:       'Ward 5',
    zone:       'Zone 2',
  })

  const [passwords, setPasswords] = useState<PasswordData>({
    current: '',
    newPass: '',
    confirm: '',
  })

  const [showCurrent, setShowCurrent]   = useState(false)
  const [showNew,     setShowNew]       = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [avatar,      setAvatar]        = useState<string | null>(null)
  const [saving,      setSaving]        = useState(false)
  const [savingPass,  setSavingPass]    = useState(false)
  const [success,     setSuccess]       = useState<string | null>(null)
  const [error,       setError]         = useState<string | null>(null)
  const [activeTab,   setActiveTab]     = useState<'profile' | 'password'>('profile')

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Photo must be less than 5MB'); return }
    const reader = new FileReader()
    reader.onload = () => setAvatar(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = () => {
    setError(null)
    if (!profile.fullName.trim()) { setError('Full name is required'); return }
    if (!profile.phone.trim())    { setError('Phone number is required'); return }

    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(null), 3000)
    }, 1000)
  }

  const handleSavePassword = () => {
    setError(null)
    if (!passwords.current.trim()) { setError('Current password is required'); return }
    if (passwords.newPass.length < 6) { setError('New password must be at least 6 characters'); return }
    if (passwords.newPass !== passwords.confirm) { setError('New passwords do not match'); return }

    setSavingPass(true)
    setTimeout(() => {
      setSavingPass(false)
      setPasswords({ current: '', newPass: '', confirm: '' })
      setSuccess('Password changed successfully!')
      setTimeout(() => setSuccess(null), 3000)
    }, 1000)
  }

  const field = (
    label: string,
    key: keyof ProfileData,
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
          <h1 className="text-2xl font-extrabold text-slate-900">Edit Profile</h1>
          <p className="mt-0.5 text-sm text-slate-500">Update your personal information</p>
        </div>
      </div>

      {/* Success / Error banners */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold text-emerald-800">{success}</p>
          <button onClick={() => setSuccess(null)} className="ml-auto text-emerald-500 hover:text-emerald-700">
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
          Profile Info
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
            activeTab === 'password' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Change Password
        </button>
      </div>

      {activeTab === 'profile' && (
        <div className="grid lg:grid-cols-[280px,1fr] gap-5">
          {/* Avatar */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 flex flex-col items-center gap-4">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 overflow-hidden ring-4 ring-white shadow-lg">
                {avatar ? (
                  <img src={avatar} alt="Profile" className="h-full w-full object-cover" />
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
              <p className="text-sm text-slate-500">{profile.role}</p>
              <p className="text-xs font-mono text-slate-400 mt-0.5">{profile.employeeId}</p>
            </div>
            <p className="text-xs text-slate-400 text-center">JPG, PNG up to 5MB</p>
          </div>

          {/* Form */}
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <h2 className="text-sm font-bold text-slate-800">Personal Information</h2>
              </div>
              <div className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field('Full Name *', 'fullName', 'Enter your full name', <User className="h-4 w-4" />)}
                {field('Employee ID', 'employeeId', 'Employee ID', <User className="h-4 w-4" />, true)}
                {field('Phone Number *', 'phone', '98XXXXXXXX', <Phone className="h-4 w-4" />)}
                {field('Email Address', 'email', 'example@swms.com.np', <Mail className="h-4 w-4" />)}
                <div className="sm:col-span-2">
                  {field('Address', 'address', 'Your address', <MapPin className="h-4 w-4" />)}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <h2 className="text-sm font-bold text-slate-800">Assignment Details</h2>
              </div>
              <div className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field('Role', 'role', 'Role', <User className="h-4 w-4" />, true)}
                {field('Ward', 'ward', 'Assigned ward', <MapPin className="h-4 w-4" />, true)}
                {field('Zone', 'zone', 'Assigned zone', <MapPin className="h-4 w-4" />, true)}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate('/meter-reader/settings')}
                className="flex-1 rounded-xl border border-slate-300 bg-white py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : <><CheckCircle2 className="h-4 w-4" />Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'password' && (
        <div className="max-w-lg">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">Change Password</h2>
            </div>
            <div className="p-5 space-y-4">
              {(
                [
                  { label: 'Current Password', key: 'current' as const, show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
                  { label: 'New Password', key: 'newPass' as const, show: showNew, toggle: () => setShowNew(!showNew) },
                  { label: 'Confirm New Password', key: 'confirm' as const, show: showConfirm, toggle: () => setShowConfirm(!showConfirm) },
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
              <p className="text-xs text-slate-500">Password must be at least 6 characters long.</p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setPasswords({ current: '', newPass: '', confirm: '' })}
                  className="flex-1 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePassword}
                  disabled={savingPass}
                  className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {savingPass ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : <><CheckCircle2 className="h-4 w-4" />Update Password</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
