import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Phone, Loader2, AlertTriangle } from 'lucide-react'
import LocationView from '@/components/map/LocationView'
import { Avatar, StatusBadge } from '@/components/shared'
import { fetchConsumer } from '../services/consumerService'
import type { Consumer } from '@/types'

function renderDetail(label: string, value: unknown) {
  const display = typeof value === 'string' || typeof value === 'number' ? value : '—'
  return (
    <div className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-900">{display}</p>
    </div>
  )
}

export default function ConsumerDetailsPage() {
  const { id } = useParams()
  const [consumer, setConsumer] = useState<Consumer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    fetchConsumer(Number(id))
      .then(setConsumer)
      .catch(() => setConsumer(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!consumer) {
    return (
      <div className="flex h-[40vh] flex-col items-center justify-center gap-3">
        <AlertTriangle className="h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">Consumer not found.</p>
        <Link to="/consumers" className="text-sm font-semibold text-sky-600 hover:underline">
          ← Back to consumers
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        {consumer.profile_photo ? (
          <img src={consumer.profile_photo} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" />
        ) : (
          <Avatar name={consumer.name} size="lg" />
        )}
        <div className="min-w-0 flex-1">
          <Link to="/consumers" className="text-sm font-semibold text-sky-600 hover:underline">
            ← Back to consumers
          </Link>
          <p className="font-mono text-sm text-slate-500">{consumer.consumer_code}</p>
          <h1 className="text-2xl font-bold text-slate-900">{consumer.name}</h1>
        </div>
        <StatusBadge status={consumer.connection_status} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Connection details</p>
                <p className="mt-1 text-sm text-slate-500">Account information and billing summary.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
                Connected since {consumer.connection_date ?? 'N/A'}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {renderDetail('Consumer ID', consumer.consumer_code)}
              {renderDetail('Connection type', consumer.connection_type)}
              {renderDetail('Connection date', consumer.connection_date)}
              {renderDetail('Connection status', consumer.connection_status)}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <MapPin className="h-4 w-4" />
                <p className="text-sm font-semibold">Address</p>
              </div>
              <p className="mt-4 text-sm text-slate-600">{consumer.address ?? '—'}</p>
              <div className="mt-4 grid gap-2 text-sm text-slate-500">
                <p>{consumer.municipality ?? '—'}</p>
                <p>{consumer.district ?? '—'}, {consumer.province ?? '—'}</p>
                <p>Ward {consumer.ward_number ?? '—'}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="h-4 w-4" />
                <p className="text-sm font-semibold">Contact</p>
              </div>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <p>
                  <span className="font-semibold text-slate-900">Phone:</span> {consumer.phone ?? '—'}
                </p>
                <p>
                  <span className="font-semibold text-slate-900">Email:</span> {consumer.email ?? '—'}
                </p>
                <p>
                  <span className="font-semibold text-slate-900">Citizen ID:</span> {consumer.citizenship_number ?? '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {renderDetail('Bills count', consumer.bills_count ?? 0)}
            {renderDetail('Total billed', `Rs. ${(consumer.total_billed ?? 0).toLocaleString('en-IN')}`)}
            {renderDetail('Total paid', `Rs. ${(consumer.total_paid ?? 0).toLocaleString('en-IN')}`)}
          </div>
        </div>

        <div className="space-y-4">
          {consumer.latitude != null && consumer.longitude != null && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex items-center gap-3 text-slate-700">
                <MapPin className="h-4 w-4" />
                <p className="text-sm font-semibold">Location</p>
              </div>
              <LocationView
                latitude={consumer.latitude}
                longitude={consumer.longitude}
                label={consumer.name}
              />
            </div>
          )}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-slate-700">
              <MapPin className="h-4 w-4" />
              <p className="text-sm font-semibold">Quick stats</p>
            </div>
            <div className="mt-4 grid gap-3">
              {renderDetail('Latitude', consumer.latitude ?? '—')}
              {renderDetail('Longitude', consumer.longitude ?? '—')}
              {renderDetail('Account created', consumer.created_at)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
