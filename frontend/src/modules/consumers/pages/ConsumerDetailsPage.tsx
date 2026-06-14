import { Link, useParams } from 'react-router-dom'
import { MapPin, Phone, Mail, CalendarDays, FileText, TrendingUp } from 'lucide-react'
import { StatusBadge } from '@/components/shared'
import { getConsumerById } from '@/modules/consumers/data'
import type { Consumer } from '@/types'

function renderDetail(label: string, value: string | number | null | undefined) {
  return (
    <div className="space-y-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-900">{value ?? '—'}</p>
    </div>
  )
}

export default function ConsumerDetailsPage() {
  const { id } = useParams()
  const consumer = id ? getConsumerById(Number(id)) : undefined

  if (!consumer) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Consumer not found.</p>
        <Link to="/consumers" className="mt-2 inline-block text-sky-600 text-sm font-semibold hover:underline">
          ← Back to consumers
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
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
            {renderDetail('Total billed', `Rs. ${consumer.total_billed ?? 0}`)}
            {renderDetail('Total paid', `Rs. ${consumer.total_paid ?? 0}`)}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-slate-700">
              <TrendingUp className="h-4 w-4" />
              <p className="text-sm font-semibold">Quick stats</p>
            </div>
            <div className="mt-4 grid gap-3">
              {renderDetail('Last payment', consumer.last_payment)}
              {renderDetail('Latitude', consumer.latitude ?? 'N/A')}
              {renderDetail('Longitude', consumer.longitude ?? 'N/A')}
              {renderDetail('Account added', consumer.created_at)}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-slate-700">
              <FileText className="h-4 w-4" />
              <p className="text-sm font-semibold">Notes</p>
            </div>
            <p className="mt-4 text-sm text-slate-500">This page shows a summary of the consumer account and connection records. Billing, meter reading, or complaint history may be linked from the consumer record in the next iteration.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
