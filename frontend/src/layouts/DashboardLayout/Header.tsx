import { Link } from 'react-router-dom'
import { Bell, Calendar, ChevronDown } from 'lucide-react'
import { useAppSelector } from '@/hooks'

export function Header() {
  const user = useAppSelector((s) => s.auth.user)
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <header className="fixed left-[260px] right-0 top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-6 backdrop-blur-md">
      <div>
        <p className="text-xs font-medium text-slate-500">Utility operations</p>
        <h1 className="text-lg font-bold text-slate-900">Administration Console</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 sm:flex">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {dateStr}
        </div>

        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-sky-50 hover:text-sky-600"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        <Link
          to="/settings"
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-1.5 pr-3 transition hover:border-sky-200 hover:bg-sky-50"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-500 text-sm font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold text-slate-900">{user?.name ?? 'Admin'}</p>
            <p className="text-[10px] capitalize text-slate-500">
              {user?.role?.replace(/_/g, ' ') ?? 'Staff'}
            </p>
          </div>
          <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
        </Link>
      </div>
    </header>
  )
}
