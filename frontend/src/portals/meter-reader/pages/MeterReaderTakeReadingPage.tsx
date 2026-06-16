import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, X, Gauge, Smartphone, MapPin, Phone, CheckCircle2, IdCard,
} from 'lucide-react'
import {
  getMeterReaderConsumers,
  getMeterByConsumerId,
  getLastReadingForConsumer,
  getBillingInfo,
  findConsumerByMeter,
  getConsumerByCode,
} from '@/mocks/meterReaderStore'
import type { Consumer } from '@/types'

type SearchMode = 'meter' | 'mobile' | 'consumer_id'

function ResultCard({ consumer, onTakeReading }: { consumer: Consumer; onTakeReading: () => void }) {
  const meter       = getMeterByConsumerId(consumer.id)
  const lastReading = getLastReadingForConsumer(consumer.id)
  const billing     = getBillingInfo(consumer.id)

  const initials = consumer.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const statusColor =
    consumer.connection_status === 'active'
      ? 'text-emerald-600 bg-emerald-50'
      : 'text-slate-500 bg-slate-100'

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Top row */}
      <div className="flex flex-col sm:flex-row items-start gap-4 px-4 sm:px-6 py-5">
        {/* Avatar */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
          {initials}
        </div>

        {/* Name + code + address */}
        <div className="min-w-0 flex-[1.5]">
          <p className="text-base font-bold text-slate-900">{consumer.name}</p>
          <p className="text-xs font-semibold text-emerald-600">{consumer.consumer_code}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
            <MapPin className="h-3 w-3 shrink-0" /> {consumer.address}
          </p>
        </div>

        {/* Mobile number */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Mobile Number</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-700">
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            {consumer.phone ?? '—'}
          </p>
        </div>

        {/* Connection type */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Connection Type</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-700 capitalize">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            {consumer.connection_type}
          </p>
        </div>

        {/* Meter number */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Meter Number</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-mono text-slate-700">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            {meter?.meter_number ?? '—'}
          </p>
        </div>

        {/* Meter size */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Meter Size</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-700">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            15 mm
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 sm:mx-6 border-t border-slate-100" />

      {/* Bottom row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 px-4 sm:px-6 py-4">
        {/* Last Reading */}
        <div className="flex-1 text-center sm:text-left">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Last Reading</p>
          <p className="mt-0.5 text-lg font-extrabold text-blue-600">
            {lastReading?.current_reading ?? '—'}
          </p>
          <p className="text-[10px] text-slate-400">{lastReading?.reading_date ?? '—'}</p>
        </div>

        {/* Status */}
        <div className="flex-1 text-center sm:text-left">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Status</p>
          <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusColor}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${
              consumer.connection_status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'
            }`} />
            <span className="capitalize">{consumer.connection_status}</span>
          </span>
        </div>

        {/* Outstanding Due */}
        <div className="flex-1 text-center sm:text-left">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Outstanding Due</p>
          <p className={`mt-0.5 text-base font-extrabold ${
            (billing.outstandingDue ?? 0) > 0 ? 'text-red-500' : 'text-slate-400'
          }`}>
            Rs. {billing.outstandingDue?.toLocaleString() ?? '0.00'}
          </p>
        </div>

        {/* Take Reading button */}
        <button
          onClick={onTakeReading}
          className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition active:scale-[0.98]"
        >
          Take Reading
          <span className="text-emerald-200">›</span>
        </button>
      </div>
    </div>
  )
}

export default function MeterReaderTakeReadingPage() {
  const navigate = useNavigate()

  const [searchMode, setSearchMode] = useState<SearchMode>('meter')
  const [inputValue, setInputValue] = useState('')
  const [searched, setSearched]     = useState(false)
  const [results, setResults]       = useState<Consumer[]>([])

  const allConsumers = getMeterReaderConsumers()

  const runSearch = () => {
    const q = inputValue.trim().toLowerCase()
    if (!q) return
    setSearched(true)

    if (searchMode === 'meter') {
      const consumer = findConsumerByMeter(q)
      setResults(consumer ? [consumer] : [])
    } else if (searchMode === 'consumer_id') {
      const consumer = getConsumerByCode(q)
      setResults(consumer ? [consumer] : [])
    } else {
      // mobile
      const found = allConsumers.filter((c) =>
        c.phone?.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))
      )
      setResults(found)
    }
  }

  const clearSearch = () => {
    setInputValue('')
    setSearched(false)
    setResults([])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') runSearch()
  }

  return (
    <div className="space-y-5">
      {/* ── Page header ── */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Take Reading</h1>
        <p className="mt-0.5 text-sm text-slate-500">Search consumer and enter meter reading</p>
      </div>

      {/* ── Search panel ── */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-1 text-sm font-bold text-slate-800">1. Search Consumer</p>
        <p className="mb-4 text-xs text-slate-400">Search using any of the following</p>

        {/* Mode toggle + input + button */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch gap-3">
          {/* Meter ID tab */}
          <button
            type="button"
            onClick={() => { setSearchMode('meter'); clearSearch() }}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
              searchMode === 'meter'
                ? 'border-blue-500 bg-white text-blue-600 shadow-sm ring-1 ring-blue-200'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Gauge className="h-4 w-4" />
            Meter ID
          </button>

          {/* Consumer ID tab */}
          <button
            type="button"
            onClick={() => { setSearchMode('consumer_id'); clearSearch() }}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
              searchMode === 'consumer_id'
                ? 'border-blue-500 bg-white text-blue-600 shadow-sm ring-1 ring-blue-200'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <IdCard className="h-4 w-4" />
            Consumer ID
          </button>

          {/* Mobile Number tab */}
          <button
            type="button"
            onClick={() => { setSearchMode('mobile'); clearSearch() }}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
              searchMode === 'mobile'
                ? 'border-blue-500 bg-white text-blue-600 shadow-sm ring-1 ring-blue-200'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            Mobile Number
          </button>

          {/* Input */}
          <div className="relative w-full sm:min-w-[220px] sm:flex-1">
            <input
              type={searchMode === 'mobile' ? 'tel' : 'text'}
              inputMode={searchMode === 'mobile' ? 'numeric' : 'text'}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-4 pr-10 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              placeholder={
                searchMode === 'meter' ? 'Enter Meter ID' :
                searchMode === 'consumer_id' ? 'Enter Consumer ID' :
                'Enter Mobile Number'
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            />
            {inputValue && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Search button */}
          <button
            type="button"
            onClick={runSearch}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition active:scale-[0.98]"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>

        {/* Result status bar */}
        {searched && (
          <div className={`mt-4 flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-semibold ${
            results.length > 0
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-600'
          }`}>
            <span className="flex items-center gap-2">
              {results.length > 0 ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <X className="h-4 w-4" />
              )}
              {results.length > 0 ? 'Consumer found' : 'No consumer found'}
            </span>
            {results.length > 0 && (
              <span className="text-xs text-emerald-600 font-medium">
                {results.length} Result{results.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Results ── */}
      {searched && results.length > 0 && (
        <div className="space-y-3">
          {results.map((c) => (
            <ResultCard
              key={c.id}
              consumer={c}
              onTakeReading={() =>
                navigate(`/meter-reader/reading/${encodeURIComponent(c.consumer_code)}`)
              }
            />
          ))}
        </div>
      )}

      {/* ── Empty state when no search yet ── */}
      {!searched && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-16 text-center shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <Search className="h-7 w-7 text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Search for a consumer to get started</p>
          <p className="mt-1 text-xs text-slate-400">
            Enter a {searchMode === 'meter' ? 'meter ID' : searchMode === 'consumer_id' ? 'consumer ID' : 'mobile number'} above and press Search
          </p>
        </div>
      )}
    </div>
  )
}
