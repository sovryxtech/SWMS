import { useState, useEffect, useCallback } from 'react'
import {
  CloudDownload, CloudUpload, CheckCircle2, AlertTriangle,
  Loader2, Wifi, WifiOff, RefreshCw,
} from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import offlineSyncService from '@/lib/offline/index'
import { getSyncStatusOffline, countPendingReadingsOffline } from '@/lib/offline/idb'

interface SyncState {
  status: 'idle' | 'downloading' | 'syncing' | 'complete' | 'error'
  message: string
  detail?: string
}

export default function OfflineSyncButton() {
  const online = useOnlineStatus()
  const [syncState, setSyncState] = useState<SyncState>({ status: 'idle', message: '' })
  const [pendingCount, setPendingCount] = useState(0)
  const [lastSync, setLastSync] = useState<string | null>(null)

  const refreshStatus = useCallback(async () => {
    const count = await countPendingReadingsOffline()
    setPendingCount(count)
    const status = await getSyncStatusOffline()
    setLastSync(status?.last_upload_at ?? status?.last_download_at ?? null)
  }, [])

  useEffect(() => {
    refreshStatus()
    const unsub = offlineSyncService.on((event, data) => {
      switch (event) {
        case 'download-started':
          setSyncState({ status: 'downloading', message: 'Downloading consumer data...' })
          break
        case 'download-complete':
          setSyncState({ status: 'complete', message: `Downloaded ${data.count} consumers`, detail: 'Data ready for offline use' })
          setTimeout(() => setSyncState((s) => s.status === 'complete' ? { ...s, status: 'idle', message: '' } : s), 3000)
          refreshStatus()
          break
        case 'sync-started':
          setSyncState({ status: 'syncing', message: 'Uploading readings...' })
          break
        case 'sync-complete':
          setSyncState({
            status: 'complete',
            message: `Synced ${data.synced} readings`,
            detail: data.failed > 0 ? `${data.failed} failed` : undefined,
          })
          setTimeout(() => setSyncState((s) => s.status === 'complete' ? { ...s, status: 'idle', message: '' } : s), 3000)
          refreshStatus()
          break
        case 'sync-error':
          setSyncState({ status: 'error', message: 'Sync failed', detail: 'Check connection and try again' })
          setTimeout(() => setSyncState((s) => s.status === 'error' ? { ...s, status: 'idle', message: '' } : s), 5000)
          break
      }
    })
    return () => { unsub() }
  }, [refreshStatus])

  const handleDownload = async () => {
    if (!online || syncState.status === 'downloading' || syncState.status === 'syncing') return
    try {
      await offlineSyncService.downloadConsumers()
    } catch {
      setSyncState({ status: 'error', message: 'Download failed', detail: 'Check your connection' })
    }
  }

  const handleSync = async () => {
    if (!online || syncState.status === 'downloading' || syncState.status === 'syncing') return
    try {
      await offlineSyncService.syncPendingReadings()
    } catch {
      setSyncState({ status: 'error', message: 'Sync failed', detail: 'Check your connection' })
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          {online ? (
            <Wifi className="h-4 w-4 text-emerald-500" />
          ) : (
            <WifiOff className="h-4 w-4 text-red-500" />
          )}
          Offline Sync
        </h2>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
          online ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
        }`}>
          {online ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="p-4 space-y-3">
        {syncState.status === 'downloading' && (
          <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-sm text-blue-700">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span className="font-medium">Downloading consumer data...</span>
          </div>
        )}

        {syncState.status === 'syncing' && (
          <div className="flex items-center gap-3 rounded-lg bg-violet-50 px-3 py-2.5 text-sm text-violet-700">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span className="font-medium">Syncing pending readings...</span>
          </div>
        )}

        {syncState.status === 'complete' && (
          <div className="flex items-center gap-3 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">{syncState.message}</p>
              {syncState.detail && <p className="text-xs text-emerald-600">{syncState.detail}</p>}
            </div>
          </div>
        )}

        {syncState.status === 'error' && (
          <div className="flex items-center gap-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">{syncState.message}</p>
              {syncState.detail && <p className="text-xs text-red-600">{syncState.detail}</p>}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            {pendingCount > 0
              ? `${pendingCount} pending upload${pendingCount !== 1 ? 's' : ''}`
              : 'All up to date'}
          </span>
          {lastSync && (
            <span>Last sync: {new Date(lastSync).toLocaleTimeString()}</span>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            disabled={!online || syncState.status === 'downloading' || syncState.status === 'syncing'}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
          >
            {syncState.status === 'downloading' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CloudDownload className="h-3.5 w-3.5" />
            )}
            Sync Data
          </button>
          <button
            onClick={handleSync}
            disabled={!online || pendingCount === 0 || syncState.status === 'downloading' || syncState.status === 'syncing'}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
          >
            {syncState.status === 'syncing' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CloudUpload className="h-3.5 w-3.5" />
            )}
            Upload
          </button>
        </div>
      </div>
    </div>
  )
}
