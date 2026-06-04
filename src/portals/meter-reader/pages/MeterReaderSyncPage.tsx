import { useState } from 'react'
import { RefreshCw, CloudUpload, CheckCircle2, Image } from 'lucide-react'
import { OnlineBanner } from '../components/OnlineBanner'
import { Button } from '@/components/ui/button'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  getPendingReadings,
  syncPendingReadings,
  getUnsyncedCount,
} from '@/mocks/meterReaderStore'

export default function MeterReaderSyncPage() {
  const online = useOnlineStatus()
  const [refresh, setRefresh] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const [result, setResult] = useState<{ synced: number; failed: number } | null>(null)

  void refresh
  const pending = getPendingReadings().filter((p) => !p.synced)
  const syncedHistory = getPendingReadings().filter((p) => p.synced)

  const handleSync = () => {
    if (!online) {
      alert('You are offline. Connect to the internet to sync.')
      return
    }
    setSyncing(true)
    setResult(null)
    setTimeout(() => {
      const res = syncPendingReadings()
      setResult(res)
      setSyncing(false)
      setRefresh((n) => n + 1)
    }, 1200)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Synchronization</h1>
        <p className="text-sm text-slate-500">
          Upload offline readings and bills to the server
        </p>
      </div>

      <OnlineBanner />

      <div className="card">
        <div className="card-body flex flex-col items-center gap-4 py-8">
          <CloudUpload className="h-12 w-12 text-emerald-600" />
          <p className="text-center text-sm text-slate-600">
            <strong>{getUnsyncedCount()}</strong> reading(s) waiting to sync
          </p>
          <Button
            variant="success"
            size="lg"
            loading={syncing}
            disabled={!online || pending.length === 0}
            onClick={handleSync}
          >
            <RefreshCw className="h-4 w-4" />
            Sync now
          </Button>
          {!online && (
            <p className="text-xs text-amber-700">Connect to internet to sync</p>
          )}
          {result && (
            <p className="text-sm font-semibold text-emerald-700">
              Synced {result.synced} item(s)
              {result.failed > 0 && `, ${result.failed} failed`}
            </p>
          )}
        </div>
      </div>

      {pending.length > 0 && (
        <div className="card overflow-hidden">
          <div className="card-header bg-amber-50">
            <h2 className="text-sm font-bold text-amber-900">Pending upload</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {pending.map((p) => (
              <li key={p.local_id} className="flex gap-3 px-4 py-3">
                {p.meter_image ? (
                  <img src={p.meter_image} alt="" className="h-14 w-14 rounded object-cover border" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded bg-slate-100">
                    <Image className="h-5 w-5 text-slate-400" />
                  </div>
                )}
                <div className="flex-1 text-sm">
                  <p className="font-mono font-bold">{p.consumer_code}</p>
                  <p>
                    {p.previous_reading} → {p.current_reading} ({p.consumption} units)
                  </p>
                  <p className="text-xs text-slate-500">{p.reading_date}</p>
                  {p.bill_generated && (
                    <p className="text-xs font-semibold text-emerald-700">
                      Bill: {p.bill_number}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {syncedHistory.length > 0 && (
        <div className="card overflow-hidden">
          <div className="card-header">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Recently synced (local log)
            </h2>
          </div>
          <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {syncedHistory.slice(0, 10).map((p) => (
              <li key={p.local_id} className="px-4 py-2 text-sm text-slate-600">
                {p.consumer_code} — {p.reading_date} — {p.consumption} units
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
