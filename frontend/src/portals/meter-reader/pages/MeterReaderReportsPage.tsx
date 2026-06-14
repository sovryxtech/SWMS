import { useState } from 'react'
import {
  BarChart3, Calendar, Download, FileText,
  CheckCircle2, Gauge, WifiOff, TrendingUp, Users, CreditCard,
} from 'lucide-react'
import { getMockReadings, getMockBills, getMockPayments } from '@/mocks/mockData'
import { getPendingReadings, getMeterReaderConsumers, getSyncHistory } from '@/mocks/meterReaderStore'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

const TODAY = new Date().toISOString().slice(0, 10)

function groupByDate(readings: { reading_date: string; consumption: number }[]) {
  const map: Record<string, { count: number; units: number }> = {}
  for (const r of readings) {
    if (!map[r.reading_date]) map[r.reading_date] = { count: 0, units: 0 }
    map[r.reading_date].count++
    map[r.reading_date].units += r.consumption
  }
  return Object.entries(map)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, v]) => ({ date, ...v }))
}

export default function MeterReaderReportsPage() {
  const online    = useOnlineStatus()
  const [tab, setTab] = useState<'daily' | 'collection' | 'sync' | 'offline'>('daily')
  const [dateFrom, setDateFrom] = useState(
    () => new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
  )
  const [dateTo, setDateTo] = useState(TODAY)

  const synced   = getMockReadings()
  const pending  = getPendingReadings()
  const consumers = getMeterReaderConsumers()
  const nameFor  = (id: number) => consumers.find((c) => c.id === id)?.name ?? `ID ${id}`

  // Filter by date range
  const filteredSynced = synced.filter(
    (r) => r.reading_date >= dateFrom && r.reading_date <= dateTo
  )
  const grouped = groupByDate(filteredSynced)

  // Today's stats
  const todayReadings = synced.filter((r) => r.reading_date === TODAY)
  const todayUnits    = todayReadings.reduce((s, r) => s + r.consumption, 0)
  const pendingCount  = pending.filter((p) => !p.synced).length

  // Collection data
  const allBills = getMockBills()
  const allPayments = getMockPayments()
  const totalCollected = allBills.filter((b) => b.status === 'paid').reduce((s, b) => s + b.paid_amount, 0)
  const todayPayments = allPayments.filter((p) => p.payment_date === TODAY)
  const todayCollected = todayPayments.reduce((s, p) => s + p.amount, 0)
  const methodBreakdown = allPayments.reduce((acc: Record<string, number>, p) => {
    acc[p.payment_method] = (acc[p.payment_method] || 0) + p.amount
    return acc
  }, {})

  // Sync data
  const syncHistory = getSyncHistory()
  const totalSynced = syncHistory.reduce((s: number, h: { synced: number }) => s + (h.synced || 0), 0)
  const totalFailed = syncHistory.reduce((s: number, h: { failed: number }) => s + (h.failed || 0), 0)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500">Daily reading reports and offline record history</p>
      </div>

      {/* Today's summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Today's Readings",  value: todayReadings.length, icon: Gauge,       color: 'bg-emerald-100 text-emerald-700' },
          { label: "Today's Units",     value: todayUnits,            icon: TrendingUp,  color: 'bg-blue-100 text-blue-700' },
          { label: 'Pending Sync',      value: pendingCount,          icon: WifiOff,     color: 'bg-amber-100 text-amber-700' },
          { label: 'Total Consumers',   value: consumers.length,      icon: Users,       color: 'bg-violet-100 text-violet-700' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full ${s.color}`}>
              <s.icon className="h-4 w-4" />
            </div>
            <p className="text-xl font-bold text-slate-900">{s.value}</p>
            <p className="text-[11px] text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tab selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'daily',      label: 'Daily Reading Report', icon: BarChart3 },
          { id: 'collection', label: 'Collection Report',    icon: CreditCard },
          { id: 'sync',       label: 'Sync Report',          icon: WifiOff },
          { id: 'offline',    label: 'Offline Records',      icon: FileText },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'daily' | 'collection' | 'sync' | 'offline')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ── DAILY READING REPORT ── */}
      {tab === 'daily' && (
        <div className="space-y-4">
          {/* Date filter */}
          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <label className="filter-label">From</label>
              <input
                type="date"
                className="form-input mt-1"
                value={dateFrom}
                max={dateTo}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="filter-label">To</label>
              <input
                type="date"
                className="form-input mt-1"
                value={dateTo}
                min={dateFrom}
                max={TODAY}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <button className="ml-auto inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          {/* Summary by date */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Summary by Date</h2>
              <p className="text-xs text-slate-400">{filteredSynced.length} readings in range</p>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Readings</th>
                    <th>Total Units</th>
                    <th>Avg Units</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped.map((row) => (
                    <tr key={row.date}>
                      <td className="font-medium">{row.date}</td>
                      <td>{row.count}</td>
                      <td className="font-semibold text-emerald-700">{row.units}</td>
                      <td>{row.count > 0 ? Math.round(row.units / row.count) : 0}</td>
                      <td>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Synced
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!grouped.length && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-400">
                        No readings in this date range.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed readings table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">Detailed Readings</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Consumer</th>
                    <th>Prev</th>
                    <th>Current</th>
                    <th>Units</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSynced.map((r) => (
                    <tr key={r.id}>
                      <td>{r.reading_date}</td>
                      <td className="font-medium">{nameFor(r.consumer_id)}</td>
                      <td>{r.previous_reading}</td>
                      <td>{r.current_reading}</td>
                      <td className="font-semibold text-emerald-700">{r.consumption}</td>
                      <td>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                          {r.source}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!filteredSynced.length && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-400">No readings found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── COLLECTION REPORT ── */}
      {tab === 'collection' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">Total Collected</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">Rs. {totalCollected.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">Today's Collection</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">Rs. {todayCollected.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">Paid Bills</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{allBills.filter((b) => b.status === 'paid').length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">Pending Bills</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{allBills.filter((b) => b.status !== 'paid').length}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">Payment Methods</h2>
            </div>
            <div className="p-5 space-y-3">
              {Object.entries(methodBreakdown).map(([method, amount]) => (
                <div key={method} className="flex items-center justify-between">
                  <span className="font-medium capitalize text-slate-700">{method}</span>
                  <span className="font-bold text-emerald-700">Rs. {amount.toLocaleString()}</span>
                </div>
              ))}
              {Object.keys(methodBreakdown).length === 0 && (
                <p className="text-sm text-slate-400 text-center py-4">No payments recorded yet.</p>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">Recent Collections</h2>
            </div>
            <div className="divide-y divide-slate-50">
              {allPayments.slice(0, 10).map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <p className="font-mono font-semibold text-slate-800">{p.receipt_number}</p>
                    <p className="text-xs text-slate-400">{p.payment_date} &middot; {p.payment_method}</p>
                  </div>
                  <p className="font-bold text-emerald-700">Rs. {p.amount.toLocaleString()}</p>
                </div>
              ))}
              {allPayments.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-slate-400">No collections yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── SYNC REPORT ── */}
      {tab === 'sync' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center">
              <p className="text-xs uppercase tracking-wide text-slate-400">Uploaded Records</p>
              <p className="mt-1 text-3xl font-bold text-emerald-700">{totalSynced}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center">
              <p className="text-xs uppercase tracking-wide text-slate-400">Failed Records</p>
              <p className="mt-1 text-3xl font-bold text-rose-600">{totalFailed}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center">
              <p className="text-xs uppercase tracking-wide text-slate-400">Pending</p>
              <p className="mt-1 text-3xl font-bold text-amber-600">{pendingCount}</p>
            </div>
          </div>

          {syncHistory.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-3.5">
                <h2 className="text-sm font-semibold text-slate-900">Sync Log</h2>
              </div>
              <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                {syncHistory.map((h: { id: number; timestamp: string; synced: number; failed: number }) => (
                  <div key={h.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                    <span className="text-slate-600">{new Date(h.timestamp).toLocaleString()}</span>
                    <div className="flex gap-3">
                      <span className="text-emerald-600 font-semibold">{h.synced} uploaded</span>
                      {h.failed > 0 && <span className="text-rose-600 font-semibold">{h.failed} failed</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {syncHistory.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white py-12 text-center shadow-sm">
              <WifiOff className="mx-auto mb-3 h-8 w-8 text-slate-300" />
              <p className="text-sm text-slate-500">No sync history available.</p>
            </div>
          )}
        </div>
      )}

      {/* ── OFFLINE RECORD HISTORY ── */}
      {tab === 'offline' && (
        <div className="space-y-4">
          {/* Status banner */}
          <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
            online
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}>
            <WifiOff className="h-4 w-4 shrink-0" />
            <span className="font-semibold">
              {online ? 'Online — local records below have been synced.' : 'Offline — showing all locally saved records.'}
            </span>
          </div>

          {/* All offline/pending records */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Local Records ({pending.length})
              </h2>
              <div className="flex gap-2">
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  {pending.filter((p) => !p.synced).length} pending
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  {pending.filter((p) => p.synced).length} synced
                </span>
              </div>
            </div>

            {pending.length === 0 ? (
              <div className="py-12 text-center">
                <FileText className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                <p className="text-sm text-slate-500">No offline records found.</p>
                <p className="text-xs text-slate-400 mt-1">All readings are synced to the server.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Local ID</th>
                      <th>Consumer</th>
                      <th>Date</th>
                      <th>Prev → Current</th>
                      <th>Units</th>
                      <th>Bill</th>
                      <th>Sync Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((p) => (
                      <tr key={p.local_id}>
                        <td className="font-mono text-xs text-slate-400">{p.local_id.slice(-8)}</td>
                        <td className="font-medium">{p.consumer_code}</td>
                        <td>{p.reading_date}</td>
                        <td>{p.previous_reading} → {p.current_reading}</td>
                        <td className="font-semibold text-emerald-700">{p.consumption}</td>
                        <td>
                          {p.bill_generated ? (
                            <span className="font-mono text-xs text-emerald-700">{p.bill_number}</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td>
                          {p.synced ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Synced
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                              <WifiOff className="h-3 w-3" /> Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Local storage info */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700">Offline Storage Info</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-400">Storage Used</p>
                <p className="font-bold text-slate-800">~{Math.round(JSON.stringify(pending).length / 1024)} KB</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-400">Records Saved</p>
                <p className="font-bold text-slate-800">{pending.length} records</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
