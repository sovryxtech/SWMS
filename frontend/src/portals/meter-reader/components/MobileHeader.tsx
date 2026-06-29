import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'
import { Menu, Bell, Search, Wifi, WifiOff, X } from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useAppSelector } from '@/hooks'
import { getUnsyncedCount } from '@/mocks/meterReaderStore'
import { useLocale } from '@/i18n'

interface MobileHeaderProps {
  onMenuClick: () => void
  title?: string
}

export function MobileHeader({ onMenuClick, title = 'SWMS' }: MobileHeaderProps) {
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const user = useAppSelector((s) => s.auth.user)
  const pending = getUnsyncedCount()
  const [showNotif, setShowNotif] = useState(false)
  const { locale, setLocale } = useLocale()

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 shadow-sm safe-area-inset-top">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left: Menu + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuClick}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:bg-slate-200 transition md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
                <img src={swmsLogoIcon} alt="SWMS" className="h-7 w-7 object-contain" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-sm font-bold text-slate-900">{title}</h1>
                <p className="text-[10px] text-slate-500 leading-tight">Meter Reader</p>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Online Status */}
            <div className={cn(
              'flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold',
              online ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'
            )}>
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              <span className="hidden sm:inline">{online ? 'Online' : 'Offline'}</span>
            </div>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}
              title={locale === 'en' ? 'Switch to Nepali' : 'Switch to English'}
              className="inline-flex h-10 items-center gap-1 rounded-xl bg-slate-100 px-2.5 text-xs font-bold text-slate-700 active:bg-slate-200 transition select-none"
            >
              <span className="text-base leading-none">{locale === 'en' ? '🇳🇵' : '🇬🇧'}</span>
              <span className="hidden sm:inline">{locale === 'en' ? 'ने' : 'EN'}</span>
            </button>

            {/* Search */}
            <button
              onClick={() => navigate('/meter-reader/search')}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:bg-slate-200 transition"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Notifications */}
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:bg-slate-200 transition"
            >
              <Bell className="h-5 w-5" />
              {pending > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white ring-2 ring-white">
                  {pending}
                </span>
              )}
            </button>

            {/* Profile */}
            <Link
              to="/meter-reader/profile"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-sm font-bold text-white shadow-sm"
            >
              {user?.name?.charAt(0)?.toUpperCase() ?? 'M'}
            </Link>
          </div>
        </div>

        {/* Greeting Banner */}
        <div className="border-t border-slate-100 bg-gradient-to-r from-blue-50 to-teal-50 px-4 py-3">
          <p className="text-xs text-slate-600">
            {(() => {
              const h = new Date().getHours()
              if (h < 12) return '🌅 Good morning'
              if (h < 17) return '☀️ Good afternoon'
              return '🌙 Good evening'
            })()}
          </p>
          <h2 className="text-lg font-bold text-slate-900">
            {user?.name ?? 'Meter Reader'} 👋
          </h2>
        </div>
      </header>

      {/* Notification Panel */}
      {showNotif && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/20"
            onClick={() => setShowNotif(false)}
          />
          <div className="fixed right-4 top-20 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                <p className="text-xs text-slate-500">{pending} pending sync</p>
              </div>
              <button
                onClick={() => setShowNotif(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-4">
              {pending > 0 ? (
                <div className="flex flex-col items-center gap-3 py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                    <Wifi className="h-6 w-6 text-amber-600" />
                  </div>
                  <p className="text-center text-sm text-slate-600">
                    You have <strong>{pending} records</strong> waiting to sync
                  </p>
                  <Link
                    to="/meter-reader/sync"
                    onClick={() => setShowNotif(false)}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Sync Now
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 py-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                    <Wifi className="h-6 w-6 text-blue-600" />
                  </div>
                  <p className="text-center text-sm text-slate-600">
                    All records are synced! ✅
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
