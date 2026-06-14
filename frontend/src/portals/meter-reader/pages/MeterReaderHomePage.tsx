import { Link, useNavigate } from 'react-router-dom'
import {
  Search, Users, CheckCircle2, Clock, Wifi, WifiOff,
  ArrowRight, User, ChevronRight, Gauge,
} from 'lucide-react'
import { getTodayStats, getUnsyncedCount, getMeterReaderConsumers, getMeterByConsumerId } from '@/mocks/meterReaderStore'
import { StatusBadge } from '@/components/shared'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

export default function MeterReaderHomePage() {
  const stats = getTodayStats()
  const pending = getUnsyncedCount()
  const online = useOnlineStatus()
  const consumers = getMeterReaderConsumers()
  const navigate = useNavigate()

  const statCards = [
    { label: 'Total Assigned', value: stats.totalAssigned, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Pending', value: stats.pending, icon: Clock, color: 'bg-amber-100 text-amber-600' },
    { label: 'Sync Status', value: online ? 'Online' : 'Offline', icon: online ? Wifi : WifiOff, color: online ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600' },
  ]

  const quickActions = [
    { to: '/meter-reader/search', icon: Search, label: 'Search Consumer', desc: 'Find by ID, meter, name or phone', color: 'bg-emerald-600' },
    { to: '/meter-reader/take-reading', icon: Gauge, label: 'Take Reading', desc: 'Select consumer & enter reading', color: 'bg-teal-600' },
    { to: '/meter-reader/history', icon: Clock, label: 'Reading History', desc: 'View past readings & consumption', color: 'bg-indigo-600' },
    { to: '/meter-reader/sync', icon: Wifi, label: 'Sync Center', desc: `${pending} pending upload(s)`, color: 'bg-slate-600' },
  ]

  return (
    <div className="space-y-6">
      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statCards.map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${s.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          )
        })}
      </div>

      {/* ── Quick Actions ── */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3">
          {quickActions.map((a) => (
            <Link
              key={a.label}
              to={a.to}
              className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/50"
            >
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${a.color} shadow-sm`}>
                <a.icon className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800">{a.label}</p>
                <p className="text-xs text-slate-400">{a.desc}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
            </Link>
          ))}
        </div>
      </div>

      {/* ── Today's Assigned Consumers ── */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Users className="h-4 w-4 text-emerald-600" />
            Today's Assigned Consumers
          </h2>
          <Link
            to="/meter-reader/search"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View All &rarr;
          </Link>
        </div>
        <div className="divide-y divide-slate-50">
          {consumers.map((c) => {
            const meter = getMeterByConsumerId(c.id)
            return (
              <div
                key={c.id}
                className="flex items-center gap-4 px-5 py-3 transition hover:bg-emerald-50/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                  <User className="h-5 w-5 text-emerald-700" />
                </div>
                <div
                  onClick={() => navigate(`/meter-reader/consumer/${encodeURIComponent(c.consumer_code)}`)}
                  className="min-w-0 flex-1 cursor-pointer"
                >
                  <p className="text-sm font-bold text-slate-900">{c.name}</p>
                  <p className="font-mono text-xs text-emerald-700">{c.consumer_code}</p>
                  <p className="text-xs text-slate-400">
                    {c.address} &middot; {meter?.meter_number ?? 'No meter'}
                  </p>
                </div>
                <Link
                  to={`/meter-reader/reading/${encodeURIComponent(c.consumer_code)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <Gauge className="h-3.5 w-3.5" />
                  Take Reading
                </Link>
              </div>
            )
          })}
        </div>
        <div className="border-t border-slate-100 px-5 py-3">
          <Link
            to="/meter-reader/search"
            className="flex items-center justify-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            <Search className="h-4 w-4" /> Search or select consumer to start reading
          </Link>
        </div>
      </div>
    </div>
  )
}
