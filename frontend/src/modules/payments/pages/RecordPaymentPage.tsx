import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Search, User, CheckCircle2,
  Printer, Gauge, CreditCard, Smartphone, AlertTriangle,
} from 'lucide-react'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'

// ── Types ─────────────────────────────────────────────────────────────────────

type SearchType = 'meter' | 'consumer' | 'mobile'
type PayMethod  = 'Cash' | 'eSewa' | 'Khalti' | 'Bank Transfer' | 'Card' | 'Other'
type Step       = 'search' | 'payment' | 'receipt'

interface FoundConsumer {
  id: string
  name: string
  phone: string
  consumer_code: string
  meter_no: string
  meter_size: string
  address: string
  ward: string
  municipality: string
  current_bill: number
  previous_due: number
  advance_balance: number
  bill_number: string
}

// ── Mock consumer lookup ──────────────────────────────────────────────────────

const MOCK_DB: FoundConsumer[] = [
  { id: '1', name: 'Ram Bahadur Thapa',     phone: '9841234567', consumer_code: 'CNS-DEMO001', meter_no: 'MTR-2024-0001', meter_size: '15mm', address: 'Ward 3, Main Road',       ward: 'Ward 3', municipality: 'Sample Municipality', current_bill: 850,  previous_due: 0,   advance_balance: 0, bill_number: 'BILL-2081-0456' },
  { id: '2', name: 'Sita Devi Sharma',      phone: '9812345678', consumer_code: 'CNS-DEMO002', meter_no: 'MTR-2023-0042', meter_size: '15mm', address: 'Ward 2, Lakeside Road',   ward: 'Ward 2', municipality: 'Sample Municipality', current_bill: 1250, previous_due: 0,   advance_balance: 0, bill_number: 'BILL-2081-0501' },
  { id: '3', name: 'Krishna General Store', phone: '9851023456', consumer_code: 'CNS-WARD4-108', meter_no: 'MTR-2022-0118', meter_size: '20mm', address: 'Ward 4, Market Chowk',    ward: 'Ward 4', municipality: 'Sample Municipality', current_bill: 3350, previous_due: 0,   advance_balance: 0, bill_number: 'BILL-2081-0601' },
  { id: '4', name: 'Gita Kumari Rai',       phone: '9800112233', consumer_code: 'CNS-WARD1-022', meter_no: 'MTR-2024-0008', meter_size: '15mm', address: 'Ward 1, Hillside Tole',   ward: 'Ward 1', municipality: 'Sample Municipality', current_bill: 800,  previous_due: 0,   advance_balance: 0, bill_number: 'BILL-2081-0701' },
  { id: '5', name: 'Bishnu Kumar Karki',    phone: '9851098765', consumer_code: 'CNS-WARD3-045', meter_no: 'MTR-2023-0065', meter_size: '15mm', address: 'Ward 3, Shanti Nagar',    ward: 'Ward 3', municipality: 'Sample Municipality', current_bill: 2050, previous_due: 0,   advance_balance: 0, bill_number: 'BILL-2081-0801' },
]

function findConsumer(type: SearchType, q: string): FoundConsumer | null {
  const query = q.trim().toLowerCase()
  if (!query) return null
  return MOCK_DB.find((c) => {
    if (type === 'meter')    return c.meter_no.toLowerCase().includes(query)
    if (type === 'consumer') return c.consumer_code.toLowerCase().includes(query)
    if (type === 'mobile')   return c.phone.includes(query)
    return false
  }) ?? null
}

// ── Print helper ──────────────────────────────────────────────────────────────

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const w = window.open('', '_blank', 'width=440,height=860')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt</title>' +
    '<style>@page{size:80mm auto;margin:0}*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}html,body{background:#f5f5f5;display:flex;justify-content:center;padding:20px}body>*{background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12)}@media print{html,body{background:#fff;padding:0}body>*{box-shadow:none}}</style>' +
    `</head><body>${el.outerHTML}</body></html>`
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

// ── Search type config ────────────────────────────────────────────────────────

const SEARCH_TYPES: { key: SearchType; label: string; icon: React.ReactNode; placeholder: string }[] = [
  { key: 'meter',    label: 'Meter ID',      icon: <Gauge className="h-4 w-4" />,      placeholder: 'e.g. MTR-2024-0001' },
  { key: 'consumer', label: 'Consumer ID',   icon: <CreditCard className="h-4 w-4" />, placeholder: 'e.g. CNS-DEMO001'   },
  { key: 'mobile',   label: 'Mobile Number', icon: <Smartphone className="h-4 w-4" />, placeholder: 'e.g. 9841234567'    },
]

const PAYMENT_METHODS: PayMethod[] = ['Cash', 'eSewa', 'Khalti', 'Bank Transfer', 'Card', 'Other']
const QUICK_AMOUNTS = [500, 1000, 2000]
const ONLINE_METHODS: PayMethod[] = ['eSewa', 'Khalti', 'Bank Transfer', 'Card']


// ── Step 1: Search ────────────────────────────────────────────────────────────

function SearchStep({ onFound }: { onFound: (c: FoundConsumer) => void }) {
  const [searchType, setSearchType] = useState<SearchType>('meter')
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)

  const placeholder = SEARCH_TYPES.find(s => s.key === searchType)?.placeholder ?? ''

  const handleSearch = () => {
    setError(null)
    const result = findConsumer(searchType, query)
    setSearched(true)
    if (result) {
      onFound(result)
    } else {
      setError(`No consumer found for this ${SEARCH_TYPES.find(s => s.key === searchType)?.label}.`)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Search panel */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
          <p className="text-sm font-bold text-slate-800">Search Consumer</p>
          <p className="text-xs text-slate-400 mt-0.5">Search using any of the following</p>
        </div>
        <div className="px-5 py-4 space-y-3">
          {/* Type buttons + input + search */}
          <div className="flex flex-wrap items-center gap-2">
            {SEARCH_TYPES.map((t) => {
              const active = searchType === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => { setSearchType(t.key); setQuery(''); setError(null); setSearched(false) }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                    active ? 'border-green-600 bg-white text-green-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              )
            })}

            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setError(null); setSearched(false) }}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={placeholder}
              className="h-10 flex-1 min-w-[180px] rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
            />

            <button
              type="button"
              onClick={handleSearch}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <Search className="h-4 w-4" /> Search
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}
        </div>
      </div>

      {/* Empty state */}
      {!searched && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm py-16 text-center">
          <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-full bg-slate-100 mb-4">
            <Search className="h-7 w-7 text-slate-300" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Search for a consumer to get started</p>
          <p className="text-xs text-slate-400 mt-1">
            Enter a {SEARCH_TYPES.find(s => s.key === searchType)?.label} above and press Search
          </p>
        </div>
      )}
    </div>
  )
}


// ── Step 2: Payment form ──────────────────────────────────────────────────────

function PaymentStep({
  consumer,
  onBack,
  onDone,
}: {
  consumer: FoundConsumer
  onBack: () => void
  onDone: (doc: BillDocumentData) => void
}) {
  const totalPayable = consumer.current_bill + consumer.previous_due - consumer.advance_balance

  const [amount, setAmount] = useState(String(totalPayable))
  const [method, setMethod] = useState<PayMethod>('Cash')
  const [txnId, setTxnId] = useState('')

  const paid      = parseFloat(amount) || 0
  const remaining = Math.max(totalPayable - paid, 0)
  const advance   = Math.max(paid - totalPayable, 0)
  const status    = paid === 0 ? 'UNPAID' : paid >= totalPayable ? 'PAID' : 'PARTIAL'
  const statusColor = status === 'PAID' ? 'text-green-600' : status === 'PARTIAL' ? 'text-amber-600' : 'text-red-500'
  const isOnline  = (ONLINE_METHODS as string[]).includes(method)

  const buildDoc = (): BillDocumentData => {
    const now  = new Date()
    const fmt  = (d: Date) => `${String(d.getDate()).padStart(2,'0')}-${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]}-${d.getFullYear()}`
    return {
      docType: 'payment_receipt',
      officeName: 'Water Supply Office',
      municipalityName: consumer.municipality,
      receiptNumber: `RCT-${Date.now().toString(36).toUpperCase().slice(-10)}`,
      billNumber: consumer.bill_number,
      receiptDate: now.toISOString().slice(0, 10),
      receiptTime: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase(),
      consumerId: consumer.consumer_code,
      consumerName: consumer.name,
      address: consumer.address,
      mobile: consumer.phone,
      ward: consumer.ward,
      meterNumber: consumer.meter_no,
      meterSize: consumer.meter_size,
      currentBill: consumer.current_bill,
      previousDue: consumer.previous_due,
      advanceAdjustment: consumer.advance_balance,
      totalPayable,
      paymentStatus: status as 'PAID' | 'PARTIAL' | 'UNPAID',
      paymentMethod: method,
      amountPaid: paid,
      dueAmount: remaining,
      advanceAmount: advance,
      collectedBy: 'Admin',
      transactionId: txnId.trim() || `TXN-${Date.now().toString(36).toUpperCase().slice(-8)}`,
      collectionDate: fmt(now),
      collectionTime: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase(),
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-10">
      {/* Consumer Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <User className="h-3.5 w-3.5 text-emerald-500" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Consumer Information</span>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {[
            ['Consumer Name', consumer.name],
            ['Consumer ID',   consumer.consumer_code],
            ['Meter No',      consumer.meter_no],
            ['Mobile No',     consumer.phone],
            ['Address',       consumer.address],
          ].map(([l, v]) => (
            <div key={l} className="flex items-center justify-between py-3">
              <span className="text-sm text-slate-500">{l}</span>
              <span className="text-sm font-semibold text-slate-800">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bill Details */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Bill Details</span>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {[
            ['Current Bill',    consumer.current_bill],
            ['Previous Due',    consumer.previous_due],
            ['Advance Balance', consumer.advance_balance],
          ].map(([l, v]) => (
            <div key={String(l)} className="flex items-center justify-between py-3">
              <span className="text-sm text-slate-500">{l}</span>
              <span className="text-sm font-semibold text-slate-700">Rs. {Number(v).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-4">
            <span className="text-sm font-extrabold uppercase tracking-wide text-slate-900">Total Payable</span>
            <span className="text-base font-extrabold text-green-600">Rs. {totalPayable.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Payment Amount */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-green-500">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Payment Amount</span>
        </div>
        <div className="px-5 py-4 space-y-3">
          <label className="block text-xs font-medium text-slate-600">Amount Received</label>
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-14 w-full rounded-xl border border-slate-200 bg-white px-4 text-2xl font-bold text-slate-900 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAmount(String(totalPayable))}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                parseFloat(amount) === totalPayable ? 'border-green-500 text-green-700' : 'border-slate-200 text-slate-600 hover:border-green-400'
              }`}
            >
              Full Amount
            </button>
            {QUICK_AMOUNTS.map((a) => (
              <button key={a} type="button" onClick={() => setAmount(String(a))}
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50">
                {a.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Payment Method</span>
        </div>
        <div className="grid grid-cols-3 gap-3 px-5 py-4">
          {PAYMENT_METHODS.map((m) => {
            const active = method === m
            return (
              <button key={m} type="button" onClick={() => { setMethod(m); setTxnId('') }}
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  active ? 'border-green-400 bg-green-50 text-green-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}>
                <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${active ? 'border-green-500' : 'border-slate-300'}`}>
                  {active && <span className="h-2 w-2 rounded-full bg-green-500" />}
                </span>
                {m}
              </button>
            )
          })}
        </div>
        {isOnline && (
          <div className="border-t border-slate-100 px-5 py-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Transaction ID
              <span className="ml-1 text-xs font-normal text-slate-400">(required for {method})</span>
            </label>
            <input
              type="text"
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              placeholder={`e.g. ${method === 'eSewa' ? 'ESW-123456' : method === 'Khalti' ? 'KHT-789012' : 'TXN-001234'}`}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 placeholder:text-slate-400"
            />
          </div>
        )}
      </div>

      {/* Auto Calculation */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Auto Calculation</span>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {[
            { l: 'Total Payable',  v: `Rs. ${totalPayable.toFixed(2)}`, c: 'text-slate-700'                              },
            { l: 'Amount Paid',    v: `Rs. ${paid.toFixed(2)}`,          c: 'text-slate-700'                              },
            { l: 'Remaining Due',  v: `Rs. ${remaining.toFixed(2)}`,     c: remaining > 0 ? 'text-amber-600' : 'text-slate-700' },
            { l: 'Advance Amount', v: `Rs. ${advance.toFixed(2)}`,       c: 'text-slate-700'                              },
          ].map(({ l, v, c }) => (
            <div key={l} className="flex items-center justify-between py-3">
              <span className={`text-sm ${l === 'Remaining Due' && remaining > 0 ? 'font-semibold text-amber-600' : 'text-slate-500'}`}>{l}</span>
              <span className={`text-sm font-semibold ${c}`}>{v}</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-4">
            <span className="text-sm font-bold text-slate-800">Payment Status</span>
            <span className={`text-base font-extrabold tracking-wide ${statusColor}`}>{status}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack}
          className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          ← Back
        </button>
        <button type="button" disabled={paid === 0} onClick={() => onDone(buildDoc())}
          className="flex-1 rounded-xl border border-green-600 bg-white py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:opacity-50">
          Save Payment
        </button>
        <button type="button" disabled={paid === 0} onClick={() => { const d = buildDoc(); onDone(d); setTimeout(() => popupPrint('record-receipt-doc'), 300) }}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:opacity-50">
          <Printer className="h-4 w-4" /> Save & Print Receipt
        </button>
      </div>
    </div>
  )
}


// ── Step 3: Receipt ───────────────────────────────────────────────────────────

function ReceiptStep({
  consumer,
  doc,
  onNext,
}: {
  consumer: FoundConsumer
  doc: BillDocumentData
  onNext: () => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Payment Receipt</h2>
          <p className="text-xs text-slate-400">{consumer.name} · {doc.receiptNumber}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => popupPrint('record-receipt-doc')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <Printer className="h-4 w-4" /> Print
          </button>
          <button type="button" onClick={onNext}
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700">
            <CheckCircle2 className="h-4 w-4" /> Done
          </button>
        </div>
      </div>

      <div className="text-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">80mm Thermal Receipt Preview</span>
      </div>

      <div className="flex justify-center pb-8">
        <div style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)', background: '#fff' }}>
          <UnifiedBillDocument data={doc} id="record-receipt-doc" paperWidth="80mm" />
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function RecordPaymentPage() {
  const navigate = useNavigate()

  const [step, setStep]             = useState<Step>('search')
  const [consumer, setConsumer]     = useState<FoundConsumer | null>(null)
  const [receiptDoc, setReceiptDoc] = useState<BillDocumentData | null>(null)

  const handleFound = (c: FoundConsumer) => {
    setConsumer(c)
    setStep('payment')
  }

  const handleDone = (doc: BillDocumentData) => {
    setReceiptDoc(doc)
    setStep('receipt')
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <button type="button"
          onClick={() => { if (step === 'search') navigate('/payments'); else if (step === 'payment') setStep('search'); else setStep('payment') }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Record Payment</h1>
          <p className="text-xs text-slate-400">
            {step === 'search'  ? 'Search for a consumer'                    :
             step === 'payment' ? `Collecting payment · ${consumer?.name}`   :
             'Payment complete'}
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0 rounded-xl border border-slate-200 bg-white px-6 py-3.5 shadow-sm">
        {(['search', 'payment', 'receipt'] as Step[]).map((s, i) => {
          const done   = ['search', 'payment', 'receipt'].indexOf(step) > i
          const active = step === s
          const labels = ['Search Consumer', 'Collect Payment', 'Receipt']
          return (
            <div key={s} className="flex items-center flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                  done ? 'bg-emerald-500 text-white' : active ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </div>
                <span className={`text-xs font-semibold truncate ${active ? 'text-slate-900' : 'text-slate-400'}`}>{labels[i]}</span>
              </div>
              {i < 2 && <div className="mx-3 flex-1 h-px bg-slate-200" />}
            </div>
          )
        })}
      </div>

      {/* Step content */}
      {step === 'search'  && <SearchStep onFound={handleFound} />}
      {step === 'payment' && consumer && (
        <PaymentStep
          consumer={consumer}
          onBack={() => setStep('search')}
          onDone={handleDone}
        />
      )}
      {step === 'receipt' && consumer && receiptDoc && (
        <ReceiptStep
          consumer={consumer}
          doc={receiptDoc}
          onNext={() => navigate('/payments')}
        />
      )}
    </div>
  )
}
