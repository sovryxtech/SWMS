import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  status?: string
  variant?: 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'purple' | 'violet' | 'orange'
  className?: string
  href?: string
}

const variants = {
  blue: {
    border: 'border-l-blue-500',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    statusBg: 'bg-blue-50 text-blue-600',
  },
  cyan: {
    border: 'border-l-cyan-500',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    statusBg: 'bg-cyan-50 text-cyan-600',
  },
  emerald: {
    border: 'border-l-emerald-500',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    statusBg: 'bg-emerald-50 text-emerald-600',
  },
  amber: {
    border: 'border-l-amber-500',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    statusBg: 'bg-amber-50 text-amber-600',
  },
  rose: {
    border: 'border-l-rose-500',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    statusBg: 'bg-rose-50 text-rose-600',
  },
  purple: {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    statusBg: 'bg-purple-50 text-purple-600',
  },
  violet: {
    border: 'border-l-violet-500',
    iconBg: 'bg-violet-100',
    iconColor: 'text-violet-600',
    statusBg: 'bg-violet-50 text-violet-600',
  },
  orange: {
    border: 'border-l-orange-500',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    statusBg: 'bg-orange-50 text-orange-600',
  },
}

export function StatCard({
  label,
  value,
  icon: Icon,
  status,
  variant = 'blue',
  className,
  href,
}: StatCardProps) {
  const colors = variants[variant]
  const Tag = href ? 'a' : 'div'

  return (
    <Tag
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-xl border-l-4 border-y border-r border-slate-200 bg-white px-4 py-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md',
        colors.border,
        href && 'cursor-pointer',
        className
      )}
    >
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-lg', colors.iconBg)}>
        <Icon className={cn('h-6 w-6', colors.iconColor)} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-0.5 truncate text-xl font-bold text-slate-900">{value}</p>
        {status && (
          <span
            className={cn(
              'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold',
              colors.statusBg
            )}
          >
            • {status}
          </span>
        )}
      </div>
    </Tag>
  )
}
