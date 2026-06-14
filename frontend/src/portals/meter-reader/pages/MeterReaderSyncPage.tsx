import { useState, useMemo } from 'react'
import { RefreshCw, CloudUpload, CheckCircle2, Clock, Wifi, XCircle } from 'lucide-react'
import { Button } from '@/components/ui'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  getPendingReadings, syncPendingReadings, getUnsyncedCount,
  getSyncHistory,
} from '@/mocks/meterReaderStore'

export default function MeterReaderSyncPage() {
  const online = useOnlineStatus()
  const [refresh, setRefresh] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const [result, setResult] = useState<{ synced: number; failed: number } | null>(null)

  void refresh
  const pending = getPendingReadings().filter((p) => !p.synced)
  const syncedHistory = getPendingReadings().filter((p) => p.synced)
  const syncHistory = getSyncHistory()
  const lastSync = syncHistory[0] ?? null

  const stats = useMemo(() => {
    const total = syncHistory.reduce((s: number, h: { synced: number }) => s + (h.synced || 0), 0)
    const failed = syncHistory.reduce((s: number, h: { failed: number }) => s + (h.failed || 0), 0)
    return { total, failed }
  }, [syncHistory])

  const handleSync = () => {
    if (!online) { alert('You are offline. Connect to the internet to sync.'); return }
    setSyncing(true)
    setResult(null)
    setTimeout(() => {
      const res = syncPendingReadings()
      setResult(res)
      setSyncing(false)
      setRefresh((n) => n + 1)
    }, 1500)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Synchronization</h1>
        <p className="text-sm text-slate-500">Upload offline readings and bills to the server</p>
      </div>

      {/* Sync Status Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col items-center gap-4 py-10 px-5">
          <div className={`flex h-20 w-20 items-center justify-center rounded-full ${online ? 'bg-emerald-100' : 'bg-amber-100'}`}>
            {online ? <Wifi className="h-10 w-10 text-emerald-600" /> : <CloudUpload className="h-10 w-10 text-amber-600" />}
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-slate-800">
              {online ? 'Connected to Server' : 'Offline Mode'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              <strong className="text-emerald-700">{getUnsyncedCount()}</strong> reading(s) waiting to sync
            </p>
            {lastSync && (
              <p className="mt-1 text-xs text-slate-400">
                <Clock className="inline h-3 w-3 mr-1" />
                Last sync: {new Date(lastSync.timestamp).toLocaleString()}
              </p>
            )}
          </div>
          <Button variant="success" size="lg" loading={syncing} disabled={!online || pending.length === 0} onClick={handleSync}>
            <RefreshCw className="h-4 w-4" /> Sync Now
          </Button>
          {result && (
            <div className="flex gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> {result.synced} Synced
              </span>
              {result.failed > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                  <XCircle className="h-3 w-3" /> {result.failed} Failed
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sync Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Pending Uploads', value: pending.length, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Total Synced', value: stats.total, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Failed', value: stats.failed, color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border border-slate-200 ${s.bg} p-4 text-center`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending List */}
      {pending.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 bg-amber-50 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-amber-900">Pending Upload ({pending.length})</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {pending.map((p) => (
              <li key={p.local_id} className="flex gap-3 px-5 py-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  <CheckCircle2 className="h-5 w-5 text-slate-400" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-mono font-bold text-slate-800">{p.consumer_code}</p>
                  <p className="text-slate-600">{p.previous_reading} &rarr; {p.current_reading} ({p.consumption} units)</p>
                  <p className="text-xs text-slate-400">{p.reading_date}</p>
                  {p.bill_generated && <p className="text-xs font-semibold text-emerald-700">Bill: {p.bill_number}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sync History */}
      {syncHistory.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Sync History</h2>
          </div>
          <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
            {syncHistory.slice(0, 20).map((h: { id: number; timestamp: string; synced: number; failed: number }) => (
              <div key={h.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span className="text-slate-600">{new Date(h.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-emerald-600 font-semibold">{h.synced} synced</span>
                  {h.failed > 0 && <span className="text-rose-600 font-semibold">{h.failed} failed</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Synced Records */}
      {syncedHistory.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Recently Synced
            </h2>
          </div>
          <ul className="max-h-48 divide-y divide-slate-50 overflow-y-auto">
            {syncedHistory.slice(0, 10).map((p) => (
              <li key={p.local_id} className="px-5 py-2.5 text-sm text-slate-600">
                <span className="font-mono font-semibold text-slate-800">{p.consumer_code}</span>
                &mdash; {p.reading_date} &mdash; {p.consumption} units
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
