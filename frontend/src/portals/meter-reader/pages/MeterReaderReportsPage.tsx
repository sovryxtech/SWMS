import { useState } from 'react'
import {
  BarChart3, Calendar, Download, FileText,
  CheckCircle2, Gauge, WifiOff, TrendingUp, Users, CreditCard,
} from 'lucide-react'
import { getMockReadings, getMockBills, getMockPayments } from '@/mocks/mockData'
import { getPendingReadings, getMeterReaderConsumers, getSyncHistory } from '@/mocks/meterReaderStore'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { StatCard } from '@/components/shared'
import { useT } from '@/i18n'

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
  const t = useT() as any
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
        <h1 className="text-xl font-bold text-slate-900">{t('reports')}</h1>
        <p className="text-sm text-slate-500">{t('dailyReadingReportsDesc')}</p>
      </div>

      {/* Today's summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label={t('todaysReadings')} value={todayReadings.length} icon={Gauge} variant="blue" />
        <StatCard label={t('todaysUnits')} value={todayUnits} icon={TrendingUp} variant="blue" />
        <StatCard label={t('pendingSync')} value={pendingCount} icon={WifiOff} variant="amber" />
        <StatCard label={t('totalConsumers')} value={consumers.length} icon={Users} variant="violet" />
      </div>

      {/* Tab selector */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'daily',      label: t('dailyReadingReport'), icon: BarChart3 },
          { id: 'collection', label: t('collectionReport'),    icon: CreditCard },
          { id: 'sync',       label: t('syncReport'),          icon: WifiOff },
          { id: 'offline',    label: t('offlineRecords'),      icon: FileText },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'daily' | 'collection' | 'sync' | 'offline')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === t.id
                ? 'bg-blue-600 text-white shadow-sm'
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
              <label className="filter-label">{t('from') || 'From'}</label>
              <input
                type="date"
                className="form-input mt-1"
                value={dateFrom}
                max={dateTo}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="filter-label">{t('to') || 'To'}</label>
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
              <Download className="h-4 w-4" /> {t('exportCSV')}
            </button>
          </div>

          {/* Summary by date */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">{t('summaryByDate')}</h2>
              <p className="text-xs text-slate-400">{t('readingsInRange', { count: filteredSynced.length })}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('date')}</th>
                    <th>{t('readings') || 'Readings'}</th>
                    <th>{t('totalUnits') || 'Total Units'}</th>
                    <th>{t('avgUnits')}</th>
                    <th>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped.map((row) => (
                    <tr key={row.date}>
                      <td className="font-medium">{row.date}</td>
                      <td>{row.count}</td>
                      <td className="font-semibold text-blue-700">{row.units}</td>
                      <td>{row.count > 0 ? Math.round(row.units / row.count) : 0}</td>
                      <td>
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                          <CheckCircle2 className="h-3 w-3" /> {t('synced')}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!grouped.length && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-400">
                        {t('noReadingsInRange')}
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
              <h2 className="text-sm font-semibold text-slate-900">{t('detailedReadings')}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t('date')}</th>
                    <th>{t('consumer')}</th>
                    <th>{t('prev')}</th>
                    <th>{t('current')}</th>
                    <th>{t('units')}</th>
                    <th>{t('source')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSynced.map((r) => (
                    <tr key={r.id}>
                      <td>{r.reading_date}</td>
                      <td className="font-medium">{nameFor(r.consumer_id)}</td>
                      <td>{r.previous_reading}</td>
                      <td>{r.current_reading}</td>
                      <td className="font-semibold text-blue-700">{r.consumption}</td>
                      <td>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                          {r.source}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!filteredSynced.length && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-400">{t('noReadingsFound')}</td>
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
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('totalCollected') || 'Total Collected'}</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">Rs. {totalCollected.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('todaysCollection')}</p>
              <p className="mt-1 text-2xl font-bold text-blue-700">Rs. {todayCollected.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('paidBills')}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{allBills.filter((b) => b.status === 'paid').length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('pendingBills')}</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{allBills.filter((b) => b.status !== 'paid').length}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">{t('paymentMethods')}</h2>
            </div>
            <div className="p-5 space-y-3">
              {Object.entries(methodBreakdown).map(([method, amount]) => (
                <div key={method} className="flex items-center justify-between">
                  <span className="font-medium capitalize text-slate-700">{method}</span>
                  <span className="font-bold text-blue-700">Rs. {amount.toLocaleString()}</span>
                </div>
              ))}
              {Object.keys(methodBreakdown).length === 0 && (
                <p className="text-sm text-slate-400 text-center py-4">{t('noPaymentsRecorded')}</p>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-slate-900">{t('recentCollections')}</h2>
            </div>
            <div className="divide-y divide-slate-50">
              {allPayments.slice(0, 10).map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <p className="font-mono font-semibold text-slate-800">{p.receipt_number}</p>
                    <p className="text-xs text-slate-400">{p.payment_date} &middot; {p.payment_method}</p>
                  </div>
                  <p className="font-bold text-blue-700">Rs. {p.amount.toLocaleString()}</p>
                </div>
              ))}
              {allPayments.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-slate-400">{t('noCollectionsYet')}</p>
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
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('uploadedRecords')}</p>
              <p className="mt-1 text-3xl font-bold text-blue-700">{totalSynced}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center">
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('failedRecords')}</p>
              <p className="mt-1 text-3xl font-bold text-rose-600">{totalFailed}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center">
              <p className="text-xs uppercase tracking-wide text-slate-400">{t('pending')}</p>
              <p className="mt-1 text-3xl font-bold text-amber-600">{pendingCount}</p>
            </div>
          </div>

          {syncHistory.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-3.5">
                <h2 className="text-sm font-semibold text-slate-900">{t('syncLog')}</h2>
              </div>
              <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                {syncHistory.map((h: { id: number; timestamp: string; synced: number; failed: number }) => (
                  <div key={h.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                    <span className="text-slate-600">{new Date(h.timestamp).toLocaleString()}</span>
                    <div className="flex gap-3">
                      <span className="text-blue-600 font-semibold">{h.synced} uploaded</span>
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
              <p className="text-sm text-slate-500">{t('noSyncHistoryDesc')}</p>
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
              ? 'border-blue-200 bg-blue-50 text-blue-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}>
            <WifiOff className="h-4 w-4 shrink-0" />
            <span className="font-semibold">
              {online ? t('onlineSyncedMsg') : t('offlineSavedMsg')}
            </span>
          </div>

          {/* All offline/pending records */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                {t('localRecords', { count: pending.length })}
              </h2>
              <div className="flex gap-2">
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  {pending.filter((p) => !p.synced).length} {t('pending')}
                </span>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                  {pending.filter((p) => p.synced).length} {t('synced')}
                </span>
              </div>
            </div>

            {pending.length === 0 ? (
              <div className="py-12 text-center">
                <FileText className="mx-auto mb-3 h-8 w-8 text-slate-300" />
                <p className="text-sm text-slate-500">{t('noOfflineRecordsDesc')}</p>
                <p className="text-xs text-slate-400 mt-1">{t('allReadingsSyncedServer')}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('localId')}</th>
                      <th>{t('consumer')}</th>
                      <th>{t('date')}</th>
                      <th>{t('prevCurrent')}</th>
                      <th>{t('units')}</th>
                      <th>{t('bill')}</th>
                      <th>{t('syncStatus') || 'Sync Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((p) => (
                      <tr key={p.local_id}>
                        <td className="font-mono text-xs text-slate-400">{p.local_id.slice(-8)}</td>
                        <td className="font-medium">{p.consumer_code}</td>
                        <td>{p.reading_date}</td>
                        <td>{p.previous_reading} → {p.current_reading}</td>
                        <td className="font-semibold text-blue-700">{p.consumption}</td>
                        <td>
                          {p.bill_generated ? (
                            <span className="font-mono text-xs text-blue-700">{p.bill_number}</span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td>
                          {p.synced ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                              <CheckCircle2 className="h-3 w-3" /> {t('synced')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                              <WifiOff className="h-3 w-3" /> {t('pending')}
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
              <p className="text-sm font-semibold text-slate-700">{t('offlineStorageInfo')}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-400">{t('storageUsed')}</p>
                <p className="font-bold text-slate-800">~{Math.round(JSON.stringify(pending).length / 1024)} KB</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-400">{t('recordsSaved')}</p>
                <p className="font-bold text-slate-800">{pending.length} {t('records') || 'records'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
