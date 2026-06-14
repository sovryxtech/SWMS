import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, Search } from 'lucide-react'
import { getMockReadings } from '@/mocks/mockData'
import { getPendingReadings, getMeterReaderConsumers, getMeterByConsumerId } from '@/mocks/meterReaderStore'
import { StatusBadge } from '@/components/shared'

export default function MeterReaderHistoryPage() {
  const [searchParams] = useSearchParams()
  const consumerFilter = searchParams.get('consumer') ?? ''

  const [tab, setTab] = useState<'synced' | 'pending'>('synced')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState(new Date().toISOString().slice(0, 10))
  const [searchQuery, setSearchQuery] = useState(consumerFilter)

  const readings = getMockReadings()
  const pending = getPendingReadings()
  const consumers = getMeterReaderConsumers()

  const nameFor = (id: number) => consumers.find((c) => c.id === id)?.name ?? `ID ${id}`
  const codeFor = (id: number) => consumers.find((c) => c.id === id)?.consumer_code ?? ''
  const meterFor = (id: number) => {
    const meter = getMeterByConsumerId(id)
    return meter?.meter_number ?? ''
  }

  const filteredSynced = useMemo(() => {
    let items = [...readings]
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter((r) => {
        const name = (consumers.find((c) => c.id === r.consumer_id)?.name ?? '').toLowerCase()
        const code = (consumers.find((c) => c.id === r.consumer_id)?.consumer_code ?? '').toLowerCase()
        const meter = (getMeterByConsumerId(r.consumer_id)?.meter_number ?? '').toLowerCase()
        return name.includes(q) || code.includes(q) || meter.includes(q)
      })
    }
    if (dateFrom) items = items.filter((r) => r.reading_date >= dateFrom)
    if (dateTo) items = items.filter((r) => r.reading_date <= dateTo)
    return items.sort((a, b) => b.reading_date.localeCompare(a.reading_date))
  }, [readings, searchQuery, dateFrom, dateTo, consumers])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Reading History</h1>
        <p className="text-sm text-slate-500">View past readings with filters</p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="filter-label">Search Consumer / Meter</label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="form-input w-full pl-9" placeholder="Name, code, or meter number"
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="filter-label">From</label>
            <input type="date" className="form-input mt-1" value={dateFrom} max={dateTo} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div>
            <label className="filter-label">To</label>
            <input type="date" className="form-input mt-1" value={dateTo} min={dateFrom} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['synced', 'pending'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
              tab === t ? 'bg-emerald-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}>
            {t === 'synced' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
            {t} ({t === 'synced' ? filteredSynced.length : pending.filter((p) => !p.synced).length})
          </button>
        ))}
      </div>

      {/* Synced Readings */}
      {tab === 'synced' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Consumer</th>
                  <th>Meter No.</th>
                  <th>Previous</th>
                  <th>Current</th>
                  <th>Units</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredSynced.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium">{r.reading_date}</td>
                    <td>
                      <Link to={`/meter-reader/consumer/${encodeURIComponent(codeFor(r.consumer_id))}`}
                        className="font-medium text-emerald-700 hover:underline">
                        {nameFor(r.consumer_id)}
                      </Link>
                    </td>
                    <td className="font-mono text-xs text-slate-500">{meterFor(r.consumer_id)}</td>
                    <td>{r.previous_reading}</td>
                    <td>{r.current_reading}</td>
                    <td className="font-semibold text-emerald-700">{r.consumption}</td>
                    <td className="text-xs text-slate-400 max-w-[120px] truncate">
                      {'remarks' in r ? (r as { remarks?: string }).remarks : '—'}
                    </td>
                  </tr>
                ))}
                {!filteredSynced.length && (
                  <tr><td colSpan={7} className="py-10 text-center text-sm text-slate-400">No readings found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending */}
      {tab === 'pending' && (
        <div className="space-y-2">
          {pending.filter((p) => !p.synced).map((p) => (
            <div key={p.local_id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                <Clock className="h-6 w-6 text-slate-300" />
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/meter-reader/consumer/${encodeURIComponent(p.consumer_code)}`}
                  className="font-mono text-sm font-bold text-emerald-700 hover:underline">
                  {p.consumer_code}
                </Link>
                <p className="mt-0.5 text-sm text-slate-700">
                  {p.previous_reading} &rarr; {p.current_reading}
                  <span className="ml-1 font-semibold text-emerald-700">({p.consumption} units)</span>
                </p>
                <p className="text-xs text-slate-400">{p.reading_date}</p>
                <div className="mt-1"><StatusBadge status="pending" /></div>
              </div>
            </div>
          ))}
          {!pending.filter((p) => !p.synced).length && (
            <div className="rounded-xl border border-slate-200 bg-white py-14 text-center shadow-sm">
              <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">No pending readings.</p>
            </div>
          )}
        </div>
      )}

      <Link to="/meter-reader/sync" className="block text-center text-sm font-semibold text-emerald-600 hover:text-emerald-700">
        Open Sync Page &rarr;
      </Link>
    </div>
  )
}
