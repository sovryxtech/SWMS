import { useState } from 'react'
import {
  Database, CheckCircle2, Clock, XCircle, Wifi,
  WifiOff, RefreshCw, Calendar, FileText, DollarSign,
  MessageSquare, RotateCw, AlertCircle,
} from 'lucide-react'

interface SyncRecord {
  id: string
  type: 'Reading Synced' | 'Payment Synced' | 'Complaint Synced'
  consumer: string
  detail: string
  time: string
  synced: boolean
}

const MOCK_SYNC_HISTORY: SyncRecord[] = [
  { id: '1', type: 'Reading Synced', consumer: 'Ram Sharma', detail: 'MTR-00852', time: '10:25 AM', synced: true },
  { id: '2', type: 'Payment Synced', consumer: 'Sita Sharma', detail: 'Rs. 850', time: '10:45 AM', synced: true },
  { id: '3', type: 'Complaint Synced', consumer: 'Bishnu Karki', detail: 'Water Leakage', time: '11:05 AM', synced: true },
  { id: '4', type: 'Reading Synced', consumer: 'Maya Tamang', detail: 'MTR-00912', time: '11:30 AM', synced: true },
  { id: '5', type: 'Payment Synced', consumer: 'Nabin Pradhan', detail: 'Rs. 1,500', time: '12:15 PM', synced: true },
]

export default function MeterReaderSyncPage() {
  const [isOnline, setIsOnline] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [syncProgress, setSyncProgress] = useState(96)
  const [lastSync] = useState('15-May-2026 12:30 PM')

  const stats = {
    total: 125,
    synced: 120,
    pending: 5,
    failed: 0,
  }

  const pendingItems = {
    readings: 2,
    payments: 1,
    complaints: 2,
  }

  const handleSync = () => {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setSyncProgress(100)
    }, 3000)
  }

  const handleRetryFailed = () => {
    alert('Retrying failed syncs...')
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Sync Data</h1>
        <p className="mt-0.5 text-sm text-slate-500">Synchronize offline records with server</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Records', value: String(stats.total), sub: 'All Records', color: 'text-blue-600', bg: 'bg-blue-50', icon: '💾' },
          { label: 'Synced', value: String(stats.synced), sub: 'Records Synced', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '✅' },
          { label: 'Pending', value: String(stats.pending), sub: 'Records Pending', color: 'text-amber-600', bg: 'bg-amber-50', icon: '⏳' },
          { label: 'Failed', value: String(stats.failed), sub: 'Failed Records', color: 'text-red-600', bg: 'bg-red-50', icon: '❌' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Connection Status & Sync Actions */}
        <div className="space-y-5">
          {/* Connection Status */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">Connection Status</h2>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  isOnline ? 'bg-emerald-100' : 'bg-red-100'
                }`}>
                  {isOnline ? (
                    <Wifi className="h-6 w-6 text-emerald-600" />
                  ) : (
                    <WifiOff className="h-6 w-6 text-red-600" />
                  )}
                </div>
                <div>
                  <p className={`text-lg font-bold ${isOnline ? 'text-emerald-600' : 'text-red-600'}`}>
                    {isOnline ? 'Online' : 'Offline'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {isOnline ? 'Internet Connection Available' : 'No Internet Connection'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Last Sync */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">Last Sync</h2>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">{lastSync}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-sm text-emerald-600 font-semibold">Successfully Synced</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Uploads & Sync Progress */}
        <div className="space-y-5">
          {/* Pending Uploads */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">Pending Uploads</h2>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-semibold text-slate-700">Readings</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{pendingItems.readings}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-700">Payments</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{pendingItems.payments}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-semibold text-slate-700">Complaints</span>
                </div>
                <span className="text-sm font-bold text-slate-900">{pendingItems.complaints}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Total Pending</span>
                <span className="text-lg font-bold text-amber-600">{stats.pending}</span>
              </div>
            </div>
          </div>

          {/* Sync Progress */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
              <RotateCw className={`h-4 w-4 text-blue-600 ${syncing ? 'animate-spin' : ''}`} />
              <h2 className="text-sm font-bold text-slate-800">Sync Progress</h2>
            </div>
            <div className="p-5">
              <div className="text-center mb-4">
                <p className="text-3xl font-extrabold text-emerald-600">{syncProgress}%</p>
                <p className="text-sm text-slate-500">{stats.synced} / {stats.total} Records Synced</p>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 mb-4">
                <div
                  className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
              <p className="text-xs text-center text-slate-500">
                {syncing ? 'Syncing in progress...' : 'Almost done! Keep it on.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleSync}
          disabled={syncing || !isOnline}
          className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
        >
          {syncing ? (
            <>
              <RotateCw className="h-4 w-4 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              Sync Now
            </>
          )}
        </button>
        <button
          onClick={handleRetryFailed}
          disabled={stats.failed === 0}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-red-300 bg-white py-3.5 text-sm font-bold text-red-700 hover:bg-red-50 transition disabled:opacity-50"
        >
          <RotateCw className="h-4 w-4" />
          Retry Failed
        </button>
        <button
          onClick={() => window.location.reload()}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Recent Sync History */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">Recent Sync History</h2>
        </div>
        <div className="p-5 space-y-3">
          {MOCK_SYNC_HISTORY.map((record) => (
            <div key={record.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">{record.type}</p>
                <p className="text-xs text-slate-500">{record.consumer} • {record.detail}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-700">{record.time}</p>
                <CheckCircle2 className="h-4 w-4 text-emerald-500 ml-auto" />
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
              <strong>Internet connection required:</strong> Please make sure you have stable internet connection for successful sync.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}