import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, CheckCircle2, Clock, Wifi, WifiOff,
  Gauge, CreditCard, AlertTriangle, History,
  ChevronRight, Users, RefreshCw,
  FileText, DollarSign, Bell, Info,
  Loader2, CloudUpload,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer,
} from 'recharts'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useAppSelector } from '@/hooks'
import { useT } from '@/i18n'
import {
  StatCard,
  SkeletonStatCard,
  SkeletonCard,
  SkeletonDonut,
  Skeleton,
} from '@/components/shared'
import { useQuery } from '@/hooks'
import {
  fetchDashboard,
  type DashboardData,
} from '../services/meterReaderService'
// import OfflineSyncButton from '@/portals/meter-reader/components/OfflineSyncButton' // DISABLED: Offline functionality removed

const ICON_MAP: Record<string, React.ReactNode> = {
  CheckCircle2: <CheckCircle2 className="h-4 w-4 text-blue-600" />,
  DollarSign: <DollarSign className="h-4 w-4 text-blue-600" />,
  AlertTriangle: <AlertTriangle className="h-4 w-4 text-red-600" />,
  CloudUpload: <CloudUpload className="h-4 w-4 text-violet-600" />,
}

const BG_MAP: Record<string, string> = {
  CheckCircle2: 'bg-blue-100',
  DollarSign: 'bg-blue-100',
  AlertTriangle: 'bg-red-100',
  CloudUpload: 'bg-violet-100',
}

export default function MeterReaderHomePage() {
  const t = useT() as any
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const user = useAppSelector((s) => s.auth.user)

  const QUICK_ACTIONS = [
    { to: '/meter-reader/search', icon: Search, label: 'searchConsumer', desc: 'findByIdMeterNamePhone', color: 'bg-blue-600' },
    { to: '/meter-reader/take-reading', icon: Gauge, label: 'takeReading', desc: 'selectConsumerEnterReading', color: 'bg-teal-600' },
    { to: '/meter-reader/history', icon: History, label: 'readingHistory', desc: 'viewPastReadings', color: 'bg-indigo-600' },
    { to: '/meter-reader/sync', icon: Wifi, label: 'syncData', desc: 'allDataSynced', color: 'bg-slate-600' },
    { to: '/meter-reader/payments', icon: CreditCard, label: 'payments', desc: 'viewCollectionsPayments', color: 'bg-amber-600' },
    { to: '/meter-reader/complaints', icon: AlertTriangle, label: 'complaints', desc: 'viewRegisterComplaints', color: 'bg-red-600' },
  ]

  const { data, loading, refreshing } = useQuery<DashboardData>(
    'meter-reader-dashboard',
    fetchDashboard,
    { ttl: 60_000 },
  )

  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const userName = user?.name ?? t('meterReader')
  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return t('goodMorning')
    if (h < 17) return t('goodAfternoon')
    return t('goodEvening')
  })()

  const stats = data?.stats ?? { total_assigned: 0, completed: 0, pending: 0 }
  const summary = data?.summary ?? { bills_generated: 0, payments_collected: 0, pending_collection: 0, complaints_registered: 0, complaints_resolved: 0 }
  const activities = data?.recent_activities ?? []
  const notices = data?.notices ?? []

  const completionPercent = stats.total_assigned > 0
    ? Math.round((stats.completed / stats.total_assigned) * 100)
    : 0

  const handleActionClick = (label: string, to: string) => {
    setActionLoading(label)
    navigate(to)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <Skeleton className="mb-4 h-4 w-36" />
            <div className="flex items-center gap-4">
              <SkeletonDonut />
              <div className="flex-1 space-y-2">
                {[1,2,3].map(i=><div key={i} className="flex justify-between"><Skeleton className="h-3 w-24"/><Skeleton className="h-3 w-10"/></div>)}
              </div>
            </div>
          </div>
          <SkeletonCard rows={6} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {refreshing && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 className="h-3 w-3 animate-spin" />
          {t('refreshing')}...
        </div>
      )}

      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {t('helloWithName', { name: userName })}
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">{t('fieldDashboardOverview')}</p>
      </div>

      {/* Stat Cards using shared StatCard component */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/meter-reader/search" className="block">
          <StatCard
            icon={Users}
            label={t('totalConsumers')}
            value={stats.total_assigned}
            status={t('consumersAssignedToYou')}
            variant="blue"
          />
        </Link>
        <Link to="/meter-reader/history" className="block">
          <StatCard
            icon={CheckCircle2}
            label={t('completed')}
            value={stats.completed}
            status={t('readingsCompleted')}
            variant="emerald"
          />
        </Link>
        <Link to="/meter-reader/take-reading" className="block">
          <StatCard
            icon={Clock}
            label={t('pending')}
            value={stats.pending}
            status={t('readingsPending')}
            variant="amber"
          />
        </Link>
        <Link to="/meter-reader/sync" className="block">
          <StatCard
            icon={online ? Wifi : WifiOff}
            label={t('syncStatus')}
            value={online ? t('online') : t('offline')}
            status={online ? t('allSystemsOperational') : t('noInternet')}
            variant={online ? 'violet' : 'rose'}
          />
        </Link>
      </div>

      {/* Offline Sync Section - DISABLED: Offline functionality removed */}
      {/* <OfflineSyncButton /> */}

      {/* Progress bar — measurable */}
      {stats.total_assigned > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">{t('dailyReadingProgress')}</span>
            <span className="text-xs font-bold text-slate-700">{completionPercent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-slate-400">
            {t('readingsOf', { completed: stats.completed, total: stats.total_assigned })}
          </p>
        </div>
      )}

      {/* ── Row 1: Today's Summary (left) + Quick Actions (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — Today's Summary with donut chart */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">{t('todaysSummary')}</h2>
            </div>
          </div>
          <div className="flex items-center justify-between px-5 py-5">
            {/* Stats on left — text style */}
            <div className="min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  {t('resolved')}
                </span>
                <span className="font-semibold text-emerald-600">{summary.complaints_resolved}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
                  {t('pending')}
                </span>
                <span className="font-semibold text-amber-600">{Math.max(0, summary.complaints_registered - summary.complaints_resolved)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="inline-block h-2 w-2 rounded-full bg-slate-300" />
                  {t('total')}
                </span>
                <span className="font-semibold text-slate-800">{summary.complaints_registered}</span>
              </div>
              <hr className="border-slate-100" />
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="text-slate-500">{t('billsGenerated')}</span>
                <span className="font-semibold text-slate-800">{summary.bills_generated}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="text-slate-500">{t('paymentsCollected')}</span>
                <span className="font-semibold text-emerald-600">{t('rupees', { amount: (summary.payments_collected ?? 0).toLocaleString() })}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="text-slate-500">{t('pendingCollection')}</span>
                <span className="font-semibold text-amber-600">{t('rupees', { amount: (summary.pending_collection ?? 0).toLocaleString() })}</span>
              </div>
            </div>
            {/* Large donut on right */}
            <div className="relative shrink-0" style={{ width: 200, height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={(() => {
                      const registered = summary.complaints_registered
                      const resolved = summary.complaints_resolved
                      const pending = Math.max(0, registered - resolved)
                      return registered > 0
                        ? [
                            { name: 'Resolved', value: resolved, color: '#10b981' },
                            { name: 'Pending', value: pending, color: '#f59e0b' },
                          ]
                        : [{ name: 'Empty', value: 1, color: '#e2e8f0' }]
                    })()}
                    cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                    startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0}
                  >
                    {(() => {
                      const registered = summary.complaints_registered
                      const resolved = summary.complaints_resolved
                      const pending = Math.max(0, registered - resolved)
                      return registered > 0
                        ? [<Cell key="resolved" fill="#10b981" />, <Cell key="pending" fill="#f59e0b" />]
                        : [<Cell key="empty" fill="#e2e8f0" />]
                    })()}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <span className="absolute inset-0 flex items-center justify-center text-center text-4xl font-bold leading-none text-slate-800">
                {summary.complaints_registered > 0
                  ? `${Math.round((summary.complaints_resolved / summary.complaints_registered) * 100)}%`
                  : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Right — Quick Actions */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">{t('quickActions')}</h2>
          </div>
          <div className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2">
            {QUICK_ACTIONS.map((a) => (
              <button
                key={a.label}
                onClick={() => handleActionClick(a.label, a.to)}
                disabled={actionLoading === a.label}
                className="flex items-center gap-3 sm:gap-4 bg-white px-4 sm:px-5 py-4 text-left transition hover:bg-slate-50 disabled:opacity-60"
              >
                <div className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full ${a.color} shadow-sm`}>
                  {actionLoading === a.label ? (
                    <Loader2 className="h-5 w-5 animate-spin text-white" />
                  ) : (
                    <a.icon className="h-5 w-5 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-800">{t(a.label)}</p>
                  <p className="text-[10px] sm:text-xs text-slate-400">{t(a.desc)}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom row: Recent Activities (left) + Notices (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — Recent Activities */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-purple-600" />
              <h2 className="text-sm font-bold text-slate-900">{t('recentActivities')}</h2>
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {activities.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-400">{t('noRecentActivities')}</div>
            ) : (
              activities.slice(0, 5).map((a, i) => {
                const iconNode = ICON_MAP[a.icon] ?? <RefreshCw className="h-4 w-4 text-slate-500" />
                const bg = BG_MAP[a.icon] ?? 'bg-slate-100'
                return (
                  <div key={i} className="flex items-center gap-3 px-5 py-3">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${bg}`}>
                      {iconNode}
                    </div>
                    <p className="flex-1 min-w-0 text-xs text-slate-700 leading-relaxed">{a.text}</p>
                    <span className="text-[10px] text-slate-400 shrink-0">{a.time}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right — Notices */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">{t('notices')}</h2>
            </div>
          </div>
          <div className="divide-y divide-slate-50">
            {notices.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-400">{t('noNotices')}</div>
            ) : (
              notices.slice(0, 5).map((n, idx) => {
                const noteIcon = n.type === 'alert' || n.type === 'warning'
                  ? <AlertTriangle className="h-4 w-4 text-red-500" />
                  : n.type === 'bill_generated' || n.type === 'payment_confirmed'
                    ? <Bell className="h-4 w-4 text-blue-500" />
                    : <Info className="h-4 w-4 text-slate-500" />
                const noteBg = n.type === 'alert' || n.type === 'warning'
                  ? 'bg-red-100'
                  : n.type === 'bill_generated' || n.type === 'payment_confirmed'
                    ? 'bg-blue-100'
                    : 'bg-slate-100'
                return (
                  <div key={n.id ?? idx} className="flex items-start gap-3 px-5 py-3.5">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${noteBg} mt-0.5`}>
                      {noteIcon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900">{n.title}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
