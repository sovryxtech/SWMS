import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronRight, User } from 'lucide-react'
import { OnlineBanner } from '../components/OnlineBanner'
import { searchConsumers } from '@/mocks/meterReaderStore'
import { StatusBadge } from '@/components/shared/StatusBadge'

export default function MeterReaderSearchPage() {
  const [query, setQuery] = useState('')
  const results = searchConsumers(query)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Consumer search</h1>
        <p className="text-sm text-slate-500">Find a household by ID, name, phone, or ward</p>
      </div>

      <OnlineBanner />

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          className="form-input w-full pl-10"
          placeholder="Search consumer code, name, phone…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      <p className="text-xs text-slate-500">
        Try: <span className="font-mono font-semibold">CNS-DEMO001</span>, Sita, Ward 2
      </p>

      <div className="space-y-2">
        {results.map((c) => (
          <Link
            key={c.id}
            to={`/meter-reader/consumer/${encodeURIComponent(c.consumer_code)}`}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <User className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-slate-900">{c.name}</p>
              <p className="font-mono text-xs text-emerald-700">{c.consumer_code}</p>
              <p className="text-xs text-slate-500">
                Ward {c.ward_number} · {c.address}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StatusBadge status={c.connection_status} />
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </div>
          </Link>
        ))}
        {!results.length && (
          <p className="py-12 text-center text-sm text-slate-500">No consumers match your search.</p>
        )}
      </div>
    </div>
  )
}
