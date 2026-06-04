import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Camera, Gauge, MapPin, Receipt, Trash2, CheckCircle2 } from 'lucide-react'
import { OnlineBanner } from '../components/OnlineBanner'
import { Button } from '@/components/ui/button'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  getConsumerByCode,
  getMeterByConsumerId,
  getPreviousReadingValue,
  saveFieldReading,
  calculateBillAmount,
} from '@/mocks/meterReaderStore'

export default function MeterReaderReadingPage() {
  const { code } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const autoBill = searchParams.get('bill') === '1'

  const consumer = code ? getConsumerByCode(decodeURIComponent(code)) : undefined
  const meter = consumer ? getMeterByConsumerId(consumer.id) : undefined
  const previousReading = consumer ? getPreviousReadingValue(consumer.id) : 0

  const [currentReading, setCurrentReading] = useState('')
  const [readingDate, setReadingDate] = useState(new Date().toISOString().slice(0, 10))
  const [meterImage, setMeterImage] = useState<string | null>(null)
  const [generateBill, setGenerateBill] = useState(autoBill)
  const [simulateOffline, setSimulateOffline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{
    synced: boolean
    bill_number?: string
    total_amount?: number
    consumption: number
  } | null>(null)

  const consumption = useMemo(() => {
    const cur = Number(currentReading)
    if (Number.isNaN(cur)) return 0
    return Math.max(0, cur - previousReading)
  }, [currentReading, previousReading])

  const billPreview = useMemo(() => {
    if (!generateBill || !consumer || consumption <= 0) return null
    return calculateBillAmount(consumption, consumer.connection_type)
  }, [generateBill, consumer, consumption])

  const capturePhoto = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.capture = 'environment'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => setMeterImage(reader.result as string)
      reader.readAsDataURL(file)
    }
    input.click()
  }

  const captureLocation = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      () => {},
      () => {},
      { enableHighAccuracy: true }
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!consumer || !meter) {
      setError('Invalid consumer or meter')
      return
    }

    const current = Number(currentReading)
    if (Number.isNaN(current) || current < 0) {
      setError('Enter a valid current reading')
      return
    }
    if (current < previousReading) {
      setError(`Current reading cannot be less than previous (${previousReading})`)
      return
    }
    if (!meterImage) {
      setError('Please capture a meter photo for verification')
      return
    }

    setLoading(true)
    setTimeout(() => {
      let lat: number | null = null
      let lng: number | null = null

      const finish = (latitude: number | null, longitude: number | null) => {
        const result = saveFieldReading(
          {
            consumer_id: consumer.id,
            consumer_code: consumer.consumer_code,
            meter_id: meter.id,
            previous_reading: previousReading,
            current_reading: current,
            reading_date: readingDate,
            meter_image: meterImage,
            latitude,
            longitude,
            generate_bill: generateBill,
          },
          {
            forceOffline: simulateOffline,
            online: !simulateOffline && online,
          }
        )

        setLoading(false)
        setSuccess({
          synced: result.synced,
          bill_number: result.bill_number,
          total_amount: result.total_amount,
          consumption: result.consumption,
        })
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => finish(pos.coords.latitude, pos.coords.longitude),
          () => finish(null, null),
          { timeout: 3000 }
        )
      } else {
        finish(null, null)
      }
    }, 600)
  }

  if (!consumer) {
    return (
      <p className="text-center text-slate-500 py-12">
        Consumer not found.{' '}
        <Link to="/meter-reader/search" className="text-emerald-700 font-semibold">
          Search again
        </Link>
      </p>
    )
  }

  if (success) {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h2 className="mt-4 text-xl font-bold text-slate-900">Reading saved</h2>
          <p className="mt-2 text-sm text-slate-600">
            {success.synced
              ? 'Synced to server successfully.'
              : 'Saved offline — sync when internet is available.'}
          </p>
          <p className="mt-3 text-lg font-bold text-emerald-800">
            Consumption: {success.consumption} units
          </p>
          {success.bill_number && (
            <div className="mt-4 rounded-xl bg-white border border-emerald-200 p-4 text-left">
              <p className="text-xs font-bold uppercase text-emerald-800">Bill generated</p>
              <p className="font-mono font-bold">{success.bill_number}</p>
              <p className="text-sm text-slate-600">
                Total: Rs. {success.total_amount?.toLocaleString()}
              </p>
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="secondary" onClick={() => navigate('/meter-reader/search')}>
              Next consumer
            </Button>
            {!success.synced && (
              <Button variant="primary" onClick={() => navigate('/meter-reader/sync')}>
                Go to sync
              </Button>
            )}
            <Button variant="ghost" onClick={() => navigate('/meter-reader/history')}>
              View history
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <Link
        to={`/meter-reader/consumer/${encodeURIComponent(consumer.consumer_code)}`}
        className="text-sm font-semibold text-emerald-700 hover:underline"
      >
        ← {consumer.name}
      </Link>

      <h1 className="text-xl font-bold text-slate-900">Meter reading</h1>
      <OnlineBanner />

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="card">
          <div className="card-body space-y-4">
            <div className="grid grid-cols-2 gap-4 rounded-xl bg-emerald-50 border border-emerald-100 p-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Previous reading</p>
                <p className="text-3xl font-extrabold text-emerald-800">{previousReading}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Units this period</p>
                <p className="text-3xl font-extrabold text-slate-900">{consumption}</p>
              </div>
            </div>

            <div>
              <label className="filter-label flex items-center gap-1">
                <Gauge className="h-3.5 w-3.5" /> Current reading *
              </label>
              <input
                type="number"
                step="0.01"
                className="form-input mt-1 text-lg font-bold"
                value={currentReading}
                onChange={(e) => setCurrentReading(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="filter-label">Reading date</label>
              <input
                type="date"
                className="form-input mt-1"
                value={readingDate}
                onChange={(e) => setReadingDate(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Camera className="h-4 w-4 text-emerald-600" />
              Proof verification (meter photo) *
            </h2>
          </div>
          <div className="card-body space-y-3">
            {meterImage ? (
              <div className="relative">
                <img
                  src={meterImage}
                  alt="Meter"
                  className="max-h-48 w-full rounded-lg border object-cover"
                />
                <button
                  type="button"
                  onClick={() => setMeterImage(null)}
                  className="absolute right-2 top-2 rounded-lg bg-rose-600 p-2 text-white shadow"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={capturePhoto}
                className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-10 text-slate-500 hover:border-emerald-400 hover:bg-emerald-50/50"
              >
                <Camera className="h-10 w-10" />
                <span className="text-sm font-semibold">Capture or upload meter photo</span>
              </button>
            )}
            <Button type="button" variant="secondary" size="sm" onClick={captureLocation}>
              <MapPin className="h-4 w-4" /> Capture GPS location
            </Button>
          </div>
        </div>

        <div className="card">
          <div className="card-body space-y-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-1"
                checked={generateBill}
                onChange={(e) => setGenerateBill(e.target.checked)}
              />
              <div>
                <p className="flex items-center gap-2 font-bold text-slate-900">
                  <Receipt className="h-4 w-4 text-emerald-600" />
                  Auto-generate bill
                </p>
                <p className="text-xs text-slate-500">
                  Creates bill from consumption when reading is saved/synced
                </p>
              </div>
            </label>
            {billPreview && (
              <div className="rounded-lg bg-slate-50 border p-3 text-sm">
                <p>Usage charge: Rs. {billPreview.usage_charge.toLocaleString()}</p>
                <p>Service charge: Rs. {billPreview.service_charge.toLocaleString()}</p>
                <p className="font-bold text-emerald-800">
                  Total: Rs. {billPreview.total_amount.toLocaleString()}
                </p>
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 text-sm text-amber-800">
              <input
                type="checkbox"
                checked={simulateOffline}
                onChange={(e) => setSimulateOffline(e.target.checked)}
              />
              Simulate offline (save locally only)
            </label>
          </div>
        </div>

        <Button type="submit" variant="success" size="lg" className="w-full" loading={loading}>
          Save reading {generateBill ? '& generate bill' : ''}
        </Button>
      </form>
    </div>
  )
}
