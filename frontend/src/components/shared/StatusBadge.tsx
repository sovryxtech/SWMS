import { cn } from '@/lib/utils'

const statusStyles: Record<string, string> = {
  active: 'badge-success',
  paid: 'badge-success',
  resolved: 'badge-success',
  closed: 'badge-default',
  pending: 'badge-warning',
  overdue: 'badge-danger',
  partial: 'badge-warning',
  open: 'badge-info',
  assigned: 'badge-blue',
  inactive: 'badge-default',
  disconnected: 'badge-danger',
}

export function StatusBadge({ status }: { status: string }) {
  const key = status?.toLowerCase().replace(/\s+/g, '_') ?? ''
  const cls = statusStyles[key] ?? 'badge-default'
  return (
    <span className={cn('badge capitalize', cls)}>
      {status?.replace(/_/g, ' ') ?? '—'}
    </span>
  )
}
