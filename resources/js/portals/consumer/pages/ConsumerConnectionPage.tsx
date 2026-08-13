import { Plug, Gauge, MapPin, Calendar, CheckCircle2, AlertCircle, Droplets, Loader2 } from 'lucide-react'
import { useQuery } from '@/hooks'
import { fetchConnection, type ConnectionData } from '../services/consumerApi'
import { useT } from '@/i18n'

/** Format any ISO/date string to YYYY-MM-DD, returns '—' for null/empty */
function fmtDate(v: string | null | undefined): string {
  if (!v) return '—'
  return v.slice(0, 10)
}

export default function ConsumerConnectionPage() {
  const t = useT() as any
  const { data, loading, error, refetch } = useQuery<ConnectionData>(
    'consumer-connection',
    fetchConnection,
    { ttl: 60_000 },
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">{t("loading")}</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("navMyConnection")}</h1>
        </div>
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <AlertCircle className="h-8 w-8 text-rose-400" />
          <p className="text-sm text-slate-600">{error}</p>
          <button
            onClick={refetch}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const consumer = data?.consumer
  const meter = data?.meter
  const lastReading = data?.last_reading
  const hasProfile = consumer != null
  const isActive = consumer?.connection_status === 'active'

  if (!hasProfile) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("navMyConnection")}</h1>
          <p className="mt-0.5 text-sm text-slate-500">{t("viewWaterConnectionDetails")}</p>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white py-16">
          <AlertCircle className="h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-500">{t("noConsumerProfileLinked") || 'No consumer profile linked to your account'}</p>
          <p className="text-xs text-slate-400">{t("contactAdminToLinkProfile") || 'Please contact the office to link your account.'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t("navMyConnection")}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{t("viewWaterConnectionDetails")}</p>
      </div>

      {/* Status banner */}
      <div className={`flex items-center gap-3 rounded-xl border px-5 py-4 ${isActive ? 'border-blue-200 bg-blue-50' : 'border-rose-200 bg-rose-50'}`}>
        {isActive
          ? <CheckCircle2 className="h-6 w-6 text-blue-600 shrink-0" />
          : <AlertCircle className="h-6 w-6 text-rose-600 shrink-0" />}
        <div>
          <p className={`text-sm font-bold ${isActive ? 'text-blue-800' : 'text-rose-800'}`}>
            {isActive ? t("connectionIsActive") : t("connectionIsInactive")}
          </p>
          <p className="text-xs text-slate-500">{t("consumerId")}: <span className="font-mono font-semibold text-blue-700">{consumer?.consumer_code ?? '—'}</span></p>
        </div>
      </div>

      {/* Personal Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-100">
            <div className="h-2 w-2 rounded-full bg-blue-600" />
          </div>
          <h2 className="text-sm font-bold text-slate-800">{t("personalInformation")}</h2>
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
          <h2 className="text-sm font-bold text-slate-800">{t("connectionDetails")}</h2>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { label: t("consumerId"),       value: consumer?.consumer_code ?? '—', mono: true },
            { label: t("meterNoCol"),      value: meter?.meter_number ?? '—', mono: true },
            { label: t("connectionType"),   value: consumer?.connection_type ?? '—' },
            { label: t("statusCol"), value: t(consumer?.connection_status) || consumer?.connection_status || '—' },
            { label: t("installationDate"), value: fmtDate(meter?.installation_date) },
            { label: t("connectedSince"),   value: fmtDate(consumer?.connection_date) },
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
          <h2 className="text-sm font-bold text-slate-800">{t("locationDetails")}</h2>
        </div>
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[
            { label: t("ward"),         value: consumer?.ward_number ? `Ward ${consumer.ward_number}` : '—' },
            { label: t("municipality"), value: consumer?.municipality ?? '—' },
            { label: t("district"),     value: consumer?.district ?? '—' },
            { label: t("province"),     value: consumer?.province ?? '—' },
            { label: t("address"),      value: consumer?.address ?? '—' },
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
          <h2 className="text-sm font-bold text-slate-800">{t("meterInformation")}</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 divide-slate-100">
          {[
            { label: t("meterNoCol"),     value: meter?.meter_number ?? '—',                icon: Gauge,    color: 'bg-blue-100 text-blue-600' },
            { label: t("meterType"),       value: meter?.meter_type ?? '—',                  icon: Droplets, color: 'bg-cyan-100 text-cyan-600' },
            { label: t("previousReading"), value: lastReading ? `${lastReading.previous_reading} ${t("units")}` : '—', icon: Calendar, color: 'bg-slate-100 text-slate-600' },
            { label: t("currentReading"),  value: lastReading ? `${lastReading.current_reading} ${t("units")}` : '—',  icon: Gauge,    color: 'bg-blue-100 text-blue-600' },
            { label: t("lastReadDate"),   value: fmtDate(lastReading?.reading_date), icon: Calendar, color: 'bg-violet-100 text-violet-600' },
            { label: t("consumption"),      value: lastReading ? `${lastReading.consumption} ${t("units")}` : '—', icon: Droplets, color: 'bg-emerald-100 text-emerald-600' },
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
