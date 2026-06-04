import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Image } from 'lucide-react'
import { getMockReadings } from '@/mocks/mockData'
import { getPendingReadings } from '@/mocks/meterReaderStore'
import { getMeterReaderConsumers } from '@/mocks/meterReaderStore'
import { StatusBadge } from '@/components/shared/StatusBadge'

export default function MeterReaderHistoryPage() {
  const [tab, setTab] = useState<'synced' | 'pending'>('synced')
  const readings = getMockReadings()
  const pending = getPendingReadings()
  const consumers = getMeterReaderConsumers()

  const nameFor = (consumerId: number) =>
    consumers.find((c) => c.id === consumerId)?.name ?? `ID ${consumerId}`

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-slate-900">Reading history</h1>

      <div className="flex gap-2">
        {(['synced', 'pending'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
              tab === t ? 'bg-emerald-600 text-white' : 'bg-white border text-slate-600'
            }`}
          >
            {t} ({t === 'synced' ? readings.length : pending.filter((p) => !p.synced).length})
          </button>
        ))}
      </div>

      {tab === 'synced' ? (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Consumer</th>
                <th>Previous</th>
                <th>Current</th>
                <th>Units</th>
                <th>Photo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.id}>
                  <td>{r.reading_date}</td>
                  <td>{nameFor(r.consumer_id)}</td>
                  <td>{r.previous_reading}</td>
                  <td>{r.current_reading}</td>
                  <td className="font-semibold text-emerald-700">{r.consumption}</td>
                  <td>
                    {r.meter_image ? (
                      <img src={r.meter_image} alt="" className="h-8 w-8 rounded object-cover" />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <StatusBadge status={r.is_synced ? 'active' : 'pending'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-2">
          {pending.map((p) => (
            <div
              key={p.local_id}
              className="flex gap-3 rounded-xl border bg-white p-4 shadow-sm"
            >
              {p.meter_image ? (
                <img src={p.meter_image} alt="" className="h-16 w-16 rounded-lg object-cover border" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100">
                  <Image className="h-6 w-6 text-slate-400" />
                </div>
              )}
              <div className="flex-1">
                <Link
                  to={`/meter-reader/consumer/${encodeURIComponent(p.consumer_code)}`}
                  className="font-mono text-sm font-bold text-emerald-700 hover:underline"
                >
                  {p.consumer_code}
                </Link>
                <p className="text-sm">
                  {p.previous_reading} → {p.current_reading} ({p.consumption} units)
                </p>
                <p className="text-xs text-slate-500">{p.reading_date}</p>
                <StatusBadge status={p.synced ? 'active' : 'pending'} />
              </div>
            </div>
          ))}
          {!pending.length && (
            <p className="py-8 text-center text-sm text-slate-500">No pending readings</p>
          )}
        </div>
      )}

      <Link to="/meter-reader/sync" className="block text-center text-sm font-semibold text-emerald-700">
        Open sync page →
      </Link>
    </div>
  )
}
