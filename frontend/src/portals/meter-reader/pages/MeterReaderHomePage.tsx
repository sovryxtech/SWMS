import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, CheckCircle2, Clock, Wifi, WifiOff,
  User, Gauge, CreditCard, AlertTriangle, History,
  ChevronRight, Users, ArrowRight, RefreshCw,
  FileText, DollarSign, MessageSquare, CloudUpload,
  Loader2,
} from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useAppSelector } from '@/hooks'
import { StatCard } from '@/components/shared'
import {
  fetchDashboard,
  type DashboardData,
} from '../services/meterReaderService'

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-violet-500',
  'bg-amber-500', 'bg-rose-500', 'bg-teal-500',
]

function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')
}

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
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const user = useAppSelector((s) => s.auth.user)

  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  const userName = user?.name ?? 'Meter Reader'
  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    )
  }

  const stats = data?.stats ?? { total_assigned: 0, completed: 0, pending: 0 }
  const summary = data?.summary ?? { bills_generated: 0, payments_collected: 0, pending_collection: 0, complaints_registered: 0, complaints_resolved: 0 }
  const consumers = data?.consumers ?? []
  const activities = data?.recent_activities ?? []

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Hello, {userName} 👋
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">Here's your field dashboard overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/meter-reader/search" className="block">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Assigned</p>
                <p className="text-3xl font-extrabold text-slate-900 leading-tight">{stats.total_assigned}</p>
                <p className="text-[10px] text-slate-400">Consumers assigned today</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
              View Details <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </Link>

        <Link to="/meter-reader/history" className="block">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Completed</p>
                <p className="text-3xl font-extrabold text-slate-900 leading-tight">{stats.completed}</p>
                <p className="text-[10px] text-slate-400">Readings completed</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
              View Details <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </Link>

        <Link to="/meter-reader/take-reading" className="block">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Pending</p>
                <p className="text-3xl font-extrabold text-amber-500 leading-tight">{stats.pending}</p>
                <p className="text-[10px] text-slate-400">Readings pending</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700">
              View Details <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </Link>

        <Link to="/meter-reader/sync" className="block">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-start gap-3 mb-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-full ${online ? 'bg-blue-100' : 'bg-red-100'}`}>
                {online ? <Wifi className="h-5 w-5 text-blue-600" /> : <WifiOff className="h-5 w-5 text-red-600" />}
              </div>
              <div>
                <p className="text-xs text-slate-500">Sync Status</p>
                <p className={`text-3xl font-extrabold leading-tight ${online ? 'text-blue-600' : 'text-red-600'}`}>
                  {online ? 'Online' : 'Offline'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {online ? 'All systems operational' : 'No internet connection'}
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
              View Sync Center <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {[
            { to: '/meter-reader/search', icon: Search, label: 'Search Consumer', desc: 'Find by ID, meter, name or phone', color: 'bg-blue-600' },
            { to: '/meter-reader/take-reading', icon: Gauge, label: 'Take Reading', desc: 'Select consumer & enter reading', color: 'bg-teal-600' },
            { to: '/meter-reader/history', icon: History, label: 'Reading History', desc: 'View past readings & consumption', color: 'bg-indigo-600' },
            { to: '/meter-reader/sync', icon: Wifi, label: 'Sync Data', desc: 'All data synced', color: 'bg-slate-600' },
            { to: '/meter-reader/payments', icon: CreditCard, label: 'Payments', desc: 'View collections & payments', color: 'bg-amber-600' },
            { to: '/meter-reader/complaints', icon: AlertTriangle, label: 'Complaints', desc: 'View & register complaints', color: 'bg-red-600' },
          ].map((a) => (
            <Link
              key={a.label}
              to={a.to}
              className="flex items-center gap-3 sm:gap-4 bg-white px-4 sm:px-5 py-4 transition hover:bg-slate-50"
            >
              <div className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full ${a.color} shadow-sm`}>
                <a.icon className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-800">{a.label}</p>
                <p className="text-[10px] sm:text-xs text-slate-400">{a.desc}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom two-column */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,360px] gap-6">
        {/* Today's Assigned Consumers */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Today's Assigned Consumers</h2>
            </div>
            <Link to="/meter-reader/search" className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {consumers.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-400">No consumers assigned</div>
            ) : (
              consumers.map((c, idx) => {
                const abbr = initials(c.name)
                const bg = AVATAR_COLORS[idx % AVATAR_COLORS.length]
                return (
                  <div key={c.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/60 transition">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${bg} text-xs font-bold text-white`}>
                      {abbr}
                    </div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer hidden sm:block"
                      onClick={() => navigate(`/meter-reader/consumer/${encodeURIComponent(c.consumer_code)}`)}
                    >
                      <p className="text-sm font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {c.consumer_code} &nbsp;·&nbsp; {c.meter_number ?? 'No meter'}
                      </p>
                      <p className="text-xs text-slate-400">{c.address}</p>
                    </div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer sm:hidden"
                      onClick={() => navigate(`/meter-reader/consumer/${encodeURIComponent(c.consumer_code)}`)}
                    >
                      <p className="text-sm font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{c.consumer_code}</p>
                      <p className="text-xs text-slate-400">{c.address}</p>
                    </div>
                    {c.reading_taken ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-green-100 px-3 py-1.5 text-[11px] font-bold text-green-700 shrink-0">
                        <CheckCircle2 className="h-3 w-3" /> Done
                      </span>
                    ) : (
                      <Link
                        to={`/meter-reader/reading/${encodeURIComponent(c.consumer_code)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 sm:px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition active:scale-[0.97] shrink-0"
                      >
                        <Gauge className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Take Reading</span>
                        <span className="sm:hidden">Take</span>
                      </Link>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-300 hidden sm:block" />
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Today's Summary */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Today's Summary</h2>
              </div>
            </div>
            <div className="p-5 space-y-3">
              {[
                { icon: <FileText className="h-4 w-4 text-slate-500" />, label: 'Bills Generated', value: String(summary.bills_generated), valueColor: 'text-slate-900' },
                { icon: <DollarSign className="h-4 w-4 text-blue-500" />, label: 'Payments Collected', value: `Rs. ${summary.payments_collected.toLocaleString()}`, valueColor: 'text-blue-600 font-bold' },
                { icon: <Clock className="h-4 w-4 text-amber-500" />, label: 'Pending Collection', value: `Rs. ${summary.pending_collection.toLocaleString()}`, valueColor: 'text-amber-600 font-bold' },
                { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, label: 'Complaints Registered', value: String(summary.complaints_registered), valueColor: 'text-slate-900' },
                { icon: <CheckCircle2 className="h-4 w-4 text-blue-500" />, label: 'Complaints Resolved', value: String(summary.complaints_resolved), valueColor: 'text-slate-900' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">{row.icon}<span className="text-sm text-slate-600">{row.label}</span></div>
                  <span className={`text-sm font-bold ${row.valueColor}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-purple-600" />
                <h2 className="text-sm font-bold text-slate-900">Recent Activities</h2>
              </div>
            </div>
            <div className="divide-y divide-slate-50">
              {activities.length === 0 ? (
                <div className="px-5 py-8 text-center text-sm text-slate-400">No recent activities</div>
              ) : (
                activities.map((a, i) => {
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
        </div>
      </div>
    </div>
  )
}
