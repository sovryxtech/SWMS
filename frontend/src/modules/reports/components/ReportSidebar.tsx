import { useLocation, Link } from 'react-router-dom'
import { useT } from '@/i18n'
import { useAppSelector } from '@/hooks'
import * as Lucide from 'lucide-react'
import { reportCategories } from '../types'
import type { ReportCategory } from '../types'

const iconMap: Record<string, Lucide.LucideIcon> = {
  Users: Lucide.Users, Gauge: Lucide.Gauge, FileText: Lucide.FileText,
  Wallet: Lucide.Wallet, CreditCard: Lucide.CreditCard, Bell: Lucide.Bell,
  Activity: Lucide.Activity, Package: Lucide.Package, Briefcase: Lucide.Briefcase,
  MapPin: Lucide.MapPin, Shield: Lucide.Shield, TrendingUp: Lucide.TrendingUp,
}

const roleAccess: Record<ReportCategory, string[]> = {
  consumer: ['admin', 'billing_staff'],
  reading: ['admin', 'meter_reader_supervisor'],
  billing: ['admin', 'billing_staff', 'accounts'],
  collection: ['admin', 'billing_staff', 'accounts'],
  payment: ['admin', 'accounts'],
  complaint: ['admin', 'billing_staff'],
  meter: ['admin', 'meter_reader_supervisor'],
  inventory: ['admin'],
  staff: ['admin'],
  ward: ['admin', 'management'],
  audit: ['admin'],
  revenue: ['admin', 'management'],
}

export function ReportSidebar({ collapsed }: { collapsed: boolean }) {
  const t = useT()
  const { pathname } = useLocation()
  const user = useAppSelector((s) => s.auth.user)
  const userRole = user?.role ?? 'admin'

  const currentCategory = pathname.startsWith('/reports/')
    ? pathname.split('/')[2] as ReportCategory | undefined
    : undefined

  const navItems = [
    { to: '/reports', label: t('dashboard'), icon: Lucide.LayoutDashboard, exact: true },

    { to: '/reports/history', label: t('reportHistory'), icon: Lucide.History },
  ]

  return (
    <aside className={`flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${collapsed ? 'w-0 overflow-hidden lg:w-[72px]' : 'w-[220px]'}`}>
      {/* Quick Nav */}
      <div className="border-b border-slate-100 px-3 py-3">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to)
            return (
              <Link key={item.to} to={item.to}
                className={`flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {collapsed ? '' : t('reportCategories')}
        </p>
        <div className="space-y-0.5">
          {reportCategories
            .filter((c) => roleAccess[c.key]?.includes(userRole))
            .map((cat) => {
              const Icon = iconMap[cat.icon] ?? Lucide.FileText
              const active = currentCategory === cat.key
              return (
                <Link
                  key={cat.key}
                  to={`/reports/generate/${cat.key}`}
                  className={`flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${
                    active ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  title={cat.label}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{cat.label}</span>}
                </Link>
              )
            })}
        </div>
      </div>
    </aside>
  )
}
