import { Link } from 'react-router-dom'
import {
  Search,
  PlusCircle,
  CloudUpload,
  History,
  Users,
  Gauge,
} from 'lucide-react'
import { OnlineBanner } from '../components/OnlineBanner'
import { getMockReadings } from '@/mocks/mockData'
import { getUnsyncedCount } from '@/mocks/meterReaderStore'

export default function MeterReaderHomePage() {
  const today = new Date().toISOString().slice(0, 10)
  const todayCount = getMockReadings().filter((r) => r.reading_date === today).length
  const pending = getUnsyncedCount()

  const actions = [
    {
      to: '/meter-reader/search',
      icon: Search,
      title: 'Search consumer',
      desc: 'Find household & view meter info',
      color: 'bg-emerald-600',
    },
    {
      to: '/meter-reader/search',
      icon: PlusCircle,
      title: 'New field visit',
      desc: 'Reading, photo proof & bill',
      color: 'bg-teal-600',
    },
    {
      to: '/meter-reader/sync',
      icon: CloudUpload,
      title: 'Sync to server',
      desc: `${pending} pending upload(s)`,
      color: 'bg-slate-700',
    },
    {
      to: '/meter-reader/history',
      icon: History,
      title: 'History',
      desc: 'Synced & offline readings',
      color: 'bg-slate-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Field dashboard</h1>
        <p className="text-sm text-slate-500">Meter reading & verification (POS)</p>
      </div>

      <OnlineBanner />

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <Gauge className="h-6 w-6 text-emerald-700" />
          <p className="mt-2 text-2xl font-bold text-emerald-900">{todayCount}</p>
          <p className="text-xs font-medium text-emerald-800">Readings today</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <Users className="h-6 w-6 text-amber-700" />
          <p className="mt-2 text-2xl font-bold text-amber-900">{pending}</p>
          <p className="text-xs font-medium text-amber-800">Awaiting sync</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((a) => (
          <Link
            key={a.title}
            to={a.to}
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${a.color}`}>
              <a.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">{a.title}</p>
              <p className="text-xs text-slate-500">{a.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <p className="font-bold text-slate-800">Workflow</p>
        <ol className="mt-2 list-decimal space-y-1 pl-4">
          <li>Search consumer at the house</li>
          <li>View previous reading & meter details</li>
          <li>Enter current reading + capture meter photo</li>
          <li>Optionally auto-generate bill</li>
          <li>Sync when online (or saves offline automatically)</li>
        </ol>
      </div>
    </div>
  )
}
