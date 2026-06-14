import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, User, CheckCircle2, AlertTriangle, Printer,
} from 'lucide-react'
import {
  getConsumerByCode,
  getMeterByConsumerId,
  getBillingInfo,
} from '@/mocks/meterReaderStore'
import { getMockBills, payMockBill } from '@/mocks/mockData'
import { formatDisplayDate, formatDisplayTime } from '../utils/thermalPrint'

type PayMethod = 'Cash' | 'eSewa' | 'Khalti' | 'Bank Transfer' | 'Card' | 'Other'

/* ─── isolated print window ─────────────────────────────────── */
function printHtml(html: string) {
  const w = window.open('', '_blank', 'width=500,height=700')
  if (!w) return
  w.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8"/><title>Payment Receipt</title>
    <style>
      *{margin:0;padding:0;box-sizing:border-box}
      body{font-family:'Courier New',monospace;font-size:11px;color:#000;background:#fff;padding:12px}
      .center{text-align:center}.bold{font-weight:bold}
      .row{display:flex;justify-content:space-between;line-height:1.8}
      .sec-hdr{text-align:center;font-weight:bold;font-size:11px;border-top:1px dashed #000;border-bottom:1px dashed #000;margin:4px 0;padding:2px 0;background:#f0f0f0}
      .dash{border:none;border-top:1px dashed #000;margin:4px 0}
      .green{color:green}.big{font-size:13px;font-weight:bold}
    </style>
  </head><body>${html}</body></html>`)
  w.document.close()
  w.focus()
  setTimeout(() => { w.print(); w.close() }, 300)
}

function row(l: string, v: string, bold = false) {
  return `<div class="row${bold ? ' bold' : ''}"><span>${l}</span><span>${v}</span></div>`
}
const dash = () => '<hr class="dash"/>'
const sec  = (t: string) => `<div class="sec-hdr">${t}</div>`

/* ─── section wrapper ───────────────────────────────────────── */
function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
        {icon}
        <span className="text-xs font-bold uppercase tracking-wide text-slate-700">{title}</span>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════ */
export default function MeterReaderCollectPaymentPage() {
  const { code } = useParams()
  const navigate = useNavigate()

  const consumer   = code ? getConsumerByCode(decodeURIComponent(code)) : undefined
  const meter      = consumer ? getMeterByConsumerId(consumer.id) : undefined
  const billing    = consumer ? getBillingInfo(consumer.id) : null

  const bills = consumer
    ? getMockBills()
        .filter((b) => b.consumer_id === consumer.id && b.status !== 'paid')
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
    : []
  const latestBill = bills[0] ?? null

  const currentBill    = latestBill?.total_amount ?? 0
  const previousDue    = 0
  const advanceBalance = 0
  const totalPayable   = currentBill + previousDue

  const [amountStr, setAmountStr] = useState(String(totalPayable))
  const [method,    setMethod]    = useState<PayMethod>('Cash')
  const [txnId,     setTxnId]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState<string | null>(null)
  const [success,   setSuccess]   = useState(false)
  const [receiptNo, setReceiptNo] = useState('')

  const amountPaid  = Number(amountStr) || 0
  const remaining   = Math.max(0, totalPayable - amountPaid)
  const advance     = Math.max(0, amountPaid - totalPayable)
  const isPaid      = amountPaid >= totalPayable && amountPaid > 0
  const isPartial   = amountPaid > 0 && amountPaid < totalPayable

  const handleSave = (andPrint: boolean) => {
    setError(null)
    if (!latestBill)     { setError('No pending bill found'); return }
    if (amountPaid <= 0) { setError('Enter a valid payment amount'); return }

    setLoading(true)
    setTimeout(() => {
      const payment = payMockBill(latestBill.id, amountPaid, method, txnId || undefined)
      setLoading(false)
      if (!payment) { setError('Payment failed — bill not found'); return }

      setReceiptNo(payment.receipt_number)

      if (andPrint) {
        const now = new Date().toISOString()
        const html = `
          <div class="center big">WATER SUPPLY OFFICE</div>
          <div class="center">PAYMENT RECEIPT</div>
          ${dash()}
          ${row('Receipt No', payment.receipt_number)}
          ${row('Bill No',    latestBill.bill_number)}
          ${row('Date',       formatDisplayDate(now))}
          ${row('Time',       formatDisplayTime(now))}
          ${dash()}
          ${row('Consumer ID',   consumer?.consumer_code ?? '')}
          ${row('Consumer Name', consumer?.name ?? '')}
          ${row('Address',       consumer?.address ?? '')}
          ${row('Mobile No',     consumer?.phone ?? '')}
          ${row('Meter No',      meter?.meter_number ?? '—')}
          ${sec('BILL DETAILS')}
          ${row('Current Bill',  `Rs. ${currentBill.toFixed(2)}`)}
          ${row('Previous Due',  `Rs. ${previousDue.toFixed(2)}`)}
          ${dash()}
          ${row('TOTAL PAYABLE', `Rs. ${totalPayable.toFixed(2)}`, true)}
          ${sec('PAYMENT DETAILS')}
          ${row('Payment Method', method)}
          ${row('Amount Paid',    `Rs. ${amountPaid.toFixed(2)}`)}
          ${row('Due Amount',     `Rs. ${remaining.toFixed(2)}`)}
          ${row('Advance Amount', `Rs. ${advance.toFixed(2)}`)}
          ${sec('PAYMENT STATUS')}
          <div class="center bold green" style="font-size:13px;padding:4px 0">PAID</div>
          ${dash()}
          ${row('Collected By',   'Meter Reader')}
          ${row('Transaction ID', txnId || `TXN-${Date.now().toString(36).toUpperCase()}`)}
          ${dash()}
          <div class="center bold">THANK YOU</div>
          <div class="center">Please Keep This Receipt Safe</div>
        `
        printHtml(html)
      }

      setSuccess(true)
    }, 600)
  }

  /* ── Not found ── */
  if (!consumer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
        <User className="mb-3 h-12 w-12 text-slate-300" />
        <p className="text-sm font-semibold text-slate-500">Consumer not found.</p>
        <Link to="/meter-reader/payments" className="mt-3 text-sm font-bold text-emerald-600 hover:underline">← Back to Payments</Link>
      </div>
    )
  }

  /* ── Success screen ── */
  if (success) {
    return (
      <div className="max-w-lg mx-auto space-y-5">
        {/* Page header */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/meter-reader/payments')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-sm">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Payment Confirmed</h1>
            <p className="text-xs text-slate-400">{consumer.name} · {consumer.consumer_code}</p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Payment Successful!</h2>
          <p className="mt-1 text-sm text-slate-500">Payment collected and recorded successfully.</p>
          <div className="mx-auto mt-5 max-w-xs rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left text-sm space-y-1">
            <div className="flex justify-between"><span className="text-slate-500">Receipt No</span><span className="font-mono font-bold text-slate-800">{receiptNo}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Amount Paid</span><span className="font-bold text-emerald-700">Rs. {amountPaid.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Method</span><span className="font-semibold">{method}</span></div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => handleSave(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm">
              <Printer className="h-4 w-4" />Print Receipt
            </button>
            <button onClick={() => navigate('/meter-reader/payments')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition">
              Next Consumer →
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ── Form ── */
  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/meter-reader/payments')}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-sm">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Collect Payment</h1>
          <p className="text-xs text-slate-400">{consumer.name} · {consumer.consumer_code}</p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />{error}
        </div>
      )}

      {/* Consumer information */}
      <Section title="Consumer Information" icon={<User className="h-3.5 w-3.5 text-emerald-600" />}>
        <div className="space-y-2 text-sm">
          {[
            ['Consumer Name', consumer.name],
            ['Consumer ID',   consumer.consumer_code],
            ['Meter No',      meter?.meter_number ?? '—'],
            ['Mobile No',     consumer.phone ?? '—'],
            ['Address',       consumer.address ?? '—'],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between">
              <span className="text-slate-500">{l}</span>
              <span className="font-semibold text-slate-800 text-right">{v}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Bill details */}
      <Section title="Bill Details">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Current Bill</span><span className="font-semibold">Rs. {currentBill.toLocaleString()}.00</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Previous Due</span><span className="font-semibold">Rs. {previousDue.toLocaleString()}.00</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Advance Balance</span><span className="font-semibold">Rs. {advanceBalance.toLocaleString()}.00</span></div>
          <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base">
            <span>TOTAL PAYABLE</span>
            <span className="text-red-600">Rs. {totalPayable.toLocaleString()}.00</span>
          </div>
        </div>
      </Section>

      {/* Payment amount */}
      <Section title="Payment Amount" icon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">Amount Received</label>
            <input
              type="number" inputMode="numeric" autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-bold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              placeholder="Rs. 0.00"
              value={amountStr}
              onChange={(e) => { setAmountStr(e.target.value); setError(null) }}
            />
          </div>
          {/* Quick amounts */}
          <div className="flex flex-wrap gap-2">
            {[totalPayable, 500, 1000, 2000].map((v) => (
              <button key={v} type="button" onClick={() => setAmountStr(String(v))}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  amountPaid === v
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}>
                {v === totalPayable ? 'Full Amount' : v.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* Payment method */}
      <Section title="Payment Method">
        <div className="grid grid-cols-3 gap-2">
          {(['Cash', 'eSewa', 'Khalti', 'Bank Transfer', 'Card', 'Other'] as const).map((m) => (
            <label key={m} className={`flex items-center gap-2 rounded-xl border cursor-pointer px-3 py-2.5 text-sm font-semibold transition ${
              method === m
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}>
              <input type="radio" name="payMethod" value={m} checked={method === m}
                onChange={() => setMethod(m)} className="sr-only" />
              <span className={`h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                method === m ? 'border-emerald-500' : 'border-slate-300'
              }`}>
                {method === m && <span className="h-2 w-2 rounded-full bg-emerald-500 block" />}
              </span>
              {m}
            </label>
          ))}
        </div>
        {method !== 'Cash' && (
          <div className="mt-4">
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">Transaction ID</label>
            <input
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition"
              placeholder={`Enter ${method} transaction ID`}
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
            />
          </div>
        )}
      </Section>

      {/* Auto calculation */}
      <Section title="Auto Calculation">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Total Payable</span><span className="font-semibold">Rs. {totalPayable.toLocaleString()}.00</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Amount Paid</span><span className="font-semibold">Rs. {amountPaid.toLocaleString()}.00</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Remaining Due</span><span className="font-semibold">Rs. {remaining.toLocaleString()}.00</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Advance Amount</span><span className="font-semibold">Rs. {advance.toLocaleString()}.00</span></div>
          <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base">
            <span>Payment Status</span>
            <span className={isPaid ? 'text-emerald-600' : isPartial ? 'text-amber-600' : 'text-slate-400'}>
              {isPaid ? 'PAID' : isPartial ? 'PARTIAL' : '—'}
            </span>
          </div>
        </div>
      </Section>

      {/* Action buttons */}
      <div className="flex gap-3 pb-6">
        <button onClick={() => navigate('/meter-reader/payments')}
          className="flex-1 rounded-xl border border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm">
          Cancel
        </button>
        <button onClick={() => handleSave(false)} disabled={loading || amountPaid <= 0}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-white py-4 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition disabled:opacity-50 shadow-sm">
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />}
          Save Payment
        </button>
        <button onClick={() => handleSave(true)} disabled={loading || amountPaid <= 0}
          className="flex flex-[1.5] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white hover:bg-emerald-700 transition disabled:opacity-50 shadow-sm">
          <Printer className="h-4 w-4" />
          Save &amp; Print Receipt
        </button>
      </div>
    </div>
  )
}
