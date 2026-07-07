import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  subtitle?: string
  breadcrumb?: string
  actions?: ReactNode
  action?: ReactNode
  className?: string
}

export function PageHeader({ title, description, subtitle, breadcrumb, actions, action, className }: PageHeaderProps) {
  const desc = subtitle ?? description
  const actionSlot = action ?? actions

  return (
    <div className={cn('page-header', className)}>
      <div className="space-y-3">
        {breadcrumb && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
            {breadcrumb.split('/').map((part, index, arr) => (
              <span key={index} className="inline-flex items-center gap-2">
                {index > 0 && <span className="text-slate-300">/</span>}
                <span className={index === arr.length - 1 ? 'text-slate-900 font-semibold' : 'text-slate-500'}>
                  {part.trim()}
                </span>
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            {desc && <p className="mt-2 max-w-2xl text-sm text-slate-600">{desc}</p>}
          </div>

          {actionSlot && (
            <div className="flex flex-wrap items-center gap-2">{actionSlot}</div>
          )}
        </div>
      </div>
    </div>
  )
}
