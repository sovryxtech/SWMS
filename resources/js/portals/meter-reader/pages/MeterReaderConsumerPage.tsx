import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  User, MapPin, Phone, Droplets, Gauge, History, ArrowRight, CreditCard, Loader2, WifiOff,
} from 'lucide-react'
import { fetchConsumer } from '@/modules/consumers/services/consumerService'
import type { ConsumerDetail } from '@/types'
import { StatusBadge } from '@/components/shared'
import { Button } from '@/components/ui'
import { useT } from '@/i18n'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useOfflineConsumerSearch } from '@/portals/meter-reader/hooks/useOfflineConsumer'
import { getConsumerByCodeOffline } from '@/lib/offline/idb'

export default function MeterReaderConsumerPage() {
  const t = useT() as any
  const { code } = useParams()
  const online = useOnlineStatus()
  const { getByCode } = useOfflineConsumerSearch()
  const [consumer, setConsumer] = useState<ConsumerDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!code) return

    const loadConsumer = async () => {
      try {
        if (online) {
          try {
            const results = await import('@/modules/consumers/services/consumerService').then(({ searchConsumers }) =>
              searchConsumers(decodeURIComponent(code))
            )
            const found = results.find((c: any) => c.consumer_code === decodeURIComponent(code))
            if (found) {
              const detail = await import('@/modules/consumers/services/consumerService').then(({ fetchConsumer }) =>
                fetchConsumer(found.id)
              )
              setConsumer(detail)
              return
            }
          } catch {}
        }

        // Offline fallback
        const offline = await getConsumerByCodeOffline(decodeURIComponent(code))
        if (offline) {
          const meter = offline.meters?.[0] ?? null
          const detail: ConsumerDetail = {
            id: offline.id,
            consumer_code: offline.consumer_code,
            name: offline.name,
            citizenship_number: null,
            phone: offline.phone,
            email: offline.email,
            address: offline.address,
            ward_number: offline.ward_number,
            municipality: offline.municipality,
            district: offline.district,
            province: offline.province,
            connection_type: offline.connection_type,
            connection_status: offline.connection_status,
            connection_date: null,
            latitude: offline.latitude,
            longitude: offline.longitude,
            profile_photo: null,
            province_id: offline.province_id,
            district_id: offline.district_id,
            palika_id: offline.palika_id,
            ward_no: offline.ward_no,
            ward_id: null,
            ward_name: offline.ward_name,
            area_name: offline.area_name,
            meters: meter ? [{
              id: meter.id,
              meter_number: meter.meter_number,
              consumer_id: offline.id,
              meter_type: meter.meter_type,
              initial_reading: meter.initial_reading,
              current_reading: meter.current_reading,
              installation_date: meter.installation_date,
              last_reading_date: meter.last_reading_date,
              status: meter.status,
              location_description: meter.location_description,
              province_id: null, district_id: null, palika_id: null,
              ward_no: null, ward_id: null, ward_name: null,
              created_at: '',
            }] : [],
            created_at: '',
          }
          setConsumer(detail)
        }
      } catch {
        setConsumer(null)
      } finally {
        setLoading(false)
      }
    }

    loadConsumer()
  }, [code, online])

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-blue-600" /></div>
  }

  if (!consumer) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
        <p className="text-slate-600">{t('consumerNotFound') || 'Consumer not found.'}</p>
        <Link to="/meter-reader/search" className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline">
          &larr; {t('backToSearch')}
        </Link>
      </div>
    )
  }

  const meter = (consumer as any).meters?.[0] ?? null
  const lastBill = (consumer as any).bills?.[0] ?? null
  const billing = {
    previousReading: (consumer as any).meter_readings?.[0]?.current_reading ?? 0,
    lastReadingDate: (consumer as any).meter_readings?.[0]?.reading_date ?? null,
    outstandingDue: (consumer as any).bills?.reduce?.((s: number, b: any) => s + (b.due_amount ?? 0), 0) ?? 0,
    lastBill,
  }

  return (
    <div className="space-y-5">
      <Link to="/meter-reader/search" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
        &larr; {t('backToSearch')}
      </Link>

      {/* Consumer Information */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-blue-700 px-5 py-4 text-white">
          <p className="font-mono text-xs text-blue-200">{consumer.consumer_code}</p>
          <h1 className="mt-0.5 text-xl font-bold">{consumer.name}</h1>
          <div className="mt-2 flex gap-2">
            <StatusBadge status={consumer.connection_status} />
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold capitalize">
              {consumer.connection_type}
            </span>
          </div>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 text-sm">
          <div className="flex items-start gap-2 text-slate-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <span>{consumer.address}, {t('ward')} {consumer.ward_number}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Phone className="h-4 w-4 text-slate-400" />
            <span>{consumer.phone ?? '&mdash;'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Droplets className="h-4 w-4 text-slate-400" />
            <span className="capitalize">{t(consumer.connection_type) || consumer.connection_type} {t('connection')}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <User className="h-4 w-4 text-slate-400" />
            <span>{consumer.citizenship_number ?? '&mdash;'}</span>
          </div>
        </div>
      </div>

      {/* Meter Information */}
      {meter && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Gauge className="h-4 w-4 text-blue-600" />
              {t('meterInformation')}
            </h2>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('meterNumber') || 'Meter Number'}</p>
              <p className="mt-0.5 font-mono font-bold text-slate-800">{meter.meter_number}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('meterSize')}</p>
              <p className="mt-0.5 text-slate-800">15 mm</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('meterStatus')}</p>
              <p className="mt-0.5">
                <StatusBadge status={meter.status} />
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('installationDate')}</p>
              <p className="mt-0.5 text-slate-800">{meter.installation_date ?? '&mdash;'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Billing Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CreditCard className="h-4 w-4 text-blue-600" />
            {t('billingInformation')}
          </h2>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-3 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('previousReading')}</p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900">{billing?.previousReading ?? 0}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('lastReadingDate')}</p>
            <p className="mt-0.5 text-slate-800">{billing?.lastReadingDate ?? '&mdash;'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('outstandingDue')}</p>
            <p className="mt-0.5 text-2xl font-bold text-rose-600">Rs. {billing?.outstandingDue?.toLocaleString() ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Link to={`/meter-reader/reading/${encodeURIComponent(consumer.consumer_code)}`}>
          <Button variant="success" size="lg" className="w-full">
            <Gauge className="h-4 w-4" />
            {t('takeReading')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to={`/meter-reader/history?consumer=${encodeURIComponent(consumer.consumer_code)}`}>
          <Button variant="secondary" size="lg" className="w-full">
            <History className="h-4 w-4" />
            {t('readingHistory')}
          </Button>
        </Link>
      </div>

      {/* Quick bill pay if outstanding */}
      {billing && billing.outstandingDue > 0 && billing.lastBill && (
        <Link
          to={`/meter-reader/payments?bill=${billing.lastBill.id}`}
          className="flex items-center justify-center gap-3 rounded-xl border-2 border-dashed border-rose-300 bg-rose-50/50 p-4 text-center transition hover:bg-rose-50"
        >
          <CreditCard className="h-5 w-5 text-rose-600" />
          <p className="text-sm font-bold text-rose-900">
            {t('outstandingDue')}: Rs. {billing.outstandingDue.toLocaleString()} &mdash; {t('collectPaymentForDue') || 'Collect Payment'}
          </p>
        </Link>
      )}
    </div>
  )
}
