import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'
import { Menu, Bell, X } from 'lucide-react'
import { useAppSelector } from '@/hooks'
import { fetchConsumerNotifications, type ConsumerNotification } from '../services/consumerApi'
import { useLocale, useT } from '@/i18n'

const NOTIF_ICONS: Record<string, string> = {
  bill_generated: "💰",
  payment_confirmed: "💳",
  payment_verified: "✅",
  payment_rejected: "❌",
  payment_info_requested: "📋",
  complaint: "⚠️",
  complaint_status: "📢",
  system: "🔔",
}

interface ConsumerMobileHeaderProps {
  onMenuClick: () => void
  title?: string
}

export function ConsumerMobileHeader({ onMenuClick }: ConsumerMobileHeaderProps) {
  const user = useAppSelector((s) => s.auth.user)
  const [showNotif, setShowNotif] = useState(false)
  const [notifications, setNotifications] = useState<ConsumerNotification[]>([])
  const t = useT() as any
  const { locale, setLocale } = useLocale()

  useEffect(() => {
    fetchConsumerNotifications(5).then(setNotifications).catch(() => {})
  }, [])

  useEffect(() => {
    if (showNotif) {
      fetchConsumerNotifications(5).then(setNotifications).catch(() => {})
    }
  }, [showNotif])

  const unread = notifications.filter((n) => !n.is_read)
  const notifCount = unread.length

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return t('goodMorning')
    if (h < 17) return t('goodAfternoon')
    return t('goodEvening')
  })()

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuClick}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:bg-slate-200 transition"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
              <img src={swmsLogoIcon} alt="SWMS" className="h-7 w-7 object-contain" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}
              title={locale === 'en' ? t('switchToNepali') : t('switchToEnglish')}
              className="inline-flex h-10 items-center gap-1 rounded-xl bg-slate-100 px-2.5 text-xs font-bold text-slate-700 active:bg-slate-200 transition select-none"
            >
              <span className="text-base leading-none">{locale === 'en' ? '🇳🇵' : '🇬🇧'}</span>
              <span className="hidden sm:inline">{locale === 'en' ? 'ने' : 'EN'}</span>
            </button>
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:bg-slate-200 transition"
            >
              <Bell className="h-5 w-5" />
              {notifCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
                  {notifCount}
                </span>
              )}
            </button>
            <Link
              to="/consumer/profile"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-sm font-bold text-white shadow-sm"
            >
              {user?.name?.charAt(0)?.toUpperCase() ?? 'C'}
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-gradient-to-r from-blue-50 to-teal-50 px-4 py-3">
          <p className="text-xs text-slate-600">{greeting}</p>
          <h2 className="text-lg font-bold text-slate-900">{user?.name ?? 'Consumer'} 👋</h2>
        </div>
      </header>

      {showNotif && (
        <>
          <div className="fixed inset-0 z-50 bg-black/20" onClick={() => setShowNotif(false)} />
          <div className="fixed right-4 top-24 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{t("notifications")}</h3>
                <p className="text-xs text-slate-500">{t("alertCount", { count: String(notifCount) })}</p>
              </div>
              <button onClick={() => setShowNotif(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {notifications.length > 0 ? notifications.map((n) => (
                <Link key={n.id} to="/consumer/notifications" onClick={() => setShowNotif(false)} className={`flex items-start gap-3 px-4 py-3 hover:bg-slate-50 ${!n.is_read ? 'bg-blue-50/40' : ''}`}>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs">{NOTIF_ICONS[n.type] ?? "🔔"}</div>
                  <div className="min-w-0">
                    <p className={`text-sm ${!n.is_read ? 'font-bold' : 'font-semibold'} text-slate-800 truncate`}>{n.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-2">{n.message}</p>
                  </div>
                </Link>
              )) : (
                <div className="px-4 py-8 text-center text-sm text-slate-500">{t("noNotifications")}</div>
              )}
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
              <Link to="/consumer/notifications" onClick={() => setShowNotif(false)} className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                {t("viewAll")} →
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  )
}
