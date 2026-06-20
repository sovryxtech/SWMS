interface ReportTableProps {
  columns: string[]
  rows: Record<string, unknown>[]
  emptyMessage?: string
}

export function ReportTable({ columns, rows, emptyMessage = 'No data found for the selected criteria.' }: ReportTableProps) {
  if (!rows.length) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
        <p className="text-sm text-slate-400">{emptyMessage}</p>
      </div>
    )
  }

  const colLabels = columns.map((c) =>
    c.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
  )

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {colLabels.map((label, i) => (
              <th key={i} className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, ri) => (
            <tr key={ri} className="transition hover:bg-slate-50">
              {columns.map((col, ci) => (
                <td key={ci} className="whitespace-nowrap px-4 py-2.5 text-sm text-slate-700">
                  {formatValue(row[col])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-400">
        {rows.length.toLocaleString()} row{rows.length !== 1 ? 's' : ''}
      </div>
    </div>
  )
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return '-'
  if (typeof v === 'number') return v.toLocaleString()
  return String(v)
}
