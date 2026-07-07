import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import { Loader2, AlertTriangle, MapPin, Edit3, Trash2 } from 'lucide-react'
import { StatusBadge } from '@/components/shared'
import { Button } from '@/components/ui'
import { fetchMeter, deleteMeter } from '../services/meterService'
import type { Meter, Consumer } from '@/types'

interface MeterWithConsumer extends Meter {
  consumer?: Consumer
}

function renderDetail(label: string, value: unknown) {
  const display = typeof value === 'string' || typeof value === 'number' ? value : '—'
  return (
    <div className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-900">{display}</p>
    </div>
  )
}

export default function MeterDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const t = useT()
  const [meter, setMeter] = useState<MeterWithConsumer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    fetchMeter(Number(id))
      .then(setMeter)
      .catch(() => setMeter(null))
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!meter) return
    if (!window.confirm(`Delete meter ${meter.meter_number}? This action cannot be undone.`)) return
    try {
      await deleteMeter(meter.id)
      navigate('/meter-reading')
    } catch {
      alert('Failed to delete meter')
    }
  }

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!meter) {
    return (
      <div className="flex h-[40vh] flex-col items-center justify-center gap-3">
        <AlertTriangle className="h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">Meter not found.</p>
        <Link to="/meter-reading" className="text-sm font-semibold text-sky-600 hover:underline">
          ← Back to meters
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/meter-reading" className="text-sm font-semibold text-sky-600 hover:underline">
            ← Back to meters
          </Link>
          <p className="font-mono text-sm text-slate-500">{meter.meter_number}</p>
          <h1 className="text-2xl font-bold text-slate-900">
            Meter {meter.meter_number}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={meter.status} />
          <Button variant="secondary" size="sm" onClick={() => navigate(`/meter-reading/${meter.id}/edit`)}>
            <Edit3 className="h-4 w-4" /> Edit
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Meter details</p>
                <p className="mt-1 text-sm text-slate-500">Technical information about this meter.</p>
              </div>
              {meter.installation_date && (
                <div className="rounded-2xl bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
                  Installed {meter.installation_date}
                </div>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {renderDetail('Meter Number', meter.meter_number)}
              {renderDetail('Meter Type', meter.meter_type)}
              {renderDetail('Initial Reading', `${meter.initial_reading} KL`)}
              {renderDetail('Current Reading', `${meter.current_reading} KL`)}
              {renderDetail('Last Reading Date', meter.last_reading_date)}
              {renderDetail('Installation Date', meter.installation_date)}
              {renderDetail('Status', meter.status)}
            </div>
          </div>

          {meter.location_description && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-700 mb-3">
                <MapPin className="h-4 w-4" />
                <p className="text-sm font-semibold">Location</p>
              </div>
              <p className="text-sm text-slate-600">{meter.location_description}</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-slate-700">
              <MapPin className="h-4 w-4" />
              <p className="text-sm font-semibold">Assigned Consumer</p>
            </div>
            {meter.consumer ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm font-semibold text-slate-900">{meter.consumer.name}</p>
                <p className="text-xs text-slate-500">{meter.consumer.consumer_code}</p>
                <p className="text-xs text-slate-500">
                  {meter.consumer.address ?? '—'}, Ward {meter.consumer.ward_number ?? '—'}
                </p>
                <p className="text-xs text-slate-500">Phone: {meter.consumer.phone ?? '—'}</p>
                <Link
                  to={`/consumers/${meter.consumer.id}`}
                  className="inline-block mt-2 text-sm font-semibold text-sky-600 hover:underline"
                >
                  View Consumer Profile →
                </Link>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Consumer #${meter.consumer_id}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
