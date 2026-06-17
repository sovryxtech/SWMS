import { Link, useNavigate } from 'react-router-dom'
import {
  Search, CheckCircle2, Clock, Wifi, WifiOff,
  User, Gauge, CreditCard, AlertTriangle, History,
  ChevronRight, Users, ArrowRight, RefreshCw,
  FileText, DollarSign, MessageSquare, CloudUpload,
} from 'lucide-react'
import {
  getTodayStats, getUnsyncedCount, getMeterReaderConsumers,
  getMeterByConsumerId, getMockPayments,
} from '@/mocks/meterReaderStore'
import { getMockBills, getMockComplaints } from '@/mocks/mockData'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useAppSelector } from '@/hooks'
import { StatCard } from '@/components/shared'

/* ─── avatar initials ─── */
function initials(name: string) {
  return name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('')
}

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-blue-500', 'bg-violet-500',
  'bg-amber-500', 'bg-rose-500', 'bg-teal-500',
]

export default function MeterReaderHomePage() {
  const navigate   = useNavigate()
  const online     = useOnlineStatus()
  const user       = useAppSelector((s) => s.auth.user)
  const stats      = getTodayStats()
  const pending    = getUnsyncedCount()
  const consumers  = getMeterReaderConsumers()
  const allBills   = getMockBills()
  const allPayments = getMockPayments()
  const allComplaints = getMockComplaints()

  const today = new Date().toISOString().slice(0, 10)

  /* ─── today's summary ─── */
  const billsGenerated      = allBills.filter((b: any) => b.created_at?.slice(0, 10) === today).length
  const paymentsCollected   = allPayments.filter((p: any) => p.payment_date === today).reduce((s: number, p: any) => s + p.amount, 0)
  const pendingCollection   = consumers.reduce((s, c) => {
    const due = allBills.filter((b: any) => b.consumer_id === c.id && b.status !== 'paid').reduce((sum: number, b: any) => sum + b.due_amount, 0)
    return s + due
  }, 0)
  const complaintsRegistered = allComplaints.filter((c: any) => c.created_at?.slice(0, 10) === today).length
  const complaintsResolved   = allComplaints.filter((c: any) => c.status === 'resolved').length

  /* ─── recent activities (mock) ─── */
  const recentActivities = [
    { icon: <CheckCircle2 className="h-4 w-4 text-blue-600" />, bg: 'bg-blue-100', text: 'Reading completed for Ram Bahadur Thapa',   time: '3:25 AM' },
    { icon: <DollarSign className="h-4 w-4 text-blue-600" />,      bg: 'bg-blue-100',    text: 'Payment collected from Sita Devi Sharma',  time: '2:58 AM' },
    { icon: <AlertTriangle className="h-4 w-4 text-red-600" />,    bg: 'bg-red-100',     text: 'Complaint registered by Manoj Bista',       time: '2:40 AM' },
    { icon: <CheckCircle2 className="h-4 w-4 text-blue-600" />, bg: 'bg-blue-100', text: 'Reading completed for Laxmi Ghimire',       time: '2:15 AM' },
    { icon: <CloudUpload className="h-4 w-4 text-violet-600" />,   bg: 'bg-violet-100',  text: 'Data synced successfully',                  time: '1:45 AM' },
  ]

  const userName = user?.name ?? 'Hari Meter Reader'
  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <div className="space-y-6">
      {/* ── Greeting ── */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Hello, {userName} 👋
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">Here's your field dashboard overview</p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Assigned */}
        <Link to="/meter-reader/search" className="block">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
            <div className="flex items-start gap-3 mb-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Total Assigned</p>
                <p className="text-3xl font-extrabold text-slate-900 leading-tight">{stats.totalAssigned}</p>
                <p className="text-[10px] text-slate-400">Consumers assigned today</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
              View Details <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </Link>

        {/* Completed */}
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

        {/* Pending */}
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

        {/* Sync Status */}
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

      {/* ── Quick Actions ── */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {[
            {
              to: '/meter-reader/search', icon: Search, label: 'Search Consumer',
              desc: 'Find by ID, meter, name or phone', color: 'bg-blue-600',
            },
            {
              to: '/meter-reader/take-reading', icon: Gauge, label: 'Take Reading',
              desc: 'Select consumer & enter reading', color: 'bg-teal-600',
            },
            {
              to: '/meter-reader/history', icon: History, label: 'Reading History',
              desc: 'View past readings & consumption', color: 'bg-indigo-600',
            },
            {
              to: '/meter-reader/sync', icon: Wifi, label: 'Sync Data',
              desc: pending > 0 ? `${pending} pending upload(s)` : 'All data synced', color: 'bg-slate-600',
              highlight: pending > 0,
            },
            {
              to: '/meter-reader/payments', icon: CreditCard, label: 'Payments',
              desc: 'View collections & payments', color: 'bg-amber-600',
            },
            {
              to: '/meter-reader/complaints', icon: AlertTriangle, label: 'Complaints',
              desc: 'View & register complaints', color: 'bg-red-600',
            },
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
                <p className={`text-[10px] sm:text-xs ${(a as any).highlight ? 'text-amber-600 font-semibold' : 'text-slate-400'}`}>
                  {a.desc}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
            </Link>
          ))}
        </div>
      </div>

      {/* ── Bottom two-column ── */}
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
            {consumers.map((c, idx) => {
              const meter = getMeterByConsumerId(c.id)
              const abbr  = initials(c.name)
              const bg    = AVATAR_COLORS[idx % AVATAR_COLORS.length]
              return (
                <div key={c.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/60 transition">
                  {/* Avatar */}
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${bg} text-xs font-bold text-white`}>
                    {abbr}
                  </div>
                  {/* Info */}
                  <div
                    className="flex-1 min-w-0 cursor-pointer hidden sm:block"
                    onClick={() => navigate(`/meter-reader/consumer/${encodeURIComponent(c.consumer_code)}`)}
                  >
                    <p className="text-sm font-bold text-slate-900">{c.name}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {c.consumer_code} &nbsp;·&nbsp; {meter?.meter_number ?? 'No meter'}
                    </p>
                    <p className="text-xs text-slate-400">{c.address}</p>
                  </div>
                  {/* Mobile info */}
                  <div
                    className="flex-1 min-w-0 cursor-pointer sm:hidden"
                    onClick={() => navigate(`/meter-reader/consumer/${encodeURIComponent(c.consumer_code)}`)}
                  >
                    <p className="text-sm font-bold text-slate-900">{c.name}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {c.consumer_code}
                    </p>
                    <p className="text-xs text-slate-400">{c.address}</p>
                  </div>
                  {/* Action */}
                  <Link
                    to={`/meter-reader/reading/${encodeURIComponent(c.consumer_code)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 sm:px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition active:scale-[0.97] shrink-0"
                  >
                    <Gauge className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Take Reading</span>
                    <span className="sm:hidden">Take</span>
                  </Link>
                  <ChevronRight className="h-4 w-4 text-slate-300 hidden sm:block" />
                </div>
              )
            })}
          </div>
        </div>

        {/* Right column: summary + activities */}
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
                { icon: <FileText className="h-4 w-4 text-slate-500" />,        label: 'Bills Generated',       value: String(billsGenerated),                       valueColor: 'text-slate-900' },
                { icon: <DollarSign className="h-4 w-4 text-blue-500" />,    label: 'Payments Collected',    value: `Rs. ${paymentsCollected.toLocaleString()}`,   valueColor: 'text-blue-600 font-bold' },
                { icon: <Clock className="h-4 w-4 text-amber-500" />,           label: 'Pending Collection',    value: `Rs. ${pendingCollection.toLocaleString()}`,    valueColor: 'text-amber-600 font-bold' },
                { icon: <AlertTriangle className="h-4 w-4 text-red-500" />,     label: 'Complaints Registered', value: String(complaintsRegistered),                  valueColor: 'text-slate-900' },
                { icon: <CheckCircle2 className="h-4 w-4 text-blue-500" />,  label: 'Complaints Resolved',   value: String(complaintsResolved),                    valueColor: 'text-slate-900' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {row.icon}
                    <span className="text-sm text-slate-600">{row.label}</span>
                  </div>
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
              <button className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View All <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="divide-y divide-slate-50">
              {recentActivities.map((a, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${a.bg}`}>
                    {a.icon}
                  </div>
                  <p className="flex-1 min-w-0 text-xs text-slate-700 leading-relaxed">{a.text}</p>
                  <span className="text-[10px] text-slate-400 shrink-0">{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
