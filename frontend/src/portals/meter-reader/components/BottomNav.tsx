import { NavLink } from 'react-router-dom'
import { Home, Gauge, CreditCard, AlertTriangle, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getUnsyncedCount } from '@/mocks/meterReaderStore'

const navItems = [
  { to: '/meter-reader', icon: Home, label: 'Dashboard', end: true },
  { to: '/meter-reader/take-reading', icon: Gauge, label: 'Reading' },
  { to: '/meter-reader/payments', icon: CreditCard, label: 'Payments' },
  { to: '/meter-reader/complaints', icon: AlertTriangle, label: 'Complaints' },
  { to: '/meter-reader/more', icon: MoreHorizontal, label: 'More' },
]

export function BottomNav() {
  const pending = getUnsyncedCount()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white shadow-lg md:hidden">
      <div className="flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-3 py-2 transition-colors',
                isActive
                  ? 'text-emerald-600'
                  : 'text-slate-500 active:bg-slate-100'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <item.icon className={cn('h-6 w-6', isActive && 'scale-110')} />
                  {item.label === 'More' && pending > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white ring-2 ring-white">
                      {pending}
                    </span>
                  )}
                </div>
                <span className={cn('text-[10px] font-semibold', isActive && 'font-bold')}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full bg-emerald-600" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
