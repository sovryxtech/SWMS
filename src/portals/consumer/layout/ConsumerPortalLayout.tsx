import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Droplets, LogOut, LayoutDashboard, Receipt, CreditCard, AlertTriangle, User } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { logout } from '@/store/authSlice'
import { cn } from '@/lib/utils'

const nav = [
  { to: '/consumer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/consumer/bills', icon: Receipt, label: 'Bills' },
  { to: '/consumer/payments', icon: CreditCard, label: 'Payments' },
  { to: '/consumer/complaints', icon: AlertTriangle, label: 'Complaints' },
  { to: '/consumer/profile', icon: User, label: 'Profile' },
]

export function ConsumerPortalLayout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((s) => s.auth.user)

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/consumer/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-sky-50/40">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-500">
              <Droplets className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Consumer Portal</p>
              <p className="text-[10px] text-slate-500">Government Water Supply</p>
            </div>
          </div>
          <p className="hidden text-sm text-slate-600 sm:block">{user?.name}</p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="lg:w-56 shrink-0">
            <nav className="flex flex-row gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:flex-col">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition',
                      isActive
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-500/25'
                        : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
                    )
                  }
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 lg:mt-2"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </nav>
          </aside>

          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
