import { Link, useParams } from 'react-router-dom'
import {
  User,
  MapPin,
  Phone,
  Droplets,
  Gauge,
  Camera,
  Receipt,
  ArrowRight,
} from 'lucide-react'
import { OnlineBanner } from '../components/OnlineBanner'
import {
  getConsumerByCode,
  getMeterByConsumerId,
  getLastReadingForConsumer,
  getPreviousReadingValue,
} from '@/mocks/meterReaderStore'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'

export default function MeterReaderConsumerPage() {
  const { code } = useParams()
  const consumer = code ? getConsumerByCode(decodeURIComponent(code)) : undefined
  const meter = consumer ? getMeterByConsumerId(consumer.id) : undefined
  const lastReading = consumer ? getLastReadingForConsumer(consumer.id) : null
  const previousValue = consumer ? getPreviousReadingValue(consumer.id) : 0

  if (!consumer) {
    return (
      <div className="py-12 text-center">
        <p className="text-slate-600">Consumer not found.</p>
        <Link to="/meter-reader/search" className="mt-2 text-sm font-semibold text-emerald-700">
          ← Back to search
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <Link to="/meter-reader/search" className="text-sm font-semibold text-emerald-700 hover:underline">
        ← Back to search
      </Link>

      <OnlineBanner />

      <div className="card overflow-hidden">
        <div className="bg-emerald-800 px-5 py-4 text-white">
          <p className="font-mono text-xs text-emerald-200">{consumer.consumer_code}</p>
          <h1 className="text-xl font-bold">{consumer.name}</h1>
          <div className="mt-2">
            <StatusBadge status={consumer.connection_status} />
          </div>
        </div>
        <div className="card-body grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{consumer.address}, Ward {consumer.ward_number}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4 text-slate-400" />
            <span>{consumer.phone ?? '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Droplets className="h-4 w-4 text-slate-400" />
            <span className="capitalize">{consumer.connection_type} connection</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-slate-400" />
            <span>{consumer.citizenship_number ?? '—'}</span>
          </div>
        </div>
      </div>

      {meter && (
        <div className="card">
          <div className="card-header">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Gauge className="h-4 w-4 text-emerald-600" />
              Meter information
            </h2>
          </div>
          <div className="card-body grid gap-3 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Meter number</p>
              <p className="font-mono font-semibold">{meter.meter_number}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Type</p>
              <p className="capitalize">{meter.meter_type}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Previous reading</p>
              <p className="text-2xl font-bold text-emerald-700">{previousValue}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Last read date</p>
              <p>{meter.last_reading_date ?? '—'}</p>
            </div>
          </div>
          {lastReading && (
            <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600">
              Last visit: {lastReading.reading_date} — recorded {lastReading.consumption} units (
              {lastReading.previous_reading} → {lastReading.current_reading})
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Link to={`/meter-reader/reading/${encodeURIComponent(consumer.consumer_code)}`}>
          <Button variant="success" size="lg" className="w-full">
            <Gauge className="h-4 w-4" />
            Enter meter reading
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to={`/meter-reader/reading/${encodeURIComponent(consumer.consumer_code)}`}>
          <Button variant="secondary" size="lg" className="w-full">
            <Camera className="h-4 w-4" />
            Reading + photo proof
          </Button>
        </Link>
      </div>

      <Link
        to={`/meter-reader/reading/${encodeURIComponent(consumer.consumer_code)}?bill=1`}
        className="block rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-4 text-center transition hover:bg-emerald-50"
      >
        <Receipt className="mx-auto h-6 w-6 text-emerald-700" />
        <p className="mt-2 text-sm font-bold text-emerald-900">Reading + auto-generate bill</p>
      </Link>
    </div>
  )
}
