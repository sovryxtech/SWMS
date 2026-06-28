import { Plug, Gauge, MapPin, Calendar, CheckCircle2, AlertCircle, Droplets, Loader2 } from 'lucide-react'
import { useQuery } from '@/hooks'
import { fetchConnection, type ConnectionData } from '../services/consumerApi'

/** Format any ISO/date string to YYYY-MM-DD, returns '—' for null/empty */
function fmtDate(v: string | null | undefined): string {
  if (!v) return '—'
  return v.slice(0, 10)
}

export default function ConsumerConnectionPage() {
  const { data, loading } = useQuery<ConnectionData>(
    'consumer-connection',
    fetchConnection,
    { ttl: 60_000 },
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">Loading connection details...</span>
      </div>
    )
  }

  const consumer = data?.consumer
  const meter = data?.meter
  const lastReading = data?.last_reading
  const isActive = consumer?.connection_status === 'active'

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Connection</h1>
        <p className="mt-0.5 text-sm text-slate-500">View your water connection and meter details</p>
      </div>

      {/* Status banner */}
      <div className={`flex items-center gap-3 rounded-xl border px-5 py-4 ${isActive ? 'border-blue-200 bg-blue-50' : 'border-rose-200 bg-rose-50'}`}>
        {isActive
          ? <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" />
          : <AlertCircle className="h-6 w-6 text-rose-600 shrink-0" />}
        <div>
          <p className={`text-sm font-bold ${isActive ? 'text-blue-800' : 'text-rose-800'}`}>
            Connection is {isActive ? 'Active' : consumer?.connection_status ?? 'Inactive'}
          </p>
          <p className="text-xs text-slate-500">Consumer ID: <span className="font-mono font-semibold text-blue-700">{consumer?.consumer_code ?? '—'}</span></p>
        </div>
      </div>

      {/* Personal Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-100">
            <div className="h-2 w-2 rounded-full bg-blue-600" />
          </div>
          <h2 className="text-sm font-bold text-slate-800">Personal Information</h2>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 overflow-hidden">
              {consumer?.profile_photo ? (
                <img src={consumer.profile_photo} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-blue-600">{consumer?.name?.charAt(0)?.toUpperCase() ?? 'C'}</span>
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{consumer?.name ?? '—'}</p>
              <p className="text-xs text-slate-500">{consumer?.email ?? '—'}</p>
              <p className="text-xs text-slate-500">{consumer?.phone ?? '—'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Connection Details */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <Plug className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Connection Details</h2>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { label: 'Consumer ID',       value: consumer?.consumer_code ?? '—', mono: true },
            { label: 'Meter Number',      value: meter?.meter_number ?? '—', mono: true },
            { label: 'Connection Type',   value: consumer?.connection_type ?? '—' },
            { label: 'Connection Status', value: consumer?.connection_status ?? '—' },
            { label: 'Installation Date', value: fmtDate(meter?.installation_date) },
            { label: 'Connected Since',   value: fmtDate(consumer?.connection_date) },
          ].map((row) => (
            <div key={row.label} className="px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">{row.label}</p>
              <p className={`text-sm font-semibold capitalize text-slate-900 ${row.mono ? 'font-mono text-blue-700' : ''}`}>{row.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Location Details</h2>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { label: 'Ward',         value: consumer?.ward_number ? `Ward ${consumer.ward_number}` : '—' },
            { label: 'Municipality', value: consumer?.municipality ?? '—' },
            { label: 'District',     value: consumer?.district ?? '—' },
            { label: 'Province',     value: consumer?.province ?? '—' },
            { label: 'Address',      value: consumer?.address ?? '—' },
          ].map((row) => (
            <div key={row.label} className="px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">{row.label}</p>
              <p className="text-sm font-semibold text-slate-900 capitalize">{row.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Meter Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <Gauge className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Meter Information</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 divide-slate-100">
          {[
            { label: 'Meter Number',     value: meter?.meter_number ?? '—',                icon: Gauge,    color: 'bg-blue-100 text-blue-600' },
            { label: 'Meter Type',       value: meter?.meter_type ?? '—',                  icon: Droplets, color: 'bg-cyan-100 text-cyan-600' },
            { label: 'Previous Reading', value: lastReading ? `${lastReading.previous_reading} Units` : '—', icon: Calendar, color: 'bg-slate-100 text-slate-600' },
            { label: 'Current Reading',  value: lastReading ? `${lastReading.current_reading} Units` : '—',  icon: Gauge,    color: 'bg-blue-100 text-blue-600' },
            { label: 'Last Read Date',   value: fmtDate(lastReading?.reading_date), icon: Calendar, color: 'bg-violet-100 text-violet-600' },
            { label: 'Consumption',      value: lastReading ? `${lastReading.consumption} Units` : '—', icon: Droplets, color: 'bg-emerald-100 text-emerald-600' },
          ].map((row) => (
            <div key={row.label} className="p-5">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full mb-3 ${row.color.split(' ')[0]}`}>
                <row.icon className={`h-5 w-5 ${row.color.split(' ')[1]}`} />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">{row.label}</p>
              <p className="text-sm font-bold text-slate-900">{row.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
