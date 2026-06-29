import { NavLink } from 'react-router-dom'
import { Home, Receipt, CreditCard, AlertTriangle, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

const navItems = [
  { to: '/consumer/dashboard', icon: Home,          key: 'home',       end: true },
  { to: '/consumer/bills',     icon: Receipt,        key: 'bills'                },
  { to: '/consumer/payments',  icon: CreditCard,     key: 'payments'             },
  { to: '/consumer/complaints',icon: AlertTriangle,  key: 'complaints'           },
  { to: '/consumer/profile',   icon: User,           key: 'profile'              },
]

export function ConsumerBottomNav() {
  const t = useT() as any
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white shadow-lg md:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-3 py-2 transition-colors',
                isActive ? 'text-blue-600' : 'text-slate-500 active:bg-slate-100'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn('h-6 w-6', isActive && 'scale-110')} />
                <span className={cn('text-[10px] font-semibold', isActive && 'font-bold')}>
                  {t(item.key)}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 h-1 w-12 -translate-x-1/2 rounded-full bg-blue-600" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
