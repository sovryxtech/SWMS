import { useState, useEffect, useRef } from 'react'
import { History, Download, Eye, RotateCcw, Search, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { SectionHeader, formInp } from '@/components/admin'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import type { ReportHistoryItem } from '../services/reportService'
import { fetchReportHistory, deleteReportHistory, storeReportHistory, markReportExported, clearReportCache } from '../services/reportService'

export default function ReportHistoryPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ReportHistoryItem[]>([])
  const [total, setTotal] = useState(0)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetchReportHistory({ search: search || undefined, page, per_page: 50 })
      setData(res.data ?? [])
      setTotal(res.total ?? 0)
      setLastPage(res.last_page ?? 1)
    } catch {
      setData([])
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [search, page])

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setSearch(value)
      setPage(1)
    }, 300)
  }

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current) }, [])

  const reload = async () => {
    clearReportCache()
    await load()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this history entry?')) return
    await deleteReportHistory(id)
    await reload()
  }

  const handleView = (item: ReportHistoryItem) => {
    window.open(`/reports/generate/${item.report_type}`, '_blank')
  }

  const handleDownload = async (item: ReportHistoryItem) => {
    await markReportExported(item.id, item.format ?? 'pdf')
    await reload()
  }

  const handleRegenerate = async (item: ReportHistoryItem) => {
    await storeReportHistory({ report_type: item.report_type, report_label: item.report_label, params: item.params ?? undefined })
    await reload()
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Report History" description="Track all generated, exported, and downloaded reports." />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={searchInput} onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search history..." className={`${formInp} pl-9`} />
      </div>

      {loading ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-400">Loading…</p>
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
          <div className="text-center">
            <History className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm text-slate-400">No report history found</p>
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Report</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Generated</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Exported</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Format</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">User</th>
                  <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((h) => (
                  <tr key={h.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{h.report_label}</td>
                    <td className="px-4 py-3 text-slate-600">{new Date(h.generated_at).toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-600">{h.exported_at ? new Date(h.exported_at).toLocaleString() : 'Not exported'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={h.format ? 'active' : 'pending'} />
                      <span className="ml-1.5 text-xs font-semibold uppercase text-slate-500">{h.format ?? 'N/A'}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{h.generator?.name ?? `User #${h.generated_by}`}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => handleView(h)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600" title="View">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => handleDownload(h)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600" title="Download">
                          <Download className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => handleRegenerate(h)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-amber-50 hover:text-amber-600" title="Regenerate">
                          <RotateCcw className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => handleDelete(h.id)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{total.toLocaleString()} record{total !== 1 ? 's' : ''}</span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                <ChevronLeft className="h-4 w-4" /> Prev
              </Button>
              <span className="text-slate-500">Page {page} of {lastPage}</span>
              <Button variant="ghost" size="sm" disabled={page >= lastPage} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
