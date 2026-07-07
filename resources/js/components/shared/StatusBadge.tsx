import { cn } from '@/lib/utils'

const statusStyles: Record<string, string> = {
  active: 'badge-success',
  paid: 'badge-success',
  resolved: 'badge-success',
  verified: 'badge-success',
  synced: 'badge-success',
  completed: 'badge-success',
  closed: 'badge-default',
  pending: 'badge-warning',
  generated: 'badge-blue',
  processing: 'badge-warning',
  in_progress: 'badge-warning',
  under_maintenance: 'badge-warning',
  overdue: 'badge-danger',
  rejected: 'badge-danger',
  failed: 'badge-danger',
  partial: 'badge-warning',
  open: 'badge-info',
  assigned: 'badge-blue',
  inactive: 'badge-default',
  disconnected: 'badge-danger',
  low_stock: 'badge-danger',
  available: 'badge-success',
  issued: 'badge-info',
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
