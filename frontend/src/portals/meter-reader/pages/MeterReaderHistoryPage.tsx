import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, Search, Eye, Download, Loader2 } from 'lucide-react'
import { fetchMeterReadings } from '@/modules/meter-reading/services/meterReadingService'
import { StatusBadge } from '@/components/shared'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared'

/* ─── Constants for bill calculation ─────────────────────────────── */
const RATE_PER_UNIT = 8
const VAT_RATE = 0.1
const MIN_CHARGE = 200
const METER_RENT = 50
const SVC_CHARGE = 50

/* ─── Print helper for 80mm centered preview ─────────────────────── */
function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.position = 'static'
  clone.style.left = ''
  clone.style.top = ''
  const w = window.open('', '_blank', 'width=420,height=800')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bill</title>' +
      '<style>' +
      '@page { size: 80mm auto; margin: 0; }' +
      '* { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
      'html, body { height: 100%; display: flex; justify-content: center; align-items: flex-start; margin: 0; padding: 20px; background: #f5f5f5; }' +
      'body { width: 100%; max-width: 100%; }' +
      'body > * { width: 80mm !important; max-width: 80mm !important; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }' +
      '@media print { html, body { background: #fff; padding: 0; } body > * { box-shadow: none; } }' +
      '</style></head>' +
      `<body>${clone.outerHTML}</body></html>`,
  )
  w.document.close()
  setTimeout(() => {
    w.focus()
    w.print()
    w.close()
  }, 400)
}

export default function MeterReaderHistoryPage() {
  const [searchParams] = useSearchParams()
  const consumerFilter = searchParams.get('consumer') ?? ''

  const [tab, setTab] = useState<'synced' | 'pending'>('synced')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState(new Date().toISOString().slice(0, 10))
  const [searchQuery, setSearchQuery] = useState(consumerFilter)
  const [billPreviewData, setBillPreviewData] = useState<BillDocumentData | null>(null)
  const [readings, setReadings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMeterReadings({ per_page: 50 })
      .then((res) => setReadings(res.data ?? []))
      .finally(() => setLoading(false))
  }, [])

  const consumers = readings
    .filter((r, i, a) => a.findIndex((x) => x.consumer_id === r.consumer_id) === i)
    .map((r) => ({
      id: r.consumer_id,
      name: r.consumer?.name ?? `ID ${r.consumer_id}`,
      consumer_code: r.consumer?.consumer_code ?? '',
    }))

  const nameFor = (id: number) => consumers.find((c) => c.id === id)?.name ?? `ID ${id}`
  const codeFor = (id: number) => consumers.find((c) => c.id === id)?.consumer_code ?? ''
  const meterFor = (id: number) => readings.find((r) => r.consumer_id === id)?.meter?.meter_number ?? ''
  const getBillingInfo = (consumerId: number) => ({ outstandingDue: 0, lastReadingDate: null, previousReading: 0 })
  const pending = []

  const filteredSynced = useMemo(() => {
    let items = [...readings]
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter((r) => {
        const name = (consumers.find((c) => c.id === r.consumer_id)?.name ?? '').toLowerCase()
        const code = (consumers.find((c) => c.id === r.consumer_id)?.consumer_code ?? '').toLowerCase()
        const meter = (getMeterByConsumerId(r.consumer_id)?.meter_number ?? '').toLowerCase()
        return name.includes(q) || code.includes(q) || meter.includes(q)
      })
    }
    if (dateFrom) items = items.filter((r) => r.reading_date >= dateFrom)
    if (dateTo) items = items.filter((r) => r.reading_date <= dateTo)
    return items.sort((a, b) => b.reading_date.localeCompare(a.reading_date))
  }, [readings, searchQuery, dateFrom, dateTo, consumers])

  /* ── Generate bill data for a reading ── */
  const generateBillData = (reading: typeof readings[0]): BillDocumentData => {
    const consumer = consumers.find((c) => c.id === reading.consumer_id)
    const meter = getMeterByConsumerId(reading.consumer_id)
    const billing = getBillingInfo(reading.consumer_id)

    const consumption = reading.consumption
    const consumptionCharge = consumption * RATE_PER_UNIT
    const vatTax = Math.round((consumptionCharge + SVC_CHARGE + METER_RENT) * VAT_RATE)
    const currentBill = MIN_CHARGE + consumptionCharge + SVC_CHARGE + METER_RENT + vatTax
    const previousDue = billing?.outstandingDue ?? 0
    const totalPayable = currentBill + previousDue

    return {
      docType: 'water_bill',
      officeName: 'Water Supply Office',
      municipalityName: consumer?.municipality ?? 'Sample Municipality',
      billNumber: `BILL-${reading.id}`,
      billDate: reading.reading_date,
      dueDate: new Date(Date.now() + 15 * 86400_000).toISOString().slice(0, 10),
      consumerId: consumer?.consumer_code ?? '',
      consumerName: consumer?.name ?? '',
      address: consumer?.address ?? '',
      mobile: consumer?.phone ?? '',
      ward: consumer?.ward_number ? `Ward ${consumer.ward_number}` : undefined,
      meterNumber: meter?.meter_number ?? '—',
      meterSize: '15mm',
      previousReading: reading.previous_reading,
      currentReading: reading.current_reading,
      consumedUnits: consumption,
      meterStatus: 'Normal',
      minimumCharge: MIN_CHARGE,
      consumptionCharge,
      serviceCharge: SVC_CHARGE,
      vatTax,
      currentBill,
      previousDue,
      advanceAdjustment: 0,
      totalPayable,
      paymentStatus: 'UNPAID',
      dueAmount: totalPayable,
    }
  }

  /* ── Handle view bill ── */
  const handleViewBill = (reading: typeof readings[0]) => {
    const billData = generateBillData(reading)
    setBillPreviewData(billData)
    setTimeout(() => {
      const el = document.getElementById('history-bill-preview')
      if (el) popupPrint('history-bill-preview')
    }, 100)
  }

  /* ── Handle download/print bill ── */
  const handleDownloadBill = (reading: typeof readings[0]) => {
    const billData = generateBillData(reading)
    setBillPreviewData(billData)
    setTimeout(() => {
      const el = document.getElementById('history-bill-preview')
      if (el) popupPrint('history-bill-preview')
    }, 100)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Reading History</h1>
        <p className="text-sm text-slate-500">View past readings with filters</p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="filter-label">Search Consumer / Meter</label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="form-input w-full pl-9" placeholder="Name, code, or meter number"
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="filter-label">From</label>
            <input type="date" className="form-input mt-1" value={dateFrom} max={dateTo} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div>
            <label className="filter-label">To</label>
            <input type="date" className="form-input mt-1" value={dateTo} min={dateFrom} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['synced', 'pending'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
              tab === t ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}>
            {t === 'synced' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
            {t} ({t === 'synced' ? filteredSynced.length : pending.filter((p) => !p.synced).length})
          </button>
        ))}
      </div>

      {/* Synced Readings */}
      {tab === 'synced' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Consumer</th>
                  <th>Meter No.</th>
                  <th>Previous</th>
                  <th>Current</th>
                  <th>Units</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSynced.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium">{r.reading_date}</td>
                    <td>
                      <Link to={`/meter-reader/consumer/${encodeURIComponent(codeFor(r.consumer_id))}`}
                        className="font-medium text-blue-700 hover:underline">
                        {nameFor(r.consumer_id)}
                      </Link>
                    </td>
                    <td className="font-mono text-xs text-slate-500">{meterFor(r.consumer_id)}</td>
                    <td>{r.previous_reading}</td>
                    <td>{r.current_reading}</td>
                    <td className="font-semibold text-blue-700">{r.consumption}</td>
                    <td className="text-xs text-slate-400 max-w-[120px] truncate">
                      {'remarks' in r ? (r as { remarks?: string }).remarks : '—'}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewBill(r)}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                          title="View Bill"
                        >
                          <Eye className="h-3.5 w-3.5 text-blue-500" />
                          View
                        </button>
                        <button
                          onClick={() => handleDownloadBill(r)}
                          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                          title="Download Bill"
                        >
                          <Download className="h-3.5 w-3.5 text-blue-500" />
                          Print
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filteredSynced.length && (
                  <tr><td colSpan={8} className="py-10 text-center text-sm text-slate-400">No readings found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending */}
      {tab === 'pending' && (
        <div className="space-y-2">
          {pending.filter((p) => !p.synced).map((p) => (
            <div key={p.local_id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                <Clock className="h-6 w-6 text-slate-300" />
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/meter-reader/consumer/${encodeURIComponent(p.consumer_code)}`}
                  className="font-mono text-sm font-bold text-blue-700 hover:underline">
                  {p.consumer_code}
                </Link>
                <p className="mt-0.5 text-sm text-slate-700">
                  {p.previous_reading} &rarr; {p.current_reading}
                  <span className="ml-1 font-semibold text-blue-700">({p.consumption} units)</span>
                </p>
                <p className="text-xs text-slate-400">{p.reading_date}</p>
                <div className="mt-1"><StatusBadge status="pending" /></div>
              </div>
            </div>
          ))}
          {!pending.filter((p) => !p.synced).length && (
            <div className="rounded-xl border border-slate-200 bg-white py-14 text-center shadow-sm">
              <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-500">No pending readings.</p>
            </div>
          )}
        </div>
      )}

      <Link to="/meter-reader/sync" className="block text-center text-sm font-semibold text-blue-600 hover:text-blue-700">
        Open Sync Page &rarr;
      </Link>

      {/* Hidden bill preview for printing */}
      {billPreviewData && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <UnifiedBillDocument
            data={billPreviewData}
            id="history-bill-preview"
            paperWidth="80mm"
          />
        </div>
      )}
    </div>
  )
}
