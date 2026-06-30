import { useState, useEffect, useCallback } from 'react'
import {
  Database, CheckCircle2, Clock, XCircle, Wifi,
  WifiOff, RefreshCw, Calendar, FileText, DollarSign,
  MessageSquare, RotateCw, AlertCircle, CloudDownload,
} from 'lucide-react'
import { StatCard } from '@/components/shared'
import { fetchSyncStatus, syncReadings, type SyncStatusData } from '../services/meterReaderService'
import { useT } from '@/i18n'
import offlineSyncService from '@/lib/offline/index'
import {
  countPendingReadingsOffline,
  countConsumersOffline,
  getSyncStatusOffline,
  getPendingReadingsOffline,
} from '@/lib/offline/idb'

export default function MeterReaderSyncPage() {
  const t = useT() as any
  const [status, setStatus] = useState<SyncStatusData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [syncing, setSyncing] = useState(false)
  const [localPending, setLocalPending] = useState(0)
  const [localConsumers, setLocalConsumers] = useState(0)
  const [localLastSync, setLocalLastSync] = useState<string | null>(null)

  useEffect(() => {
    const onLine = () => setIsOnline(true)
    const offLine = () => setIsOnline(false)
    window.addEventListener('online', onLine)
    window.addEventListener('offline', offLine)
    return () => {
      window.removeEventListener('online', onLine)
      window.removeEventListener('offline', offLine)
    }
  }, [])

  const loadLocalStatus = useCallback(async () => {
    setLocalPending(await countPendingReadingsOffline())
    setLocalConsumers(await countConsumersOffline())
    const syncStatus = await getSyncStatusOffline()
    setLocalLastSync(syncStatus?.last_upload_at ?? syncStatus?.last_download_at ?? null)
  }, [])

  useEffect(() => {
    fetchSyncStatus()
      .then(setStatus)
      .catch(() => {})
      .finally(() => setLoading(false))
    loadLocalStatus()
  }, [loadLocalStatus])

  const handleSync = async () => {
    setSyncing(true)
    try {
      await syncReadings()
      const fresh = await fetchSyncStatus()
      setStatus(fresh)
    } catch {}
    setSyncing(false)
  }

  const handleOfflineSync = async () => {
    setSyncing(true)
    try {
      await offlineSyncService.syncPendingReadings()
      await loadLocalStatus()
    } catch {}
    setSyncing(false)
  }

  const handleDownload = async () => {
    setSyncing(true)
    try {
      await offlineSyncService.downloadConsumers()
      await loadLocalStatus()
    } catch {}
    setSyncing(false)
  }

  const handleRetryFailed = () => {
    if (status && status.failed > 0) {
      handleSync()
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  const stats = status ?? {
    total: 0, synced: 0, pending: 0, failed: 0,
    pending_items: { readings: 0, payments: 0, complaints: 0 },
    last_sync: 'Never', recent_syncs: [],
  }

  const syncProgress = stats.total > 0 ? Math.round((stats.synced / stats.total) * 100) : 100

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('syncData')}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{t('syncDesc')}</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('totalRecords') || 'Total Records'} value={stats.total} icon={Database} variant="blue" status={t('allRecords') || 'All Records'} />
        <StatCard label={t('synced')} value={stats.synced} icon={CheckCircle2} variant="blue" status={t('recordsSynced') || 'Records Synced'} />
        <StatCard label={t('pending')} value={stats.pending} icon={Clock} variant="amber" status={t('recordsPending') || 'Records Pending'} />
        <StatCard label={t('failed')} value={stats.failed} icon={XCircle} variant="rose" status={t('failedRecords') || 'Failed Records'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Connection Status & Sync Actions */}
        <div className="space-y-5">
          {/* Connection Status */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('connectionStatus') || 'Connection Status'}</h2>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  isOnline ? 'bg-blue-100' : 'bg-red-100'
                }`}>
                  {isOnline ? (
                    <Wifi className="h-6 w-6 text-blue-600" />
                  ) : (
                    <WifiOff className="h-6 w-6 text-red-600" />
                  )}
                </div>
                <div>
                  <p className={`text-lg font-bold ${isOnline ? 'text-blue-600' : 'text-red-600'}`}>
                    {isOnline ? t('online') : t('offline')}
                  </p>
                  <p className="text-sm text-slate-500">
                    {isOnline ? t('allSystemsOperational') || 'Internet Connection Available' : t('noInternet') || 'No Internet Connection'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Last Sync */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('lastSync') || 'Last Sync'}</h2>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">{stats.last_sync}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <CheckCircle2 className="h-4 w-4 text-blue-500" />
                    <span className="text-sm text-blue-600 font-semibold">
                      {stats.pending === 0 ? t('allRecordsSynced') || 'All Records Synced' : `${stats.synced} ${t('recordsSynced') || 'Records Synced'}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Offline Local Status */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('offlineStorage') || 'Offline Storage'}</h2>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">{t('consumers') || 'Consumers'}</span>
                <span className="text-sm font-bold text-slate-900">{localConsumers}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">{t('pendingUploads') || 'Pending Uploads'}</span>
                <span className="text-sm font-bold text-amber-600">{localPending}</span>
              </div>
              {localLastSync && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{t('lastLocalSync') || 'Last Local Sync'}</span>
                  <span className="text-xs text-slate-500">{new Date(localLastSync).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pending Uploads & Sync Progress */}
        <div className="space-y-5">
          {/* Pending Uploads */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('pendingUploads') || 'Pending Uploads'}</h2>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-700">{t('meterReadingType') || 'Readings'}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{stats.pending_items.readings}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-700">{t('payments') || 'Payments'}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{stats.pending_items.payments}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-semibold text-slate-700">{t('complaints') || 'Complaints'}</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{stats.pending_items.complaints}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">{t('totalPending') || 'Total Pending'}</span>
                <span className="text-lg font-bold text-amber-600">{stats.pending}</span>
              </div>
            </div>
          </div>

          {/* Sync Progress */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
              <RotateCw className={`h-4 w-4 text-blue-600 ${syncing ? 'animate-spin' : ''}`} />
              <h2 className="text-sm font-bold text-slate-800">{t('syncProgress')}</h2>
            </div>
            <div className="p-5">
              <div className="text-center mb-4">
                <p className="text-3xl font-extrabold text-blue-600">{syncProgress}%</p>
                <p className="text-sm text-slate-500">{stats.synced} / {stats.total} {t('recordsSynced') || 'Records Synced'}</p>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 mb-4">
                <div
                  className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
              <p className="text-xs text-center text-slate-500">
                {syncing ? (t('syncInProgress') || 'Syncing in progress...') : stats.pending === 0 ? (t('allUpToDate') || 'All up to date!') : `${stats.pending} ${t('recordsPendingSync') || 'records pending sync'}`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={handleDownload}
          disabled={syncing || !isOnline}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 transition disabled:opacity-50"
        >
          {syncing ? (
            <RotateCw className="h-4 w-4 animate-spin" />
          ) : (
            <CloudDownload className="h-4 w-4" />
          )}
          {t('syncData') || 'Sync Data'}
        </button>
        <button
          onClick={handleOfflineSync}
          disabled={syncing || !isOnline || localPending === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
        >
          {syncing ? (
            <>
              <RotateCw className="h-4 w-4 animate-spin" />
              {t('syncing') || 'Syncing...'}
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              {t('uploadReadings') || 'Upload Readings'}
            </>
          )}
        </button>
        <button
          onClick={handleSync}
          disabled={syncing || !isOnline}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {syncing ? (
            <RotateCw className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {t('syncServer') || 'Sync Server'}
        </button>
        <button
          onClick={handleRetryFailed}
          disabled={stats.failed === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white py-3.5 text-sm font-bold text-red-700 hover:bg-red-50 transition disabled:opacity-50"
        >
          <RotateCw className="h-4 w-4" />
          {t('retryFailed')}
        </button>
      </div>

      {/* Recent Sync History */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">{t('recentSyncHistory')}</h2>
        </div>
        <div className="p-5 space-y-3">
          {stats.recent_syncs.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">{t('noSyncHistory')}</p>
          )}
          {stats.recent_syncs.map((record) => (
            <div key={record.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">{record.type}</p>
                <p className="text-xs text-slate-500">{record.consumer} &bull; {record.detail}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-700">{record.time}</p>
                <CheckCircle2 className="h-4 w-4 text-blue-500 ml-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connection Warning */}
      {!isOnline && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 shrink-0" />
            <p className="text-sm text-blue-800">
              {t('internetRequired')}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
