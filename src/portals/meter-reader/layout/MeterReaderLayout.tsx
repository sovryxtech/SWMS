import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Gauge, LogOut, Search, CloudUpload, History, Home } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logout } from '@/store/authSlice'
import { cn } from '@/lib/utils'
import { getUnsyncedCount } from '@/mocks/meterReaderStore'

const nav = [
  { to: '/meter-reader', icon: Home, label: 'Home', end: true },
  { to: '/meter-reader/search', icon: Search, label: 'Search' },
  { to: '/meter-reader/sync', icon: CloudUpload, label: 'Sync', badge: true },
  { to: '/meter-reader/history', icon: History, label: 'History' },
]

export function MeterReaderLayout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((s) => s.auth.user)
  const pending = getUnsyncedCount()

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-emerald-800 text-white shadow-lg">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Gauge className="h-6 w-6" />
            <span className="font-bold">Meter Reader — SWMS</span>
          </div>
          <span className="text-sm text-emerald-100">{user?.name}</span>
        </div>
      </header>

      <nav className="border-b border-slate-200 bg-white overflow-x-auto">
        <div className="mx-auto flex max-w-4xl gap-1 px-4 py-2">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition',
                  isActive ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-emerald-50'
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {item.badge && pending > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {pending}
                </span>
              )}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={async () => {
              await dispatch(logout())
              navigate('/meter-reader/login')
            }}
            className="ml-auto flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
            Exit
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
