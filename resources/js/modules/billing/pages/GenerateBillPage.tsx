import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Printer, Search, Loader2 } from 'lucide-react'
import { useT } from '@/i18n'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'
import { fetchConsumer, searchConsumers } from '@/modules/consumers/services/consumerService'
import type { Consumer, ConsumerDetail, Meter } from '@/types'

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.position = 'static'
  clone.style.left = ''
  clone.style.top = ''
  const w = window.open('', '_blank', 'width=440,height=900')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Water Bill</title>' +
    '<style>@page{size:80mm auto;margin:0}*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}html,body{background:#f5f5f5;display:flex;justify-content:center;padding:20px}body>*{background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12)}@media print{html,body{background:#fff;padding:0}body>*{box-shadow:none}}</style>' +
    `</head><body>${clone.outerHTML}</body></html>`
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

const fmt = (d: Date) => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${String(d.getDate()).padStart(2,'0')}-${months[d.getMonth()]}-${d.getFullYear()}`
}

function buildBill(consumer: ConsumerDetail, meter?: Meter): BillDocumentData {
  const now = new Date()
  const due = new Date(now)
  due.setDate(due.getDate() + 20)

  const lastBill = consumer.bills?.[0]

  return {
    docType: 'water_bill',
    officeName: 'Water Supply Office',
    municipalityName: 'Sample Municipality',
    billNumber: `BILL-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    billDate: fmt(now),
    dueDate: fmt(due),
    consumerId: consumer.consumer_code,
    consumerName: consumer.name,
    address: consumer.area_name || consumer.municipality || '',
    mobile: consumer.phone || '',
    ward: consumer.ward_name || (consumer.ward_no ? `Ward ${consumer.ward_no}` : ''),
    meterNumber: meter?.meter_number || lastBill?.bill_number || '—',
    meterSize: meter?.meter_type || '—',
    previousReading: lastBill?.current_reading ?? 0,
    currentReading: 0,
    consumedUnits: 0,
    meterStatus: meter?.status?.replace(/_/g, ' ') || 'NORMAL',
    minimumCharge: 0,
    consumptionCharge: 0,
    serviceCharge: 0,
    vatTax: 0,
    currentBill: 0,
    previousDue: Math.max(0, (consumer.total_billed ?? 0) - (consumer.total_paid ?? 0)),
    advanceAdjustment: Math.max(0, (consumer.total_paid ?? 0) - (consumer.total_billed ?? 0)),
    totalPayable: 0,
    paymentStatus: 'UNPAID',
    dueAmount: 0,
  }
}

export default function GenerateBillPage() {
  const t = useT()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const consumerIdParam = searchParams.get('consumerId')

  const [consumer, setConsumer] = useState<ConsumerDetail | null>(null)
  const [loading, setLoading] = useState(!!consumerIdParam)
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<Consumer[]>([])
  const [searching, setSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    if (!consumerIdParam) return
    setLoading(true)
    fetchConsumer(Number(consumerIdParam))
      .then(setConsumer)
      .catch(() => setConsumer(null))
      .finally(() => setLoading(false))
  }, [consumerIdParam])

  const handleSearch = async () => {
    const q = searchQuery.trim()
    if (!q) return
    setSearching(true)
    setShowResults(true)
    try {
      const data = await searchConsumers(q)
      setResults(data)
    } catch {
      setResults([])
    }
    setSearching(false)
  }

  const selectConsumer = async (c: Consumer) => {
    setLoading(true)
    setShowResults(false)
    setSearchQuery('')
    try {
      const detail = await fetchConsumer(c.id)
      setConsumer(detail)
    } catch {
      setConsumer(null)
    }
    setLoading(false)
  }

  const meter = consumer?.meters?.[0]
  const bill = consumer ? buildBill(consumer, meter) : null

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (!consumer) {
    return (
      <div className="mx-auto max-w-lg space-y-6 py-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/billing')} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-xl font-bold text-slate-900">{t('generateBill')}</h1>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('searchConsumer')}</label>
          <div className="flex gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={t('searchConsumerPlaceholder')}
              className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <button onClick={handleSearch} disabled={searching} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60">
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {t('search')}
            </button>
          </div>

          {showResults && results.length === 0 && !searching && (
            <p className="mt-3 text-sm text-slate-400">{t('noResults')}</p>
          )}
          {results.length > 0 && (
            <div className="mt-3 space-y-1">
              {results.map((c) => (
                <button key={c.id} onClick={() => selectConsumer(c)} className="flex w-full items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5 text-left text-sm transition hover:bg-slate-50">
                  <span className="font-medium text-slate-800">{c.name}</span>
                  <span className="font-mono text-xs text-slate-400">{c.consumer_code}</span>
                  <span className="ml-auto text-xs text-slate-400">{c.phone}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/billing')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('waterBill')}</h1>
            <p className="text-xs text-slate-400">
              {bill!.consumerName} · {bill!.billNumber}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => popupPrint('generated-bill-doc')} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <Printer className="h-4 w-4" /> Print
          </button>
          <button onClick={() => navigate('/billing')} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            Next →
          </button>
        </div>
      </div>

      <div className="text-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          80mm Thermal Receipt Preview
        </span>
      </div>

      <div className="flex justify-center pb-8">
        <div style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)', background: '#fff' }}>
          <UnifiedBillDocument data={bill!} id="generated-bill-doc" paperWidth="80mm" />
        </div>
      </div>
    </div>
  )
}
