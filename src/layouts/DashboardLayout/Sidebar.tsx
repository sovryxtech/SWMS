import { NavLink, useNavigate } from 'react-router-dom'
import { Droplets, LogOut, ExternalLink } from 'lucide-react'
import { useAppDispatch } from '@/hooks'
import { logout } from '@/store/authSlice'
import { mainNav, managementNav } from '@/constants/navigation'
import { cn } from '@/lib/utils'

function NavSection({ label }: { label: string }) {
  return (
    <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
      {label}
    </p>
  )
}

export function Sidebar() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-200/80 bg-white shadow-lg shadow-slate-200/40">
      <div className="border-b border-slate-100 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-cyan-500 shadow-md shadow-sky-500/30">
            <Droplets className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">SWMS</p>
            <p className="text-[11px] text-slate-500">Smart Water Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <NavSection label="Overview" />
        {mainNav.slice(0, 1).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn('side-nav-link mb-0.5', isActive && 'side-nav-link--active')
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <NavSection label="Operations" />
        {mainNav.slice(1).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn('side-nav-link mb-0.5', isActive && 'side-nav-link--active')
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <NavSection label="Management" />
        {managementNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn('side-nav-link mb-0.5', isActive && 'side-nav-link--active')
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <NavSection label="Public" />
        <a
          href="/citizen-portal"
          target="_blank"
          rel="noreferrer"
          className="side-nav-link mb-0.5 text-slate-600"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span className="flex-1">Citizen Portal</span>
        </a>
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
