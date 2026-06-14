import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, CheckCircle2, Clock, MessageSquare,
  ChevronRight, Filter, Search,
} from 'lucide-react'
import { getMockComplaints } from '@/mocks/mockData'
import { StatusBadge } from '@/components/shared'
import type { Complaint } from '@/types'

// Simulate complaints assigned to this meter reader (reader_id = 2)
function getAssignedComplaints(): Complaint[] {
  return getMockComplaints()
}

const PRIORITY_COLOR: Record<string, string> = {
  high:   'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low:    'bg-blue-100 text-blue-700',
}

const STATUS_ICON: Record<string, React.ReactNode> = {
  pending:     <Clock className="h-4 w-4 text-amber-500" />,
  in_progress: <AlertTriangle className="h-4 w-4 text-blue-500" />,
  resolved:    <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
  closed:      <CheckCircle2 className="h-4 w-4 text-slate-400" />,
}

export default function MeterReaderComplaintsPage() {
  const [filter,  setFilter]  = useState<'all' | 'pending' | 'in_progress' | 'resolved'>('all')
  const [search,  setSearch]  = useState('')
  const [selected, setSelected] = useState<Complaint | null>(null)
  const [notes,   setNotes]   = useState('')
  const [closing, setClosing] = useState(false)
  const [closed,  setClosed]  = useState<number[]>([])

  const all = getAssignedComplaints()
  const filtered = all.filter((c) => {
    const matchSearch = c.subject.toLowerCase().includes(search.toLowerCase()) ||
      c.ticket_number.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || c.status === filter
    return matchSearch && matchFilter
  })

  const handleClose = () => {
    if (!selected || !notes.trim()) return
    setClosing(true)
    setTimeout(() => {
      setClosed((prev) => [...prev, selected.id])
      setClosing(false)
      setSelected(null)
      setNotes('')
    }, 800)
  }

  const stats = {
    total:      all.length,
    pending:    all.filter((c) => c.status === 'pending').length,
    inProgress: all.filter((c) => c.status === 'in_progress').length,
    resolved:   all.filter((c) => ['resolved', 'closed'].includes(c.status)).length,
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Assigned Complaints</h1>
        <p className="text-sm text-slate-500">View and resolve complaints in your area</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total',       value: stats.total,      color: 'bg-slate-100 text-slate-700' },
          { label: 'Pending',     value: stats.pending,    color: 'bg-amber-100 text-amber-700' },
          { label: 'In Progress', value: stats.inProgress, color: 'bg-blue-100 text-blue-700' },
          { label: 'Resolved',    value: stats.resolved,   color: 'bg-emerald-100 text-emerald-700' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
            <p className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold ${s.color}`}>
              {s.value}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="form-input w-full pl-9 py-2 text-sm"
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'pending', 'in_progress', 'resolved'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                filter === f
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Filter className="mr-1 inline h-3 w-3" />
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Complaint list */}
      <div className="space-y-2">
        {filtered.map((c) => {
          const isClosed = closed.includes(c.id)
          return (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300"
            >
              <div className="flex items-start gap-4 p-4">
                <div className="mt-0.5 shrink-0">
                  {STATUS_ICON[isClosed ? 'closed' : c.status] ?? STATUS_ICON.pending}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-mono text-xs text-slate-400">{c.ticket_number}</p>
                    <StatusBadge status={isClosed ? 'closed' : c.status} />
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_COLOR[c.priority] ?? PRIORITY_COLOR.low}`}>
                      {c.priority}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-800">{c.subject}</p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{c.description}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{c.created_at.slice(0, 10)}</p>
                </div>
                {!isClosed && !['resolved', 'closed'].includes(c.status) && (
                  <button
                    onClick={() => setSelected(c)}
                    className="shrink-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
                  >
                    Close Ticket
                  </button>
                )}
                {(isClosed || ['resolved', 'closed'].includes(c.status)) && (
                  <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
                    Closed
                  </span>
                )}
              </div>
            </div>
          )
        })}
        {!filtered.length && (
          <div className="rounded-xl border border-slate-200 bg-white py-14 text-center shadow-sm">
            <MessageSquare className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-500">No complaints found.</p>
          </div>
        )}
      </div>

      {/* Close ticket modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-bold text-slate-900">Close Ticket — {selected.ticket_number}</h2>
              <p className="text-sm text-slate-500 mt-0.5">{selected.subject}</p>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="filter-label">Resolution Notes *</label>
                <textarea
                  className="form-input mt-1 min-h-[100px] resize-none"
                  placeholder="Describe the resolution or action taken..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => { setSelected(null); setNotes('') }}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClose}
                  disabled={!notes.trim() || closing}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {closing ? 'Closing...' : 'Confirm Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
