import { useState, useMemo, useEffect } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, EyeOff, Eye, Search, ChevronLeft, ChevronRight } from 'lucide-react'

interface ReportTableProps {
  columns: string[]
  rows: Record<string, unknown>[]
  emptyMessage?: string
}

type SortDir = 'asc' | 'desc' | null
const PAGE_SIZE = 50

export function ReportTable({ columns, rows, emptyMessage = 'No data found for the selected criteria.' }: ReportTableProps) {
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>(null)
  const [tableSearch, setTableSearch] = useState('')
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)

  const colLabels = useMemo(() =>
    columns.map((c) => c.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())),
    [columns]
  )

  const visibleColumns = useMemo(() =>
    columns.filter((c) => !hiddenCols.has(c)),
    [columns, hiddenCols]
  )

  const toggleSort = (col: string) => {
    if (sortCol === col) {
      if (sortDir === 'asc') setSortDir('desc')
      else if (sortDir === 'desc') { setSortCol(null); setSortDir(null) }
    } else {
      setSortCol(col)
      setSortDir('asc')
    }
  }

  const toggleColumn = (col: string) => {
    setHiddenCols((prev) => {
      const next = new Set(prev)
      if (next.has(col)) next.delete(col)
      else next.add(col)
      return next
    })
  }

  const filtered = useMemo(() => {
    if (!tableSearch) return rows
    const q = tableSearch.toLowerCase()
    return rows.filter((r) =>
      columns.some((c) => String(r[c] ?? '').toLowerCase().includes(q))
    )
  }, [rows, columns, tableSearch])

  const sorted = useMemo(() => {
    if (!sortCol || !sortDir) return filtered
    return [...filtered].sort((a, b) => {
      const va = a[sortCol]
      const vb = b[sortCol]
      if (va == null) return 1
      if (vb == null) return -1
      const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb))
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filtered, sortCol, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = useMemo(() => sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE), [sorted, safePage])

  // Reset to page 1 when search or sort changes
  useEffect(() => { setPage(1) }, [tableSearch, sortCol, sortDir])

  const SortIcon = ({ col }: { col: string }) => {
    if (sortCol !== col) return <ArrowUpDown className="ml-1 inline h-3 w-3 text-slate-300" />
    return sortDir === 'asc' ? <ArrowUp className="ml-1 inline h-3 w-3 text-blue-600" /> : <ArrowDown className="ml-1 inline h-3 w-3 text-blue-600" />
  }

  if (!rows.length) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded border border-dashed border-slate-200 bg-slate-50 print:hidden">
        <p className="text-sm text-slate-400">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div>
      {/* Toolbar: search + column visibility */}
      <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input value={tableSearch} onChange={(e) => setTableSearch(e.target.value)}
            placeholder="Search in results…"
            className="h-8 rounded border border-slate-200 pl-8 pr-3 text-xs outline-none focus:border-blue-400" />
        </div>
        <div className="relative">
          <button type="button" onClick={() => { const s = new Set(columns); setHiddenCols(s) }}
            className="mr-1 rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100">Hide All</button>
          <button type="button" onClick={() => setHiddenCols(new Set())}
            className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100">Show All</button>
        </div>
        <div className="flex flex-wrap gap-1">
          {columns.map((c) => (
            <button key={c} type="button" onClick={() => toggleColumn(c)}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs ${
                hiddenCols.has(c) ? 'bg-slate-100 text-slate-400' : 'bg-blue-50 text-blue-700'}`}>
              {hiddenCols.has(c) ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              {colLabels[columns.indexOf(c)]}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable table wrapper */}
      <div className="overflow-x-auto rounded border border-slate-200">
        <table className="w-full text-sm print:table-fixed">
          <thead>
            <tr className="border-b border-slate-200 bg-blue-800 print:bg-blue-800">
              <th className="w-10 px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-white print:text-white">
                SN
              </th>
              {visibleColumns.map((col) => (
                <th key={col} onClick={() => toggleSort(col)}
                  className="cursor-pointer select-none whitespace-nowrap px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-white hover:bg-blue-700 print:text-white">
                  {colLabels[columns.indexOf(col)]}
                  <SortIcon col={col} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paged.map((row, ri) => (
              <tr key={ri} className={`${ri % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                <td className="whitespace-nowrap px-3 py-2 text-xs text-slate-400">{(safePage - 1) * PAGE_SIZE + ri + 1}</td>
                {visibleColumns.map((col) => (
                  <td key={col} className="whitespace-nowrap px-3 py-2 text-sm text-slate-700">
                    {formatValue(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-2 flex items-center justify-between print:hidden">
          <span className="text-xs text-slate-400">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, sorted.length)} of {sorted.length.toLocaleString()}
          </span>
          <div className="flex items-center gap-1">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex h-7 w-7 items-center justify-center rounded text-xs text-slate-500 hover:bg-slate-100 disabled:opacity-30">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" onClick={() => setPage(p)}
                className={`flex h-7 w-7 items-center justify-center rounded text-xs font-medium ${
                  p === safePage ? 'bg-blue-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                {p}
              </button>
            ))}
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}
              className="flex h-7 w-7 items-center justify-center rounded text-xs text-slate-500 hover:bg-slate-100 disabled:opacity-30">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mt-1 text-right text-xs text-slate-400 print:text-slate-600">
        {sorted.length.toLocaleString()} record{sorted.length !== 1 ? 's' : ''}
        {tableSearch && ` (filtered from ${rows.length})`}
      </div>
    </div>
  )
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return '-'
  if (typeof v === 'number') return v.toLocaleString()
  return String(v)
}
