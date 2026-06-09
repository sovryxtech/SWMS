import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ChevronDown, Menu, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logout } from '@/store/authSlice'

interface HeaderProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  onOpenMobile: () => void
}

export function Header({ sidebarOpen, onToggleSidebar, onOpenMobile }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)

  const handleLogout = async () => {
    await dispatch(logout())
    window.location.href = '/admin/login'
  }

  return (
    <header
      className="fixed top-0 z-30 flex h-[64px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur-md transition-all duration-300"
      style={{ left: sidebarOpen ? 240 : 80, right: 0 }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-sky-50 hover:text-sky-700 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-sky-50 hover:text-sky-700 lg:inline-flex"
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-600">Smart Water Operations</p>
          <h1 className="text-base font-bold text-slate-900">Administration Console</h1>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-2">
        <div className="w-full max-w-[520px] rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 shadow-sm shadow-slate-900/5">
          <div className="flex items-center gap-3 text-slate-500">
            <Search className="h-4 w-4" />
            <input
              type="search"
              placeholder="Search bills, customers, meters..."
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((state) => !state)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-sky-50 hover:text-sky-700"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-semibold text-white ring-2 ring-white">3</span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full z-40 mt-2 w-[320px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-300/20">
              <div className="p-4 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">Notifications</p>
                <p className="text-xs text-slate-500">Latest workflow alerts.</p>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="p-4 text-sm text-slate-600">Payment of Rs. 1,250 received from a customer.</div>
                <div className="p-4 text-sm text-slate-600">Meter reading recorded successfully.</div>
                <div className="p-4 text-sm text-slate-600">15mm Pipe stock is running low.</div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                <span>Recent alerts</span>
                <Link to="/reports" className="font-semibold text-sky-600 hover:text-sky-700">View all</Link>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((state) => !state)}
            className="flex h-10 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 transition hover:border-sky-200 hover:bg-sky-50"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-cyan-500 text-sm font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() ?? 'A'}
            </div>
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-xs font-semibold text-slate-900">{user?.name ?? 'Admin'}</span>
              <span className="text-[10px] text-slate-500">{user?.role?.replace(/_/g, ' ') ?? 'Staff'}</span>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-40 mt-3 w-44 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-300/20">
              <Link
                to="/settings"
                className="block px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                Profile settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
