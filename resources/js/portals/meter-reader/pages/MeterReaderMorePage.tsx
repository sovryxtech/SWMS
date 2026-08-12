import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  History, CloudUpload, CheckSquare, Settings,
  LogOut, User, Bell, Shield, FileText, ChevronRight, LifeBuoy
} from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logout } from '@/store/authSlice'
import { fetchPendingCount } from '../services/meterReaderService'
import { useT } from '@/i18n'

const menuSections = [
  {
    titleKey: 'fieldOperations',
    title: 'Field Operations',
    items: [
      { to: '/meter-reader/history', icon: History, labelKey: 'readingHistory', label: 'Reading History', color: 'text-blue-600', bg: 'bg-blue-50' },
      { to: '/meter-reader/payment-history', icon: FileText, labelKey: 'paymentHistory', label: 'Payment History', color: 'text-blue-600', bg: 'bg-blue-50' },
      { to: '/meter-reader/tasks', icon: CheckSquare, labelKey: 'myTasks', label: 'My Tasks', color: 'text-purple-600', bg: 'bg-purple-50' },
      { to: '/meter-reader/sync', icon: CloudUpload, labelKey: 'syncData', label: 'Sync Data', color: 'text-amber-600', bg: 'bg-amber-50', badge: true },
    ],
  },
  {
    titleKey: 'accountSettings',
    title: 'Account & Settings',
    items: [
      { to: '/meter-reader/profile', icon: User, labelKey: 'myProfile', label: 'My Profile', color: 'text-slate-600', bg: 'bg-slate-50' },
      { to: '/meter-reader/settings', icon: Settings, labelKey: 'settings', label: 'Settings', color: 'text-slate-600', bg: 'bg-slate-50' },
      { to: '/meter-reader/notifications', icon: Bell, labelKey: 'notifications', label: 'Notifications', color: 'text-slate-600', bg: 'bg-slate-50' },
    ],
  },
  {
    titleKey: 'helpSupport',
    title: 'Help & Support',
    items: [
      { to: '/meter-reader/help-support', icon: LifeBuoy, labelKey: 'navHelpSupport', label: 'Help & Support', color: 'text-blue-600', bg: 'bg-blue-50' },
      { to: '/meter-reader/privacy', icon: Shield, labelKey: 'privacyPolicy', label: 'Privacy Policy', color: 'text-slate-600', bg: 'bg-slate-50' },
      { to: '/meter-reader/terms', icon: FileText, labelKey: 'termsOfService', label: 'Terms of Service', color: 'text-slate-600', bg: 'bg-slate-50' },
    ],
  },
]

export default function MeterReaderMorePage() {
  const t = useT() as any
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((s) => s.auth.user)
  const [pending, setPending] = useState(0)

  useEffect(() => {
    fetchPendingCount().then(setPending).catch(() => setPending(0))
  }, [])

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/meter-reader/login')
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Profile Card */}
      <Link
        to="/meter-reader/profile"
        className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-teal-50 p-6 shadow-sm active:scale-[0.98] transition"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 text-2xl font-bold text-white shadow-lg">
          {user?.name?.charAt(0)?.toUpperCase() ?? 'M'}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-slate-900">{(user?.name ?? t('meterReader')) || 'Meter Reader'}</h2>
          <p className="text-sm text-slate-600">{t('meterReader') || 'Meter Reader'}</p>
          <p className="text-xs text-blue-600 font-semibold mt-1">{t('viewProfile')} →</p>
        </div>
        <ChevronRight className="h-5 w-5 text-slate-400" />
      </Link>

      {/* Menu Sections */}
      {menuSections.map((section) => (
        <div key={section.title} className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400 px-1">
            {t(section.titleKey) || section.title}
          </h3>
          <div className="space-y-2">
            {section.items.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:bg-slate-50 transition"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bg}`}>
                  <item.icon className={`h-6 w-6 ${item.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900">{t(item.labelKey) || item.label}</p>
                </div>
                {item.badge && pending > 0 && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-500 px-2 text-xs font-bold text-white">
                    {pending}
                  </span>
                )}
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      ))}

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-red-200 bg-white p-4 text-red-600 font-semibold shadow-sm active:bg-red-50 transition"
      >
        <LogOut className="h-5 w-5" />
        {t('signOut') || 'Sign Out'}
      </button>

      {/* App Version */}
      <div className="text-center">
        <p className="text-xs text-slate-400">SWMS Meter Reader</p>
        <p className="text-xs text-slate-400">Version 1.0.0</p>
      </div>
    </div>
  )
}
