import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, ChevronDown, Trash2, ChevronLeft, ChevronRight,
  ClipboardList, Circle, CheckCircle2, RefreshCw,
} from 'lucide-react'
import {
  getMeterReaderConsumers, getMeterByConsumerId, getBillingInfo,
  getLastReadingForConsumer, getUnsyncedCount, getTodayStats,
} from '@/mocks/meterReaderStore'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import type { Consumer } from '@/types'

const WARDS = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6']
const STATUSES = ['Pending', 'Completed', 'Skipped']
const PAGE_SIZE = 5

/* ─── Stat Cards ─── */
function StatCard({
  icon,
  iconBg,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  iconBg: string
  label: string
  value: string | number
  sub: string
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-white border border-slate-200 p-5 shadow-sm flex-1 min-w-0">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 leading-tight">{value}</p>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
    </div>
  )
}

/* ─── Consumer Row ─── */
function ConsumerRow({ consumer, onTakeReading }: { consumer: Consumer; onTakeReading: (c: Consumer) => void }) {
  const meter = getMeterByConsumerId(consumer.id)
  const lastReading = getLastReadingForConsumer(consumer.id)

  const initials = consumer.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
      {/* Consumer */}
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-sm font-bold">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900">{consumer.name}</p>
            <p className="text-xs font-medium text-emerald-600">{consumer.consumer_code}</p>
          </div>
        </div>
      </td>
      {/* Address */}
      <td className="py-4 px-4 text-sm text-slate-600 max-w-[180px]">
        {consumer.address ?? '—'}
      </td>
      {/* Meter No */}
      <td className="py-4 px-4 font-mono text-sm text-slate-700">
        {meter?.meter_number ?? '—'}
      </td>
      {/* Last Reading */}
      <td className="py-4 px-4">
        <p className="text-sm font-extrabold text-slate-900">{lastReading?.current_reading ?? '—'}</p>
        <p className="text-xs text-slate-400">{lastReading?.reading_date ?? '—'}</p>
      </td>
      {/* Status */}
      <td className="py-4 px-4">
        <span className="inline-flex items-center rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
          Pending
        </span>
      </td>
      {/* Action */}
      <td className="py-4 px-4">
        <button
          onClick={() => onTakeReading(consumer)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-400 transition active:scale-[0.97]"
        >
          Take Reading
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  )
}

/* ─── Pagination ─── */
function Pagination({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number
  total: number
  pageSize: number
  onChange: (p: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  const pages: (number | '...')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1, 2, 3)
    if (page > 4) pages.push('...')
    if (page > 3 && page < totalPages - 2) pages.push(page)
    if (page < totalPages - 3) pages.push('...')
    pages.push(totalPages - 1, totalPages)
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 text-sm">
      <p className="text-slate-500 text-xs">
        Showing {Math.min((page - 1) * pageSize + 1, total)} to {Math.min(page * pageSize, total)} of {total} entries
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-1 text-slate-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p as number)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                page === p
                  ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page === totalPages}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

/* ─── Main Page ─── */
export default function MeterReaderSearchPage() {
  const navigate = useNavigate()
  const allConsumers = getMeterReaderConsumers()
  const stats = getTodayStats()
  const unsynced = getUnsyncedCount()
  const online = useOnlineStatus()

  const [activeTab, setActiveTab] = useState<'assigned' | 'search'>('assigned')
  const [query, setQuery] = useState('')
  const [ward, setWard] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let list = allConsumers
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.consumer_code.toLowerCase().includes(q) ||
          getMeterByConsumerId(c.id)?.meter_number.toLowerCase().includes(q)
      )
    }
    if (ward) {
      const wardNum = ward.replace('Ward ', '')
      list = list.filter((c) => c.ward_number === wardNum)
    }
    return list
  }, [allConsumers, query, ward])

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleTakeReading = (consumer: Consumer) => {
    navigate(`/meter-reader/reading/${encodeURIComponent(consumer.consumer_code)}`)
  }

  const handleQueryChange = (v: string) => {
    setQuery(v)
    setPage(1)
  }

  return (
    <div className="space-y-5">
      {/* ── Page Header ── */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Take Reading</h1>
        <p className="mt-0.5 text-sm text-slate-500">Select a consumer from your assigned list or search manually</p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={
            <ClipboardList className="h-6 w-6 text-emerald-600" />
          }
          iconBg="bg-emerald-100"
          label="Today's Assigned"
          value={stats.totalAssigned}
          sub="Total consumers"
        />
        <StatCard
          icon={
            <div className="relative flex h-6 w-6 items-center justify-center">
              <div className="h-6 w-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
            </div>
          }
          iconBg="bg-blue-50"
          label="Pending Readings"
          value={stats.pending}
          sub="Remaining"
        />
        <StatCard
          icon={<CheckCircle2 className="h-6 w-6 text-emerald-500" />}
          iconBg="bg-emerald-50"
          label="Completed"
          value={stats.completed}
          sub="Today"
        />
        <StatCard
          icon={<RefreshCw className="h-6 w-6 text-amber-500" />}
          iconBg="bg-amber-50"
          label="Not Synced"
          value={unsynced}
          sub="Offline records"
        />
      </div>

      {/* ── Tabs + Table ── */}
      <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-4 pt-1">
          <button
            onClick={() => { setActiveTab('assigned'); setPage(1) }}
            className={`relative mr-6 py-3 text-sm font-semibold transition ${
              activeTab === 'assigned'
                ? 'text-emerald-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Assigned List
            {activeTab === 'assigned' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-500" />
            )}
          </button>
          <button
            onClick={() => { setActiveTab('search'); setPage(1) }}
            className={`relative py-3 text-sm font-semibold transition ${
              activeTab === 'search'
                ? 'text-emerald-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Search Consumer
            {activeTab === 'search' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-500" />
            )}
          </button>
        </div>

        {/* Search + Filters Bar */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 border-b border-slate-100 px-4 py-3">
          {/* Search input */}
          <div className="relative w-full sm:min-w-[220px] sm:flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/80 pl-9 pr-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200 transition"
              placeholder="Search by name, consumer code, meter no..."
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              autoFocus={activeTab === 'search'}
            />
          </div>

          {/* Ward filter */}
          <div className="relative w-full sm:w-auto">
            <select
              value={ward}
              onChange={(e) => { setWard(e.target.value); setPage(1) }}
              className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200 transition cursor-pointer"
            >
              <option value="">All Wards</option>
              {WARDS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {/* Status filter */}
          <div className="relative w-full sm:w-auto">
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1) }}
              className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200 transition cursor-pointer"
            >
              <option value="">All Status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {/* Clear filters */}
          <button
            onClick={() => { setQuery(''); setWard(''); setStatus(''); setPage(1) }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition"
            title="Clear filters"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Consumer</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Meter No.</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Last Reading</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Action&nbsp;▾
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.length > 0 ? (
                paginated.map((c) => (
                  <ConsumerRow key={c.id} consumer={c} onTakeReading={handleTakeReading} />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Search className="mx-auto mb-3 h-10 w-10 text-slate-200" />
                    <p className="text-sm font-semibold text-slate-400">No consumers found</p>
                    <p className="mt-1 text-xs text-slate-300">Try adjusting your search or filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <Pagination
          page={page}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          onChange={(p) => setPage(p)}
        />
      </div>
    </div>
  )
}
