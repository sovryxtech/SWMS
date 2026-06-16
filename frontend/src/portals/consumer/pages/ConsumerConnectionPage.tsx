import { Plug, Gauge, MapPin, Calendar, CheckCircle2, AlertCircle, Droplets } from 'lucide-react'
import { MOCK_CONSUMER, getMockReadings } from '@/mocks/mockData'

const METER_NUMBER      = 'MTR-00852'
const METER_SIZE        = '15mm (1/2 inch)'
const ZONE              = 'Zone-A'
const INSTALLATION_DATE = '2024-01-10'

export default function ConsumerConnectionPage() {
  const readings = getMockReadings()
  const lastReading     = readings[0]
  const currentReading  = lastReading?.current_reading ?? 0
  const previousReading = lastReading?.previous_reading ?? 0

  const isActive = MOCK_CONSUMER.connection_status === 'active'

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Connection</h1>
        <p className="mt-0.5 text-sm text-slate-500">View your water connection and meter details</p>
      </div>

      {/* Status banner */}
      <div className={`flex items-center gap-3 rounded-xl border px-5 py-4 ${isActive ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'}`}>
        {isActive
          ? <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
          : <AlertCircle className="h-6 w-6 text-rose-600 shrink-0" />}
        <div>
          <p className={`text-sm font-bold ${isActive ? 'text-emerald-800' : 'text-rose-800'}`}>
            Connection is {isActive ? 'Active' : 'Inactive'}
          </p>
          <p className="text-xs text-slate-500">Consumer ID: <span className="font-mono font-semibold text-sky-700">{MOCK_CONSUMER.consumer_code}</span></p>
        </div>
      </div>

      {/* Connection Details */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <Plug className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Connection Details</h2>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { label: 'Consumer ID',       value: MOCK_CONSUMER.consumer_code, mono: true },
            { label: 'Meter Number',      value: METER_NUMBER, mono: true },
            { label: 'Connection Type',   value: MOCK_CONSUMER.connection_type },
            { label: 'Connection Status', value: MOCK_CONSUMER.connection_status },
            { label: 'Installation Date', value: INSTALLATION_DATE },
            { label: 'Connected Since',   value: MOCK_CONSUMER.connection_date },
          ].map((row) => (
            <div key={row.label} className="px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">{row.label}</p>
              <p className={`text-sm font-semibold capitalize text-slate-900 ${row.mono ? 'font-mono text-sky-700' : ''}`}>{row.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Location Details</h2>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { label: 'Ward',         value: `Ward ${MOCK_CONSUMER.ward_number}` },
            { label: 'Zone',         value: ZONE },
            { label: 'Municipality', value: MOCK_CONSUMER.municipality ?? '—' },
            { label: 'District',     value: MOCK_CONSUMER.district ?? '—' },
            { label: 'Address',      value: MOCK_CONSUMER.address ?? '—' },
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
          <Gauge className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Meter Information</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-slate-100">
          {[
            { label: 'Meter Number',     value: METER_NUMBER,               icon: Gauge,    color: 'bg-sky-100 text-sky-600'     },
            { label: 'Meter Size',       value: METER_SIZE,                 icon: Droplets, color: 'bg-cyan-100 text-cyan-600'   },
            { label: 'Previous Reading', value: `${previousReading} Units`, icon: Calendar, color: 'bg-slate-100 text-slate-600' },
            { label: 'Current Reading',  value: `${currentReading} Units`,  icon: Gauge,    color: 'bg-emerald-100 text-emerald-600' },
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
