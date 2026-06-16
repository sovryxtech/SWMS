import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle, CheckCircle2, Clock, MessageSquare,
  ChevronRight, ChevronLeft, Search, RefreshCw, Download,
  SlidersHorizontal, FileText, X, Plus, Filter,
} from 'lucide-react'
import { getMockComplaints } from '@/mocks/mockData'
import { StatusBadge } from '@/components/shared'
import type { Complaint } from '@/types'

/* ─── constants ─────────────────────────────────────────────────── */
const PAGE_SIZE = 7
const WARDS  = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6']
const ZONES  = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4']

const PRIORITY_COLOR: Record<string, string> = {
  high:   'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low:    'bg-blue-100 text-blue-700',
}

const STATUS_ICON_MAP: Record<string, { icon: React.ReactNode; color: string }> = {
  pending:     { icon: <Clock className="h-3.5 w-3.5" />, color: 'text-amber-600' },
  in_progress: { icon: <AlertTriangle className="h-3.5 w-3.5" />, color: 'text-blue-600' },
  resolved:    { icon: <CheckCircle2 className="h-3.5 w-3.5" />, color: 'text-emerald-600' },
  closed:      { icon: <CheckCircle2 className="h-3.5 w-3.5" />, color: 'text-slate-500' },
}

function formatDate(isoDate: string) {
  const d = new Date(isoDate)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(isoDate: string) {
  const d = new Date(isoDate)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

/* ─── Complaint Row ─────────────────────────────────────────────── */
function ComplaintRow({ complaint, idx, onView }: {
  complaint: Complaint
  idx: number
  onView: (c: Complaint) => void
}) {
  const statusInfo = STATUS_ICON_MAP[complaint.status] ?? STATUS_ICON_MAP.pending
  
  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm">
      <td className="px-4 py-3 text-slate-500 text-xs">{idx}</td>
      <td className="px-4 py-3 font-mono text-xs text-blue-600">{complaint.ticket_number}</td>
      <td className="px-4 py-3">
        <p className="font-semibold text-slate-900 text-sm">{complaint.subject}</p>
        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{complaint.description}</p>
      </td>
      <td className="px-4 py-3 text-xs text-slate-600">{complaint.category ?? 'General'}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className={statusInfo.color}>{statusInfo.icon}</span>
          <span className="text-xs font-semibold capitalize text-slate-700">
            {complaint.status.replace('_', ' ')}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
          PRIORITY_COLOR[complaint.priority] ?? PRIORITY_COLOR.low
        }`}>
          {complaint.priority}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        <div>{formatDate(complaint.created_at)}</div>
        <div className="text-[10px] text-slate-400">{formatTime(complaint.created_at)}</div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">{complaint.assigned_to ?? 'Unassigned'}</td>
      <td className="px-4 py-3">
        <button
          onClick={() => onView(complaint)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition active:scale-[0.97]"
        >
          <FileText className="h-3 w-3" />View
        </button>
      </td>
    </tr>
  )
}

export default function MeterReaderComplaintsPage() {
  const navigate = useNavigate()
  const allComplaints = getMockComplaints()

  /* ─── filters ─── */
  const [query,    setQuery]    = useState('')
  const [ward,     setWard]     = useState('')
  const [zone,     setZone]     = useState('')
  const [status,   setStatus]   = useState('')
  const [priority, setPriority] = useState('')
  const [searched, setSearched] = useState(false)
  const [page,     setPage]     = useState(1)

  /* ─── filtered list ─── */
  const filtered = useMemo(() => {
    let list = allComplaints
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((c) =>
        c.ticket_number.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      )
    }
    if (status)   list = list.filter((c) => c.status === status)
    if (priority) list = list.filter((c) => c.priority === priority)
    return list
  }, [allComplaints, query, status, priority, searched])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSearch = () => { setSearched(true); setPage(1) }
  const handleReset  = () => { setQuery(''); setWard(''); setZone(''); setStatus(''); setPriority(''); setSearched(false); setPage(1) }

  /* ─── stats ─── */
  const stats = {
    total:      allComplaints.length,
    open:       allComplaints.filter((c) => c.status === 'pending').length,
    inProgress: allComplaints.filter((c) => c.status === 'in_progress').length,
    resolved:   allComplaints.filter((c) => c.status === 'resolved').length,
  }

  const statCards = [
    { label: 'Total Tickets',   value: String(stats.total),      sub: 'All complaints', color: 'text-blue-600',    bg: 'bg-blue-50',    icon: '📋' },
    { label: 'Open',            value: String(stats.open),       sub: 'Pending action', color: 'text-orange-600', bg: 'bg-orange-50', icon: '📂' },
    { label: 'In Progress',     value: String(stats.inProgress), sub: 'Being resolved', color: 'text-amber-600',  bg: 'bg-amber-50',  icon: '🔄' },
    { label: 'Resolved',        value: String(stats.resolved),   sub: 'Closed tickets', color: 'text-emerald-600',bg: 'bg-emerald-50',icon: '✅' },
  ]

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Complaints & Service Tickets</h1>
          <p className="mt-0.5 text-sm text-slate-500">View and manage all registered complaints</p>
        </div>
        <button
          onClick={() => navigate('/meter-reader/register-complaint')}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition shadow-sm"
        >
          <Plus className="h-4 w-4" />Register New Complaint
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${s.bg}`}>
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 truncate">{s.label}</p>
                <p className={`text-lg font-extrabold leading-tight ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-slate-400">{s.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search panel */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800">Search Complaint / Ticket No</h2>
        </div>
        <div className="p-5 space-y-4">
          {/* Search input */}
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition"
            placeholder="Search by ticket no, consumer name, mobile..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          {/* Filter row */}
          <div className="flex flex-wrap items-end gap-3">
            {/* Ward */}
            <div className="min-w-[140px]">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Ward</label>
              <select value={ward} onChange={(e) => setWard(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                <option value="">All Wards</option>
                {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
            {/* Status */}
            <div className="min-w-[140px]">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                <option value="">All Status</option>
                <option value="pending">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            {/* Priority */}
            <div className="min-w-[120px]">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                <option value="">All</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            {/* Buttons */}
            <div className="flex gap-2 ml-auto">
              <button onClick={handleSearch}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition">
                <Search className="h-3.5 w-3.5" />Search
              </button>
              <button onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                <RefreshCw className="h-3.5 w-3.5" />Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">All Complaints & Tickets</h2>
            <p className="text-[11px] text-slate-400">View all registered complaints and their status</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSearched((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <RefreshCw className="h-3.5 w-3.5" />Refresh
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <Download className="h-3.5 w-3.5" />Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {['#', 'Ticket No', 'Complaint', 'Type', 'Status', 'Priority', 'Date', 'Assigned To', 'Action'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((c, i) => (
                <ComplaintRow
                  key={c.id}
                  complaint={c}
                  idx={(page - 1) * PAGE_SIZE + i + 1}
                  onView={() => navigate(`/meter-reader/complaint/${c.ticket_number}`)}
                />
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-14 text-center">
                    <MessageSquare className="mx-auto mb-3 h-10 w-10 text-slate-200" />
                    <p className="text-sm font-semibold text-slate-400">No complaints found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} entries
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = i + 1
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                    page === p ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}>
                  {p}
                </button>
              )
            })}
            {totalPages > 5 && <span className="px-1 text-slate-400 text-xs">...</span>}
            {totalPages > 5 && (
              <button onClick={() => setPage(totalPages)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                  page === totalPages ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}>
                {totalPages}
              </button>
            )}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
