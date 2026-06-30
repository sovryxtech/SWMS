import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, ChevronDown, Trash2, ChevronLeft, ChevronRight,
  ClipboardList, Circle, CheckCircle2, RefreshCw, Loader2,
} from 'lucide-react'
import api from '@/api/client'
import { endpoints } from '@/services/endpoints'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { StatCard } from '@/components/shared'
import { useT } from '@/i18n'
import type { DashboardConsumer } from '../services/meterReaderService'
import { searchConsumersOffline, getAllConsumersOffline, type OfflineConsumer } from '@/lib/offline/idb'

const WARDS = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6']
const STATUSES = ['Pending', 'Completed', 'Skipped']
const PAGE_SIZE = 10

interface ConsumerApiItem {
  id: number;
  consumer_code: string;
  name: string;
  phone: string;
  address: string;
  ward_number: string;
  meter_number: string | null;
  meter_id: number | null;
  current_reading: number | null;
  previous_reading: number | null;
  consumption: number | null;
  last_reading_date: string | null;
  outstanding_balance: number;
}

function ConsumerRow({ consumer, onTakeReading }: { consumer: DashboardConsumer; onTakeReading: (c: DashboardConsumer) => void }) {
  const t = useT() as any
  const initials = consumer.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  const hasOutstanding = (consumer as any).outstanding_balance > 0

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-sm font-bold">{initials}</div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">{consumer.name}</p>
            <p className="text-[11px] font-medium text-blue-600">{consumer.consumer_code}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-sm text-slate-600 max-w-[160px] truncate">{consumer.address ?? '—'}</td>
      <td className="py-3 px-4 font-mono text-sm text-slate-700">{consumer.meter_number ?? '—'}</td>
      <td className="py-3 px-4">
        <p className="text-sm font-semibold text-slate-900">{consumer.current_reading ?? '—'}</p>
        {(consumer as any).last_reading_date && (
          <p className="text-[10px] text-slate-400">{new Date((consumer as any).last_reading_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
        )}
      </td>
      <td className="py-3 px-4 text-right text-sm font-semibold tabular-nums">
        {hasOutstanding ? (
          <span className="text-amber-600">Rs. {(consumer as any).outstanding_balance.toLocaleString('en-IN')}</span>
        ) : <span className="text-slate-400">—</span>}
      </td>
      <td className="py-3 px-4">
        {consumer.reading_taken ? (
          <span className="inline-flex items-center rounded-md border border-green-300 bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
            <CheckCircle2 className="mr-1 h-3 w-3" /> {t('completed')}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">{t('pending')}</span>
        )}
      </td>
      <td className="py-3 px-4">
        <button onClick={() => onTakeReading(consumer)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-400 transition active:scale-[0.97]">
          {t('takeReading')} <ChevronRight className="h-3 w-3" />
        </button>
      </td>
    </tr>
  )
}

function Pagination({ page, total, pageSize, onChange }: { page: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const t = useT() as any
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
        {t('showingEntries', {
          start: total > 0 ? (page - 1) * pageSize + 1 : 0,
          end: Math.min(page * pageSize, total),
          total: total,
        })}
      </p>
      <div className="flex items-center gap-1">
        <button onClick={() => onChange(page - 1)} disabled={page === 1} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === '...' ? <span key={`dots-${i}`} className="px-1 text-slate-400">…</span>
          : <button key={p} onClick={() => onChange(p as number)} className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${page === p ? 'border-blue-500 bg-blue-500 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{p}</button>
        )}
        <button onClick={() => onChange(page + 1)} disabled={page === totalPages} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default function MeterReaderSearchPage() {
  const t = useT() as any
  const navigate = useNavigate()
  const online = useOnlineStatus()

  const [query, setQuery] = useState('')
  const [ward, setWard] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [consumers, setConsumers] = useState<DashboardConsumer[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  function mapOfflineToDashboard(c: OfflineConsumer): DashboardConsumer {
    const meter = c.meters?.[0] ?? null
    return {
      id: c.id,
      consumer_code: c.consumer_code,
      name: c.name,
      phone: c.phone ?? '',
      address: c.address ?? '',
      ward_number: c.ward_number ?? '',
      meter_number: meter?.meter_number ?? null,
      meter_id: meter?.id ?? null,
      current_reading: c.last_reading?.current_reading ?? null,
      previous_reading: c.last_reading?.previous_reading ?? null,
      consumption: c.last_reading?.consumption ?? null,
      last_reading_date: meter?.last_reading_date ?? null,
      reading_taken: false,
      outstanding_balance: c.outstanding_balance,
    }
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true)

      if (online) {
        try {
          const params: Record<string, string | number> = { page, per_page: PAGE_SIZE }
          if (query.trim()) params.search = query.trim()
          const res = await api.get(endpoints.meterReader.consumers, { params })
          const body = res.data
          const list: ConsumerApiItem[] = body?.data ?? []
          const mapped: DashboardConsumer[] = list.map((c) => ({
            ...c,
            phone: c.phone ?? '',
            address: c.address ?? '',
            ward_number: c.ward_number ?? '',
            meter_number: c.meter_number ?? null,
            meter_id: c.meter_id ?? null,
            reading_taken: (c as any).reading_taken ?? false,
            current_reading: c.current_reading ?? null,
            consumption: c.consumption ?? null,
          }))
          setConsumers(mapped)
          setTotal(body?.meta?.total ?? 0)
        } catch {
          await loadFromOffline()
        }
      } else {
        await loadFromOffline()
      }

      setLoading(false)
    }, 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, ward, page, online])

  async function loadFromOffline() {
    try {
      let offlineData: OfflineConsumer[]
      if (query.trim()) {
        offlineData = await searchConsumersOffline(query.trim())
      } else {
        offlineData = await getAllConsumersOffline()
      }
      const mapped = offlineData.map(mapOfflineToDashboard)
      setConsumers(mapped)
      setTotal(mapped.length)
    } catch {
      setConsumers([])
      setTotal(0)
    }
  }

  const stats = useMemo(() => ({
    total: total,
    pending: consumers.filter((c) => !c.reading_taken).length,
    completed: consumers.filter((c) => c.reading_taken).length,
  }), [consumers, total])

  const wardFiltered = useMemo(() => {
    if (!ward) return consumers
    const wardNum = ward.replace('Ward ', '')
    return consumers.filter((c) => c.ward_number === wardNum)
  }, [consumers, ward])

  const statusFiltered = useMemo(() => {
    if (!status) return wardFiltered
    if (status === 'Completed') return wardFiltered.filter((c) => c.reading_taken)
    if (status === 'Pending') return wardFiltered.filter((c) => !c.reading_taken)
    return wardFiltered
  }, [wardFiltered, status])

  const displayed = statusFiltered

  const handleTakeReading = (consumer: DashboardConsumer) => {
    navigate(`/meter-reader/reading/${encodeURIComponent(consumer.consumer_code)}`)
  }

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold text-slate-900">{t('takeReading')}</h1><p className="mt-0.5 text-sm text-slate-500">{t('searchByNameConsumerCode')}</p></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('totalConsumers')} value={stats.total} icon={ClipboardList} variant="blue" status={t('allActive') || 'All active'} />
        <StatCard label={t('pendingReadings') || t('pending')} value={stats.pending} icon={Circle} variant="blue" status={t('notTakenToday') || 'Not taken today'} />
        <StatCard label={t('completed')} value={stats.completed} icon={CheckCircle2} variant="blue" status={t('today') || 'Today'} />
        <StatCard label={t('syncStatus')} value={online ? t('online') : t('offline')} icon={RefreshCw} variant={online ? 'blue' : 'amber'} status={online ? t('connected') || 'Connected' : t('offline')} />
      </div>
      <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 border-b border-slate-100 px-4 py-3">
          <div className="relative w-full sm:min-w-[220px] sm:flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/80 pl-9 pr-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200 transition"
              placeholder={t('searchByNameConsumerCode')} value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} />
          </div>
          <div className="relative w-full sm:w-auto">
            <select value={ward} onChange={(e) => { setWard(e.target.value); setPage(1) }} className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200 transition cursor-pointer">
              <option value="">{t('allWards')}</option>
              {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
          <div className="relative w-full sm:w-auto">
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200 transition cursor-pointer">
              <option value="">{t('allStatus')}</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
          <button onClick={() => { setQuery(''); setWard(''); setStatus(''); setPage(1) }} className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition" title={t('clearFilters') || "Clear filters"}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t('consumer')}</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t('address')}</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t('meterNumber') || 'Meter No.'}</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t('lastReading')}</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">{t('outstandingDues') || t('outstandingAmount') || 'Outstanding'}</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">{t('status')}</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">{t('action')} ▾</th>
                </tr>
              </thead>
              <tbody>
                {displayed.length > 0 ? displayed.map((c) => (
                  <ConsumerRow key={c.id} consumer={c} onTakeReading={handleTakeReading} />
                )) : (
                  <tr><td colSpan={7} className="py-16 text-center">
                    <Search className="mx-auto mb-3 h-10 w-10 text-slate-200" />
                    <p className="text-sm font-semibold text-slate-400">{t('noConsumersFound') || 'No consumers found'}</p>
                    <p className="mt-1 text-xs text-slate-300">{t('tryAdjustingFilters') || 'Try adjusting your search or filters'}</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={page} total={total} pageSize={PAGE_SIZE} onChange={(p) => setPage(p)} />
      </div>
    </div>
  )
}
