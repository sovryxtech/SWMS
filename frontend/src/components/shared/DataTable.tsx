import type { ReactNode } from 'react'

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
  loading?: boolean
}

export function DataTable<T extends object>({
  columns,
  data,
  keyField,
  emptyMessage = 'No records found.',
  loading,
}: DataTableProps<T>) {
  const getKey = (row: T, index: number) => {
    if (typeof keyField === 'function') return keyField(row)
    return String(row[keyField] ?? index)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-slate-500">
        <span className="mr-2 inline-block h-5 w-5 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
        Loading…
      </div>
    )
  }

  if (!data || !data.length) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">{emptyMessage}</div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.className}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={getKey(row, i)}>
              {columns.map((col) => (
                <td key={col.key} className={col.className}>
                  {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
