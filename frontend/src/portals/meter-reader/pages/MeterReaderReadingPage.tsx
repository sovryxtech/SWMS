/**
 * MeterReaderReadingPage — 4-step inline workflow
 * Step 1: Take Reading
 * Step 2: Bill Preview → YES/NO payment
 *   NO  → Print Water Bill → Next Consumer
 *   YES → Step 3: Collect Payment → Step 4: Receipt → Print → Next Consumer
 *
 * Print strategy: open a dedicated window with ONLY the print HTML so
 * the dashboard layout never appears on the printout.
 */

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, User, Phone, MapPin, Gauge, Calendar,
  CheckCircle2, AlertTriangle, Lock, XCircle, AlertOctagon,
  Save, ShieldAlert, Wifi, WifiOff, MessageSquare, Pencil,
  MoreVertical, Printer, ChevronRight, Banknote, QrCode,
  Smartphone, CreditCard,
} from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  getConsumerByCode, getMeterByConsumerId, getPreviousReadingValue,
  getBillingInfo, saveFieldReading, getAverageConsumption,
} from '@/mocks/meterReaderStore'
import { payMockBill } from '@/mocks/mockData'
import { formatDisplayDate, formatDisplayTime } from '../utils/thermalPrint'
import type { PendingFieldReading } from '@/mocks/meterReaderStore'
import type { Payment } from '@/types'

/* ─── constants ─────────────────────────────────────────────────── */
const RATE_PER_UNIT = 8
const VAT_RATE      = 0.10
const MIN_CHARGE    = 200
const METER_RENT    = 50
const SVC_CHARGE    = 50

const METER_STATUSES = [
  { value: 'Normal',         icon: () => <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 shadow-sm"><CheckCircle2 className="h-5 w-5 text-white" /></span> },
  { value: 'Locked',         icon: () => <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 shadow-sm"><Lock className="h-5 w-5 text-white" /></span> },
  { value: 'Damaged',        icon: () => <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-red-300 bg-red-50 shadow-sm"><XCircle className="h-5 w-5 text-red-500" /></span> },
  { value: 'Not Accessible', icon: () => <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 shadow-sm"><AlertOctagon className="h-5 w-5 text-white" /></span> },
  { value: 'Faulty',         icon: () => <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 shadow-sm"><AlertTriangle className="h-5 w-5 text-white" /></span> },
]

const PAYMENT_METHODS = [
  { id: 'CASH',   label: 'Cash',     icon: Banknote },
  { id: 'QR',     label: 'QR Pay',   icon: QrCode },
  { id: 'ESEWA',  label: 'eSewa',    icon: Smartphone },
  { id: 'KHALTI', label: 'Khalti',   icon: Smartphone },
  { id: 'BANK',   label: 'Bank',     icon: CreditCard },
]

type Step = 'reading' | 'bill' | 'payment' | 'receipt'
type ReadingAlert = 'high' | 'leak' | null

/* ─── dedicated print window helper ─────────────────────────────── */
function printHtml(html: string) {
  const w = window.open('', '_blank', 'width=500,height=700')
  if (!w) return
  w.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8"/>
    <title>Print</title>
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family:'Courier New',monospace; font-size:11px; color:#000; background:#fff; padding:12px; }
      .center { text-align:center; }
      .bold   { font-weight:bold; }
      .row    { display:flex; justify-content:space-between; line-height:1.8; }
      .sec-hdr{ text-align:center; font-weight:bold; font-size:11px;
                border-top:1px dashed #000; border-bottom:1px dashed #000;
                margin:4px 0; padding:2px 0; background:#f0f0f0; }
      .dash   { border:none; border-top:1px dashed #000; margin:4px 0; }
      .red    { color:red; }
      .green  { color:green; }
      .big    { font-size:13px; font-weight:bold; }
      @media print { body { padding:4px; } }
    </style>
  </head><body>${html}</body></html>`)
  w.document.close()
  w.focus()
  setTimeout(() => { w.print(); w.close() }, 300)
}

/* ─── bill / receipt HTML builders ──────────────────────────────── */
interface BillData {
  billNumber: string; billDate: string; dueDate: string
  consumerId: string; consumerName: string; address: string; mobile: string
  meterNumber: string
  prevReading: number; curReading: number; consumption: number; meterStatus: string
  minCharge: number; consumptionCharge: number; svcCharge: number; vatTax: number
  currentBill: number; previousDue: number; totalPayable: number
}

interface ReceiptData {
  receiptNumber: string; billNumber: string; date: string; time: string
  consumerId: string; consumerName: string; address: string; mobile: string
  meterNumber: string
  prevReading: number; curReading: number; consumption: number; meterStatus: string
  currentBill: number; previousDue: number; totalPayable: number
  paymentMethod: string; amountPaid: number; dueAmount: number; advanceAmount: number
  collectedBy: string; transactionId: string
}

function row(label: string, value: string, bold = false) {
  return `<div class="row${bold ? ' bold' : ''}"><span>${label}</span><span>${value}</span></div>`
}
function dash() { return '<hr class="dash"/>' }
function sec(title: string) { return `<div class="sec-hdr">${title}</div>` }
function center(text: string, cls = '') { return `<div class="center ${cls}">${text}</div>` }

function buildWaterBillHtml(d: BillData): string {
  return `
    ${center('WATER SUPPLY OFFICE', 'big')}
    ${center('WATER BILL')}
    ${dash()}
    ${row('Bill No',   d.billNumber)}
    ${row('Bill Date', d.billDate)}
    ${row('Due Date',  d.dueDate)}
    ${dash()}
    ${row('Consumer ID',   d.consumerId)}
    ${row('Consumer Name', d.consumerName)}
    ${row('Address',       d.address)}
    ${row('Mobile No',     d.mobile)}
    ${dash()}
    ${row('Meter No',   d.meterNumber)}
    ${row('Meter Size', '15 mm')}
    ${sec('READING DETAILS')}
    ${row('Previous Reading', String(d.prevReading))}
    ${row('Current Reading',  String(d.curReading))}
    ${row('Consumed Unit',    String(d.consumption))}
    ${row('Meter Status',     d.meterStatus.toUpperCase())}
    ${sec('BILL DETAILS')}
    ${row('Minimum Charge',     `Rs. ${d.minCharge.toFixed(2)}`)}
    ${row('Consumption Charge', `Rs. ${d.consumptionCharge.toFixed(2)}`)}
    ${row('Service Charge',     `Rs. ${d.svcCharge.toFixed(2)}`)}
    ${row('VAT / Tax',          `Rs. ${d.vatTax.toFixed(2)}`)}
    ${dash()}
    ${row('Current Bill',       `Rs. ${d.currentBill.toFixed(2)}`, true)}
    ${row('Previous Due',       `Rs. ${d.previousDue.toFixed(2)}`)}
    ${row('Advance Adjustment', `Rs. 0.00`)}
    ${dash()}
    ${row('TOTAL PAYABLE', `Rs. ${d.totalPayable.toFixed(2)}`, true)}
    ${sec('PAYMENT STATUS')}
    ${center('<span class="red bold" style="font-size:13px">UNPAID</span>')}
    ${row('Due Amount', `Rs. ${d.totalPayable.toFixed(2)}`)}
    ${dash()}
    <div style="font-size:10px;margin-top:4px">Please pay before due date.</div>
    <div style="font-size:10px">Thank you for your timely payment.</div>
    ${dash()}
    ${center('THANK YOU', 'bold')}
    ${center('Keep This Bill For Future Reference', '')}
  `
}

function buildReceiptHtml(d: ReceiptData): string {
  return `
    ${center('WATER SUPPLY OFFICE', 'big')}
    ${center('READING & PAYMENT RECEIPT')}
    ${dash()}
    ${row('Receipt No', d.receiptNumber)}
    ${row('Bill No',    d.billNumber)}
    ${row('Date',       d.date)}
    ${row('Time',       d.time)}
    ${dash()}
    ${row('Consumer ID',   d.consumerId)}
    ${row('Consumer Name', d.consumerName)}
    ${row('Address',       d.address)}
    ${row('Mobile No',     d.mobile)}
    ${row('Meter No',      d.meterNumber)}
    ${row('Meter Size',    '15 mm')}
    ${sec('READING DETAILS')}
    ${row('Previous Reading', String(d.prevReading))}
    ${row('Current Reading',  String(d.curReading))}
    ${row('Consumed Unit',    String(d.consumption))}
    ${row('Meter Status',     d.meterStatus.toUpperCase())}
    ${sec('BILL DETAILS')}
    ${row('Current Bill',  `Rs. ${d.currentBill.toFixed(2)}`)}
    ${row('Previous Due',  `Rs. ${d.previousDue.toFixed(2)}`)}
    ${dash()}
    ${row('TOTAL PAYABLE', `Rs. ${d.totalPayable.toFixed(2)}`, true)}
    ${sec('PAYMENT DETAILS')}
    ${row('Payment Method', d.paymentMethod)}
    ${row('Amount Paid',    `Rs. ${d.amountPaid.toFixed(2)}`)}
    ${row('Due Amount',     `Rs. ${d.dueAmount.toFixed(2)}`)}
    ${row('Advance Amount', `Rs. ${d.advanceAmount.toFixed(2)}`)}
    ${sec('PAYMENT STATUS')}
    ${center('<span class="green bold" style="font-size:13px">PAID</span>')}
    ${dash()}
    ${row('Collected By',   d.collectedBy)}
    ${row('Transaction ID', d.transactionId)}
    ${dash()}
    ${center('THANK YOU', 'bold')}
    ${center('Please Keep This Receipt Safe')}
  `
}

/* ─── step progress bar ──────────────────────────────────────────── */
const STEPS: Step[] = ['reading', 'bill', 'payment', 'receipt']
const STEP_LABELS   = ['Reading', 'Bill', 'Payment', 'Receipt']

function StepBar({ current }: { current: Step }) {
  const idx = STEPS.indexOf(current)
  return (
    <div className="flex items-center px-4 py-3 bg-[#1a4fba] gap-1">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center flex-1 min-w-0">
          <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition ${
            i < idx  ? 'bg-emerald-400 text-white' :
            i === idx ? 'bg-white text-[#1a4fba]' : 'bg-white/20 text-white/50'
          }`}>
            {i < idx ? '✓' : i + 1}
          </div>
          <span className={`ml-1 text-[10px] font-semibold truncate ${i === idx ? 'text-white' : 'text-white/40'}`}>
            {STEP_LABELS[i]}
          </span>
          {i < STEPS.length - 1 && (
            <div className={`flex-1 h-px mx-2 ${i < idx ? 'bg-emerald-400' : 'bg-white/20'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

/* ─── shared header ──────────────────────────────────────────────── */
function Header({ online, step, onBack }: { online: boolean; step: Step; onBack: () => void }) {
  return (
    <div className="rounded-xl bg-[#1a4fba] overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold text-white">Take Reading</h1>
        </div>
        <div className="flex items-center gap-2">
          {online
            ? <><Wifi className="h-3.5 w-3.5 text-emerald-300" /><span className="text-xs font-medium text-emerald-300">Online</span></>
            : <><WifiOff className="h-3.5 w-3.5 text-red-300" /><span className="text-xs font-medium text-red-300">Offline</span></>
          }
          <button className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 hover:bg-white/20 transition">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </div>
      <StepBar current={step} />
    </div>
  )
}

/* ─── consumer card ──────────────────────────────────────────────── */
function ConsumerCard({
  consumer, meter, billing, prevReading,
}: {
  consumer: NonNullable<ReturnType<typeof getConsumerByCode>>
  meter: ReturnType<typeof getMeterByConsumerId>
  billing: ReturnType<typeof getBillingInfo>
  prevReading: number
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start gap-4 p-4 sm:p-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100">
          <User className="h-8 w-8 text-blue-300" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-slate-900">{consumer.name}</p>
          <p className="text-sm"><span className="text-slate-500">Consumer ID: </span><span className="font-semibold text-blue-600">{consumer.consumer_code}</span></p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3 w-3 shrink-0" />{consumer.address}
          </p>
        </div>
        <a href={`tel:${consumer.phone}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition">
          <Phone className="h-3.5 w-3.5 text-blue-500" />Call
        </a>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-100 divide-x divide-slate-100">
        {([
          { icon: Gauge,    label: 'Meter No.',    value: meter?.meter_number ?? '—',                  },
          { icon: Gauge,    label: 'Meter Size',   value: '15 mm',                                     },
          { icon: Calendar, label: 'Last Reading', value: String(prevReading), sub: billing?.lastReadingDate ?? '—', blue: true },
          { icon: null,     label: 'Due Amount',   value: `Rs. ${(billing?.outstandingDue ?? 0).toLocaleString()}`, red: true },
        ] as const).map((c, i) => (
          <div key={c.label} className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-2.5 px-3 py-3 ${i < 3 ? 'border-r border-slate-100' : ''} col-span-1`}>
            {c.icon && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50"><c.icon className="h-4 w-4 text-blue-500" /></div>}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-slate-400">{c.label}</p>
              <p className={`text-xs font-bold truncate ${'blue' in c && c.blue ? 'text-blue-600' : 'red' in c && c.red ? 'text-red-500' : 'text-slate-800'}`}>{c.value}</p>
              {'sub' in c && c.sub && <p className="text-[10px] text-slate-400">{c.sub}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════════════════════════ */
export default function MeterReaderReadingPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const online   = useOnlineStatus()

  const consumer = code ? getConsumerByCode(decodeURIComponent(code)) : undefined
  const meter    = consumer ? getMeterByConsumerId(consumer.id) : undefined
  const billing  = consumer ? getBillingInfo(consumer.id) : null

  // Capture previousReading ONCE at component mount — before any saving
  const [prevReading] = useState(() => consumer ? getPreviousReadingValue(consumer.id) : 0)

  const [step, setStep] = useState<Step>('reading')

  /* step 1 */
  const [curReadingStr,  setCurReadingStr]  = useState('')
  const [meterStatus,    setMeterStatus]    = useState('Normal')
  const [remarks,        setRemarks]        = useState('')
  const [showRemarks,    setShowRemarks]    = useState(false)
  const [readingLoading, setReadingLoading] = useState(false)
  const [readingError,   setReadingError]   = useState<string | null>(null)
  const [savedReading,   setSavedReading]   = useState<PendingFieldReading | null>(null)

  /* step 3 */
  const [payMethod,  setPayMethod]  = useState('CASH')
  const [payAmtStr,  setPayAmtStr]  = useState('')
  const [txnId,      setTxnId]      = useState('')
  const [payLoading, setPayLoading] = useState(false)
  const [payError,   setPayError]   = useState<string | null>(null)
  const [payment,    setPayment]    = useState<Payment | null>(null)

  /* ── derived values ── */
  const curReading   = Number(curReadingStr)
  const consumption  = curReadingStr !== '' && !Number.isNaN(curReading)
    ? Math.max(0, curReading - prevReading) : 0
  const avg          = consumer ? getAverageConsumption(consumer.id) : 0

  const readingAlert: ReadingAlert =
    consumption === 0 ? null
    : consumption > avg * 3 ? 'leak'
    : consumption > avg * 1.5 ? 'high'
    : null

  const consumptionCharge = consumption * RATE_PER_UNIT
  const vatTax            = Math.round((consumptionCharge + SVC_CHARGE + METER_RENT) * VAT_RATE)
  const currentBill       = MIN_CHARGE + consumptionCharge + SVC_CHARGE + METER_RENT + vatTax
  const previousDue       = billing?.outstandingDue ?? 0
  const totalPayable      = currentBill + previousDue
  const numPay            = Number(payAmtStr) || 0
  const dueAmount         = Math.max(0, totalPayable - numPay)
  const advanceAmount     = Math.max(0, numPay - totalPayable)

  /* ── print helpers ── */
  const printWaterBill = () => {
    if (!consumer || !meter || !savedReading) return
    const today = new Date().toISOString().slice(0, 10)
    const due   = new Date(Date.now() + 15 * 86400_000).toISOString().slice(0, 10)
    const d: BillData = {
      billNumber: savedReading.bill_number ?? `BILL-${Date.now()}`,
      billDate:   formatDisplayDate(today),
      dueDate:    formatDisplayDate(due),
      consumerId:      consumer.consumer_code,
      consumerName:    consumer.name,
      address:         consumer.address ?? '',
      mobile:          consumer.phone ?? '',
      meterNumber:     meter.meter_number,
      prevReading,
      curReading,
      consumption,
      meterStatus,
      minCharge:          MIN_CHARGE,
      consumptionCharge,
      svcCharge:          SVC_CHARGE,
      vatTax,
      currentBill,
      previousDue,
      totalPayable,
    }
    printHtml(buildWaterBillHtml(d))
  }

  const printReceipt = () => {
    if (!consumer || !meter || !payment || !savedReading) return
    const now = new Date().toISOString()
    const d: ReceiptData = {
      receiptNumber:  payment.receipt_number,
      billNumber:     savedReading.bill_number ?? '—',
      date:           formatDisplayDate(now),
      time:           formatDisplayTime(now),
      consumerId:     consumer.consumer_code,
      consumerName:   consumer.name,
      address:        consumer.address ?? '',
      mobile:         consumer.phone ?? '',
      meterNumber:    meter.meter_number,
      prevReading,
      curReading,
      consumption,
      meterStatus,
      currentBill,
      previousDue,
      totalPayable,
      paymentMethod:  payMethod,
      amountPaid:     numPay,
      dueAmount,
      advanceAmount,
      collectedBy:    'Meter Reader',
      transactionId:  txnId || `TXN-${Date.now().toString(36).toUpperCase()}`,
    }
    printHtml(buildReceiptHtml(d))
  }

  /* ── handlers ── */
  const handleSaveReading = () => {
    setReadingError(null)
    if (curReadingStr === '' || Number.isNaN(curReading) || curReading < 0) {
      setReadingError('Enter a valid current reading'); return
    }
    if (curReading < prevReading) {
      setReadingError(`Reading (${curReading}) cannot be less than previous (${prevReading})`); return
    }
    if (!consumer || !meter) return

    setReadingLoading(true)
    const doSave = (lat: number | null, lng: number | null) => {
      const result = saveFieldReading({
        consumer_id: consumer.id, consumer_code: consumer.consumer_code,
        meter_id: meter.id, previous_reading: prevReading,
        current_reading: curReading,
        reading_date: new Date().toISOString().slice(0, 10),
        meter_image: null, latitude: lat, longitude: lng, generate_bill: true,
      }, { online })
      setReadingLoading(false)
      setSavedReading(result)
      setStep('bill')
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => doSave(p.coords.latitude, p.coords.longitude),
        () => doSave(null, null),
        { timeout: 3000 }
      )
    } else {
      doSave(null, null)
    }
  }

  const handlePay = () => {
    setPayError(null)
    if (numPay <= 0)              { setPayError('Enter payment amount'); return }
    if (!savedReading?.bill_id)   { setPayError('No bill found to pay'); return }

    setPayLoading(true)
    setTimeout(() => {
      const result = payMockBill(savedReading.bill_id!, numPay, payMethod, txnId || undefined)
      setPayLoading(false)
      if (!result) { setPayError('Payment failed — bill not found'); return }
      setPayment(result)
      setStep('receipt')
    }, 500)
  }

  /* ── not found ── */
  if (!consumer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
        <User className="mb-3 h-12 w-12 text-slate-300" />
        <p className="text-sm font-semibold text-slate-500">Consumer not found.</p>
        <Link to="/meter-reader/take-reading" className="mt-3 text-sm font-bold text-emerald-600 hover:underline">← Back to Search</Link>
      </div>
    )
  }

  /* ══════════════════════════════════════════
     STEP 1 — TAKE READING
  ══════════════════════════════════════════ */
  if (step === 'reading') return (
    <div className="space-y-4">
      <Header online={online} step="reading" onBack={() => navigate(-1)} />

      {readingError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span className="font-medium">{readingError}</span>
        </div>
      )}

      <ConsumerCard consumer={consumer} meter={meter} billing={billing} prevReading={prevReading} />

      {/* Reading grid */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          <div className="p-4 sm:p-5 text-center bg-slate-50/40">
            <p className="text-xs font-semibold text-slate-500 mb-3">Previous Reading</p>
            <p className="text-3xl sm:text-4xl font-extrabold text-blue-600 leading-none">{prevReading}</p>
            <p className="mt-2 text-[11px] text-slate-400">{billing?.lastReadingDate ?? '—'}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs font-semibold text-slate-700 mb-2">Current Reading <span className="text-red-500">*</span></p>
            <input type="number" inputMode="numeric" autoFocus
              className="w-full rounded-xl border border-blue-300 bg-white py-3 text-center text-4xl font-extrabold text-slate-900 outline-none placeholder:text-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              placeholder="0" value={curReadingStr}
              onChange={(e) => { setCurReadingStr(e.target.value); setReadingError(null) }}
            />
            <p className="mt-2 text-[11px] text-slate-400">Enter current reading from meter</p>
          </div>
          <div className="p-4 sm:p-5 text-center bg-emerald-50/50">
            <p className="text-xs font-semibold text-slate-500 mb-3">Consumption (Units)</p>
            <p className={`text-3xl sm:text-4xl font-extrabold leading-none ${consumption > 0 ? 'text-emerald-600' : 'text-slate-300'}`}>
              {consumption > 0 ? consumption : 0}
            </p>
            <p className="mt-2 text-[11px] font-medium text-emerald-600">Auto calculated</p>
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 bg-emerald-50 px-5 py-2.5">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          <span className="text-xs text-emerald-700">Consumption = Current Reading - Previous Reading</span>
        </div>
      </div>

      {readingAlert === 'high' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div><p className="font-bold">Higher than Average</p><p className="mt-0.5">{consumption} units vs avg {avg} units</p></div>
        </div>
      )}
      {readingAlert === 'leak' && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div><p className="font-bold">Possible Leak Detected</p><p className="mt-0.5">Spike: {consumption} units (avg {avg})</p></div>
        </div>
      )}

      {/* Meter status */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-slate-800">Meter Status <span className="text-red-500">*</span></h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {METER_STATUSES.map((s) => {
            const sel = meterStatus === s.value
            return (
              <button key={s.value} type="button" onClick={() => setMeterStatus(s.value)}
                className={`flex flex-col items-center gap-2.5 rounded-xl border-2 px-2 py-4 transition active:scale-[0.97] ${
                  sel ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}>
                <s.icon />
                <span className={`text-[11px] font-semibold text-center leading-tight ${sel ? 'text-blue-700' : 'text-slate-600'}`}>{s.value}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Remarks */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-bold text-slate-800 mb-1">Remarks (Optional)</p>
        {!showRemarks ? (
          <>
            <div className="flex flex-col items-center gap-2 py-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-blue-200 bg-blue-50">
                <MessageSquare className="h-6 w-6 text-blue-400" />
              </div>
              <p className="text-xs text-slate-400">Add any note (if needed)</p>
            </div>
            <button onClick={() => setShowRemarks(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm">
              <Pencil className="h-4 w-4 text-blue-500" />Add Remark
            </button>
          </>
        ) : (
          <textarea className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
            rows={3} placeholder="Type remark..." value={remarks} onChange={(e) => setRemarks(e.target.value)} autoFocus />
        )}
      </div>

      <div className="pb-6">
        <button type="button" disabled={readingLoading} onClick={handleSaveReading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition disabled:opacity-60">
          {readingLoading
            ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />Saving...</>
            : <><Save className="h-4 w-4" /><span>Save Reading<span className="ml-1 text-[11px] font-medium text-emerald-200">→ Generate Bill</span></span></>
          }
        </button>
      </div>
    </div>
  )

  /* ══════════════════════════════════════════
     STEP 2 — BILL PREVIEW
  ══════════════════════════════════════════ */
  if (step === 'bill') return (
    <div className="space-y-4">
      <Header online={online} step="bill" onBack={() => setStep('reading')} />
      <ConsumerCard consumer={consumer} meter={meter} billing={billing} prevReading={prevReading} />

      {/* Bill card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Bill Preview</h2>
          {savedReading?.bill_number && <p className="font-mono text-xs text-slate-500">{savedReading.bill_number}</p>}
        </div>

        {/* Reading summary */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
          {[
            { label: 'Previous', value: prevReading,          color: 'text-blue-600' },
            { label: 'Current',  value: curReading,           color: 'text-slate-900' },
            { label: 'Consumed', value: `${consumption} Units`, color: 'text-emerald-600' },
          ].map((c) => (
            <div key={c.label} className="p-3 sm:p-4 text-center">
              <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">{c.label}</p>
              <p className={`text-lg sm:text-xl font-extrabold ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Amounts */}
        <div className="p-4 sm:p-5 space-y-2 text-sm">
          {([
            [`Minimum Charge`,                        MIN_CHARGE],
            [`Consumption (${consumption} × Rs.${RATE_PER_UNIT})`, consumptionCharge],
            [`Service Charge`,                        SVC_CHARGE],
            [`Meter Rent`,                            METER_RENT],
            [`VAT / Tax (${VAT_RATE * 100}%)`,        vatTax],
          ] as [string, number][]).map(([label, value]) => (
            <div key={label} className="flex justify-between text-slate-600">
              <span>{label}</span><span className="font-semibold">Rs. {value.toLocaleString()}</span>
            </div>
          ))}
          <div className="my-1 border-t border-slate-200" />
          <div className="flex justify-between font-bold text-slate-800">
            <span>Current Bill</span><span>Rs. {currentBill.toLocaleString()}</span>
          </div>
          {previousDue > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Previous Due</span><span className="font-bold">Rs. {previousDue.toLocaleString()}</span>
            </div>
          )}
          <div className="my-1 border-t border-slate-200" />
          <div className="flex justify-between text-base font-extrabold text-slate-900">
            <span>TOTAL PAYABLE</span>
            <span className="text-emerald-700">Rs. {totalPayable.toLocaleString()}</span>
          </div>
        </div>

        {/* Status */}
        <div className="border-t border-slate-100 bg-red-50 px-5 py-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Payment Status</span>
          <span className="text-sm font-extrabold text-red-600">UNPAID</span>
        </div>
      </div>

      {/* Pay now? */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-bold text-slate-800 mb-4 text-center">Does the customer want to pay now?</p>
        <div className="flex gap-3">
          <button onClick={printWaterBill}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition">
            <Printer className="h-4 w-4" />No — Print Bill
          </button>
          <button onClick={() => setStep('payment')}
            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition">
            <CheckCircle2 className="h-4 w-4" />Yes — Collect Payment<ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <button onClick={() => navigate('/meter-reader/take-reading')}
          className="mt-3 w-full text-center text-xs text-slate-400 hover:text-slate-600 transition">
          Skip & Next Consumer →
        </button>
      </div>
    </div>
  )

  /* ══════════════════════════════════════════
     STEP 3 — COLLECT PAYMENT
  ══════════════════════════════════════════ */
  if (step === 'payment') return (
    <div className="space-y-4">
      <Header online={online} step="payment" onBack={() => setStep('bill')} />

      {payError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span className="font-medium">{payError}</span>
        </div>
      )}

      <ConsumerCard consumer={consumer} meter={meter} billing={billing} prevReading={prevReading} />

      {/* Amount input */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-slate-800">Amount to Collect</p>
          <p className="text-xl font-extrabold text-emerald-700">Rs. {totalPayable.toLocaleString()}</p>
        </div>
        <input type="number" inputMode="numeric" autoFocus
          className="w-full rounded-xl border border-blue-300 bg-white px-4 py-3.5 text-2xl font-extrabold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          placeholder="0" value={payAmtStr}
          onChange={(e) => { setPayAmtStr(e.target.value); setPayError(null) }}
        />
        {/* Quick fill */}
        <div className="mt-3 flex flex-wrap gap-2">
          {[totalPayable, 500, 1000, 2000, 5000].map((v) => (
            <button key={v} type="button" onClick={() => setPayAmtStr(String(v))}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                numPay === v ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}>
              {v === totalPayable ? `Full (Rs. ${v.toLocaleString()})` : `Rs. ${v.toLocaleString()}`}
            </button>
          ))}
        </div>
        {/* Live calc */}
        {numPay > 0 && (
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Total Bill</span><span className="font-bold">Rs. {totalPayable.toLocaleString()}</span></div>
            <div className="flex justify-between text-emerald-600"><span>Amount Paid</span><span className="font-bold">Rs. {numPay.toLocaleString()}</span></div>
            {dueAmount > 0     && <div className="flex justify-between text-red-500"><span>Due Amount</span><span className="font-bold">Rs. {dueAmount.toLocaleString()}</span></div>}
            {advanceAmount > 0 && <div className="flex justify-between text-violet-600"><span>Advance Amount</span><span className="font-bold">Rs. {advanceAmount.toLocaleString()}</span></div>}
            <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold">
              <span>Status</span>
              <span className={numPay >= totalPayable ? 'text-emerald-600' : 'text-amber-600'}>
                {numPay >= totalPayable ? 'PAID' : 'PARTIAL'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Payment method */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-bold text-slate-800 mb-3">Payment Method</p>
        <div className="grid grid-cols-5 gap-2">
          {PAYMENT_METHODS.map((m) => {
            const Icon = m.icon
            const sel  = payMethod === m.id
            return (
              <button key={m.id} type="button" onClick={() => setPayMethod(m.id)}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition ${
                  sel ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}>
                <Icon className={`h-5 w-5 ${sel ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className={`text-[10px] font-bold text-center leading-tight ${sel ? 'text-blue-700' : 'text-slate-600'}`}>{m.label}</span>
              </button>
            )
          })}
        </div>
        {payMethod !== 'CASH' && (
          <div className="mt-4">
            <p className="text-xs font-bold text-slate-700 mb-1.5">Transaction ID</p>
            <input className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              placeholder={`Enter ${payMethod} transaction ID`} value={txnId} onChange={(e) => setTxnId(e.target.value)} />
          </div>
        )}
      </div>

      <div className="flex gap-3 pb-6">
        <button type="button" onClick={() => setStep('bill')}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition">
          ← Back
        </button>
        <button type="button" disabled={payLoading || numPay <= 0} onClick={handlePay}
          className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition disabled:opacity-60">
          {payLoading
            ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />Processing...</>
            : <><CheckCircle2 className="h-4 w-4" />Confirm Payment</>
          }
        </button>
      </div>
    </div>
  )

  /* ══════════════════════════════════════════
     STEP 4 — RECEIPT
  ══════════════════════════════════════════ */
  return (
    <div className="space-y-4">
      <Header online={online} step="receipt" onBack={() => setStep('payment')} />

      {/* Success */}
      <div className="flex items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 shadow-sm">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        </div>
        <div>
          <p className="font-bold text-emerald-900">Payment Confirmed!</p>
          <p className="text-sm text-emerald-700">Rs. {numPay.toLocaleString()} collected · {payMethod}</p>
          {payment && <p className="font-mono text-xs text-emerald-600 mt-0.5">{payment.receipt_number}</p>}
        </div>
      </div>

      {/* Receipt preview */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Reading & Payment Receipt</h2>
          {payment && <p className="font-mono text-xs text-slate-500">{payment.receipt_number}</p>}
        </div>
        <div className="p-5 font-mono text-xs space-y-3">
          <div className="space-y-0.5">
            <div className="flex justify-between"><span className="text-slate-500">Consumer</span><span className="font-bold">{consumer.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">ID</span><span>{consumer.consumer_code}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Meter No</span><span>{meter?.meter_number}</span></div>
          </div>
          <div className="border-t border-dashed border-slate-200" />
          <div className="space-y-0.5">
            <div className="flex justify-between"><span className="text-slate-500">Prev Reading</span><span>{prevReading}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Curr Reading</span><span>{curReading}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Consumption</span><span>{consumption} Units</span></div>
          </div>
          <div className="border-t border-dashed border-slate-200" />
          <div className="space-y-0.5">
            <div className="flex justify-between"><span className="text-slate-500">Current Bill</span><span>Rs. {currentBill.toFixed(2)}</span></div>
            {previousDue > 0 && <div className="flex justify-between"><span className="text-slate-500">Previous Due</span><span>Rs. {previousDue.toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold"><span>TOTAL PAYABLE</span><span>Rs. {totalPayable.toFixed(2)}</span></div>
          </div>
          <div className="border-t border-dashed border-slate-200" />
          <div className="space-y-0.5">
            <div className="flex justify-between"><span className="text-slate-500">Method</span><span>{payMethod}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Amount Paid</span><span>Rs. {numPay.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Due</span><span>Rs. {dueAmount.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Advance</span><span>Rs. {advanceAmount.toFixed(2)}</span></div>
          </div>
          <div className="border-t border-slate-200" />
          <p className="text-center font-bold text-emerald-700 text-sm">PAID</p>
          <div className="border-t border-dashed border-slate-200" />
          <div className="space-y-0.5">
            <div className="flex justify-between"><span className="text-slate-500">Receipt No</span><span>{payment?.receipt_number ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Bill No</span><span>{savedReading?.bill_number ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Date</span><span>{formatDisplayDate(new Date().toISOString())}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Time</span><span>{formatDisplayTime(new Date().toISOString())}</span></div>
          </div>
          <div className="border-t border-dashed border-slate-200" />
          <p className="text-center text-slate-400 font-sans text-[11px]">THANK YOU — Please Keep This Receipt Safe</p>
        </div>
      </div>

      <div className="flex gap-3 pb-6">
        <button type="button" onClick={printReceipt}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm">
          <Printer className="h-4 w-4" />Print Receipt
        </button>
        <button type="button" onClick={() => navigate('/meter-reader/take-reading')}
          className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition">
          <ChevronRight className="h-4 w-4" />Next Consumer
        </button>
      </div>
    </div>
  )
}
