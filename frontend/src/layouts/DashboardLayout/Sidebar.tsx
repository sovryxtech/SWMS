import { NavLink, useNavigate } from 'react-router-dom'
import { Droplets, LogOut, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useAppDispatch } from '@/hooks'
import { logout } from '@/store/authSlice'
import { mainNav } from '@/constants/navigation'
import { cn } from '@/lib/utils'

interface SidebarProps {
  collapsed?: boolean
  mobileOpen?: boolean
  onToggle?: () => void
  onClose?: () => void
}

function NavSection({ label, collapsed }: { label: string; collapsed?: boolean }) {
  if (collapsed) return null
  return (
    <p className="px-4 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-300/80">
      {label}
    </p>
  )
}

export function Sidebar({ collapsed = false, mobileOpen = false, onToggle, onClose }: SidebarProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/admin/login')
  }

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex flex-col bg-[#021e3d] text-slate-100 shadow-2xl shadow-slate-950/25 transition-all duration-300',
        collapsed ? 'w-20' : 'w-[240px]',
        mobileOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'
      )}
      style={{ minHeight: '100vh' }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3" style={{ minHeight: '72px' }}>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500 shadow-lg shadow-sky-500/20">
            <Droplets className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-semibold text-white">Smart Water</p>
              <p className="text-xs text-slate-400">Admin console</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onToggle && (
            <button
              type="button"
              onClick={onToggle}
              className="hidden h-10 w-10 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 sm:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <div className="space-y-1">
          {mainNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              className={({ isActive }) =>
                cn(
                  'group flex h-12 items-center gap-3 rounded-[14px] px-4 text-sm font-medium transition duration-150',
                  isActive
                    ? 'bg-[#005ae2] text-white shadow-[0_12px_30px_rgba(0,90,226,0.18)] ring-1 ring-white/15'
                    : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0 text-slate-100" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="mt-auto border-t border-slate-800 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-3xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </aside>
  )
}
