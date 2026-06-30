import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, X, Gauge, Smartphone, MapPin, Phone, CheckCircle2, IdCard,
  Loader2,
} from 'lucide-react'
import { fetchConsumers } from '../services/meterReaderService'
import type { Consumer } from '@/types'
import { useT } from '@/i18n'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useOfflineConsumerSearch } from '@/portals/meter-reader/hooks/useOfflineConsumer'

type SearchMode = 'meter' | 'mobile' | 'consumer_id'

function ResultCard({ consumer, onTakeReading }: { consumer: Consumer; onTakeReading: () => void }) {
  const t = useT() as any
  const meter = consumer.meters?.[0]

  const initials = consumer.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const statusColor =
    consumer.connection_status === 'active'
      ? 'text-blue-600 bg-blue-50'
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
          <p className="text-xs font-semibold text-blue-600">{consumer.consumer_code}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
            <MapPin className="h-3 w-3 shrink-0" /> {consumer.address}
          </p>
        </div>

        {/* Mobile number */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{t('mobileNumber')}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-700">
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            {consumer.phone ?? '—'}
          </p>
        </div>

        {/* Connection type */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{t('connectionType') || 'Connection Type'}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-700 capitalize">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            {t(consumer.connection_type) || consumer.connection_type}
          </p>
        </div>

        {/* Meter number */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{t('meterNumber') || 'Meter Number'}</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-mono text-slate-700">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            {meter?.meter_number ?? '—'}
          </p>
        </div>

        {/* Meter size */}
        <div className="hidden min-w-0 flex-1 sm:block">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{t('meterSize')}</p>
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
        {/* Status */}
        <div className="flex-1 text-center sm:text-left">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{t('status')}</p>
          <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusColor}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${
              consumer.connection_status === 'active' ? 'bg-blue-500' : 'bg-slate-400'
            }`} />
            <span className="capitalize">{t(consumer.connection_status) || consumer.connection_status}</span>
          </span>
        </div>

        {/* Take Reading button */}
        <button
          onClick={onTakeReading}
          className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition active:scale-[0.98]"
        >
          {t('takeReading')}
          <span className="text-blue-200">›</span>
        </button>
      </div>
    </div>
  )
}

export default function MeterReaderTakeReadingPage() {
  const t = useT() as any
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const { search: offlineSearch } = useOfflineConsumerSearch()

  const [searchMode, setSearchMode] = useState<SearchMode>('meter')
  const [inputValue, setInputValue] = useState('')
  const [searched, setSearched]     = useState(false)
  const [results, setResults]       = useState<Consumer[]>([])
  const [loading, setLoading]       = useState(false)

  const runSearch = async () => {
    const q = inputValue.trim()
    if (!q) return
    setSearched(true)
    setLoading(true)

    try {
      let consumers: Consumer[] = []

      if (online) {
        try {
          const apiResults: Consumer[] = await fetchConsumers({ search: q, per_page: 20 })
          consumers = apiResults
        } catch {
          consumers = await offlineSearch(q)
        }
      } else {
        consumers = await offlineSearch(q)
      }

      setResults(consumers.filter((c) => {
        if (searchMode === 'meter') return c.meters?.some((m) => m.meter_number.toLowerCase().includes(q.toLowerCase()))
        if (searchMode === 'consumer_id') return c.consumer_code.toLowerCase().includes(q.toLowerCase())
        return c.phone?.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))
      }))
    } catch {
      setResults([])
    } finally {
      setLoading(false)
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
        <h1 className="text-2xl font-extrabold text-slate-900">{t('takeReading')}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{t('takeReadingDesc')}</p>
      </div>

      {/* ── Search panel ── */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-1 text-sm font-bold text-slate-800">1. {t('searchConsumer')}</p>
        <p className="mb-4 text-xs text-slate-400">{t('searchUsingFollowing')}</p>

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
            {t('meterId') || 'Meter ID'}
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
            {t('consumerId') || 'Consumer ID'}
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
            {t('mobileNumber') || 'Mobile Number'}
          </button>

          {/* Input */}
          <div className="relative w-full sm:min-w-[220px] sm:flex-1">
            <input
              type={searchMode === 'mobile' ? 'tel' : 'text'}
              inputMode={searchMode === 'mobile' ? 'numeric' : 'text'}
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-4 pr-10 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              placeholder={
                searchMode === 'meter' ? t('enterMeterId') :
                searchMode === 'consumer_id' ? t('enterConsumerId') :
                t('enterMobileNumber')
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
            disabled={loading}
            onClick={runSearch}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            {loading ? t('searching') : t('search')}
          </button>
        </div>

        {/* Result status bar */}
        {searched && !loading && (
          <div className={`mt-4 flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-semibold ${
            results.length > 0
              ? 'bg-blue-50 text-blue-700'
              : 'bg-red-50 text-red-600'
          }`}>
            <span className="flex items-center gap-2">
              {results.length > 0 ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <X className="h-4 w-4" />
              )}
              {results.length > 0 ? t('consumerFound') : t('noConsumerFound')}
            </span>
            {results.length > 0 && (
              <span className="text-xs text-blue-600 font-medium">
                {t('resultsCount', { count: results.length })}
              </span>
            )}
          </div>
        )}
        {searched && loading && (
          <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-500">
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('searching')}
            </span>
          </div>
        )}
      </div>

      {/* ── Results ── */}
      {searched && loading && (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}
      {searched && !loading && results.length > 0 && (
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

      {/* ── Empty state when no search or no results ── */}
      {(!searched || (searched && !loading && results.length === 0)) && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-16 text-center shadow-sm">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <Search className="h-7 w-7 text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-slate-500">{t('searchConsumerGetStarted')}</p>
          <p className="mt-1 text-xs text-slate-400">
            {t('searchPromptDesc', { type: searchMode === 'meter' ? t('meterId') : searchMode === 'consumer_id' ? t('consumerId') : t('mobileNumber') })}
          </p>
        </div>
      )}
    </div>
  )
}
