import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Pin, PinOff, Trash2, Play, Search, Plus } from 'lucide-react'
import { SectionHeader, formInp } from '@/components/admin'
import { Button } from '@/components/ui'
import type { SavedReportItem } from '../services/reportService'
import { fetchSavedReports, togglePinReport, deleteSavedReport } from '../services/reportService'

export default function SavedReportsPage() {
  const [saved, setSaved] = useState<SavedReportItem[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetchSavedReports({ search: search || undefined })
      setSaved(Array.isArray(res) ? res : [])
    } catch {
      setSaved([])
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [search])

  const handlePin = async (id: number) => {
    await togglePinReport(id)
    load()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this saved report?')) return
    await deleteSavedReport(id)
    load()
  }

  const filtered = saved.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  )

  const pinned = filtered.filter((r) => r.pinned)
  const unpinned = filtered.filter((r) => !r.pinned)

  return (
    <div className="space-y-5">
      <SectionHeader title="Saved Reports" description="Frequently used reports that you can quickly access and regenerate." />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search saved reports..." className={`${formInp} pl-9`} />
      </div>

      {loading ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-400">Loading…</p>
        </div>
      ) : (
        <>
          {pinned.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Pinned</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pinned.map((r) => (
                  <ReportCard key={r.id} report={r} onPin={handlePin} onRemove={handleDelete} />
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              {search ? 'Results' : 'All Saved Reports'}
            </h3>
            {unpinned.length === 0 && pinned.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
                <div className="text-center">
                  <Bookmark className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm text-slate-400">No saved reports yet</p>
                  <Link to="/reports">
                    <Button variant="primary" size="sm" className="mt-3">
                      <Plus className="h-3.5 w-3.5" /> Generate a Report
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {unpinned.map((r) => (
                  <ReportCard key={r.id} report={r} onPin={handlePin} onRemove={handleDelete} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function ReportCard({ report, onPin, onRemove }: { report: SavedReportItem; onPin: (id: number) => void; onRemove: (id: number) => void }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{report.name}</h4>
          <p className="mt-0.5 text-xs text-slate-500 capitalize">{report.category} report</p>
        </div>
        <button type="button" onClick={() => onPin(report.id)}
          className={`p-1 rounded transition ${report.pinned ? 'text-blue-600' : 'text-slate-300 hover:text-slate-400'}`}>
          {report.pinned ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <span>Created {new Date(report.created_at).toLocaleDateString()}</span>
        <span>· Updated {new Date(report.updated_at).toLocaleDateString()}</span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Link to={`/reports/generate/${report.category}`}>
          <Button variant="primary" size="sm">
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
        </Link>
        <button type="button" onClick={() => onRemove(report.id)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
