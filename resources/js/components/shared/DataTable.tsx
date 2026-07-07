import type { ReactNode } from 'react'
import { SkeletonTableRows } from './Skeleton'
import { useT } from '@/i18n'

export interface Column<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyField: keyof T | ((row: T) => string | number)
  emptyMessage?: string
  /** Number of skeleton rows to show while loading. Defaults to 5. */
  skeletonRows?: number
  loading?: boolean
}

export function DataTable<T extends object>({
  columns,
  data,
  keyField,
  emptyMessage,
  skeletonRows = 5,
  loading,
}: DataTableProps<T>) {
  const t = useT()
  const getKey = (row: T, index: number) => {
    if (typeof keyField === 'function') return keyField(row)
    return String(row[keyField] ?? index)
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.className}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            // Skeleton rows — preserves layout, no disorienting spinner
            <SkeletonTableRows rows={skeletonRows} cols={columns.length} />
          ) : !data || !data.length ? (
            <tr>
              <td colSpan={columns.length} className="py-16 text-center text-sm text-slate-500">
                {emptyMessage ?? t('noRecords')}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr key={getKey(row, i)}>
                {columns.map((col) => (
                  <td key={col.key} className={col.className}>
                    {col.render
                      ? col.render(row)
                      : String((row as Record<string, unknown>)[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
