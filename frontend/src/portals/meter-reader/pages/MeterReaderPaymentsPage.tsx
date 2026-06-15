import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, RefreshCw, Download, X, CheckCircle2,
  AlertTriangle, Printer, ChevronLeft, ChevronRight,
  SlidersHorizontal, User, ClipboardList, Calendar,
  Banknote, TrendingUp,
} from 'lucide-react'
import {
  getMeterReaderConsumers,
  getMeterByConsumerId,
  getBillingInfo,
  getOutstandingDue,
} from '@/mocks/meterReaderStore'
import { getMockBills, getMockPayments, payMockBill } from '@/mocks/mockData'
import { formatDisplayDate, formatDisplayTime } from '../utils/thermalPrint'
import type { Consumer } from '@/types'

/* ─── constants ─────────────────────────────────────────────────── */
const PAGE_SIZE = 5
const WARDS  = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6']
const ZONES  = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4']

/* ─── print helper (isolated window) ───────────────────────────── */
function printHtml(html: string) {
  const w = window.open('', '_blank', 'width=500,height=700')
  if (!w) return
  w.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8"/>
    <title>Payment Receipt</title>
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
      .green  { color:green; }
      .big    { font-size:13px; font-weight:bold; }
    </style>
  </head><body>${html}</body></html>`)
  w.document.close()
  w.focus()
  setTimeout(() => { w.print(); w.close() }, 300)
}

function r(l: string, v: string, bold = false) {
  return `<div class="row${bold ? ' bold' : ''}"><span>${l}</span><span>${v}</span></div>`
}
function dash() { return '<hr class="dash"/>' }
function sec(t: string) { return `<div class="sec-hdr">${t}</div>` }

interface ReceiptData {
  receiptNo: string; billNo: string; date: string; time: string
  consumerName: string; consumerId: string; address: string; mobile: string; meterNo: string
  currentBill: number; previousDue: number; totalPayable: number
  paymentMethod: string; amountPaid: number; dueAmount: number; advanceAmount: number
  collectedBy: string; transactionId: string
}

function buildReceiptHtml(d: ReceiptData) {
  return `
    <div class="center big">WATER SUPPLY OFFICE</div>
    <div class="center">PAYMENT RECEIPT</div>
    ${dash()}
    ${r('Receipt No', d.receiptNo)}
    ${r('Bill No',    d.billNo)}
    ${r('Date',       d.date)}
    ${r('Time',       d.time)}
    ${dash()}
    ${r('Consumer ID',   d.consumerId)}
    ${r('Consumer Name', d.consumerName)}
    ${r('Address',       d.address)}
    ${r('Mobile No',     d.mobile)}
    ${r('Meter No',      d.meterNo)}
    ${sec('BILL DETAILS')}
    ${r('Current Bill',  `Rs. ${d.currentBill.toFixed(2)}`)}
    ${r('Previous Due',  `Rs. ${d.previousDue.toFixed(2)}`)}
    ${dash()}
    ${r('TOTAL PAYABLE', `Rs. ${d.totalPayable.toFixed(2)}`, true)}
    ${sec('PAYMENT DETAILS')}
    ${r('Payment Method', d.paymentMethod)}
    ${r('Amount Paid',    `Rs. ${d.amountPaid.toFixed(2)}`)}
    ${r('Due Amount',     `Rs. ${d.dueAmount.toFixed(2)}`)}
    ${r('Advance Amount', `Rs. ${d.advanceAmount.toFixed(2)}`)}
    ${sec('PAYMENT STATUS')}
    <div class="center bold green" style="font-size:13px;padding:4px 0">PAID</div>
    ${dash()}
    ${r('Collected By',   d.collectedBy)}
    ${r('Transaction ID', d.transactionId)}
    ${dash()}
    <div class="center bold">THANK YOU</div>
    <div class="center">Please Keep This Receipt Safe</div>
  `
}

/* ─── Stat card (matches SearchPage style) ──────────────────────── */
function StatCard({ icon, iconBg, label, value, sub }: {
  icon: React.ReactNode; iconBg: string; label: string; value: string; sub: string
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-white border border-slate-200 p-5 shadow-sm flex-1 min-w-0">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 leading-tight">{value}</p>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
    </div>
  )
}

/* ─── Row in the consumer table ────────────────────────────────── */
function ConsumerRow({
  idx, consumer, onCollect,
}: {
  idx: number
  consumer: Consumer
  onCollect: (c: Consumer) => void
}) {
  const meter   = getMeterByConsumerId(consumer.id)
  const bills   = getMockBills()
    .filter((b) => b.consumer_id === consumer.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
  const latest  = bills[0]
  const due     = getOutstandingDue(consumer.id)
  const advance = 0   // simplified - mock doesn't track advance per consumer

  if (!latest || due === 0) return null  // only show consumers with outstanding amounts

  const isPaid = latest.status === 'paid'

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm">
      <td className="px-4 py-3 text-slate-500 text-xs">{idx}</td>
      <td className="px-4 py-3">
        <p className="font-bold text-slate-900">{consumer.name}</p>
        <p className="text-[10px] text-slate-400">{consumer.phone ?? '—'}</p>
      </td>
      <td className="px-4 py-3 font-mono text-xs text-slate-700">{consumer.consumer_code}</td>
      <td className="px-4 py-3 font-mono text-xs text-slate-700">{meter?.meter_number ?? '—'}</td>
      <td className="px-4 py-3 text-xs text-slate-500">{formatDisplayDate(latest.created_at)}</td>
      <td className="px-4 py-3 text-xs text-slate-700">Rs. {latest.total_amount.toLocaleString()}</td>
      <td className="px-4 py-3 text-sm font-bold text-red-600">Rs. {due.toLocaleString()}</td>
      <td className="px-4 py-3 text-xs text-slate-400">Rs. {advance.toLocaleString()}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
          isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
        }`}>
          {isPaid ? 'Paid' : 'Due'}
        </span>
      </td>
      <td className="px-4 py-3">
        <button onClick={() => onCollect(consumer)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition active:scale-[0.97]">
          Collect Payment
        </button>
      </td>
    </tr>
  )
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════════ */
export default function MeterReaderPaymentsPage() {
  const navigate = useNavigate()
  const allConsumers = getMeterReaderConsumers()
  const allBills     = getMockBills()
  const allPayments  = getMockPayments()

  /* ── stat calculations ── */
  const totalOutstanding = allConsumers.reduce((s, c) => s + getOutstandingDue(c.id), 0)
  const today            = new Date().toISOString().slice(0, 10)
  const billsDueToday    = allBills.filter((b) => b.due_date === today).length
  const collectedToday   = allPayments
    .filter((p: any) => p.payment_date === today)
    .reduce((s: number, p: any) => s + p.amount, 0)
  const advanceBalances  = 0   // simplified

  /* ── filters ── */
  const [query,         setQuery]         = useState('')
  const [ward,          setWard]          = useState('')
  const [zone,          setZone]          = useState('')
  const [billStatus,    setBillStatus]    = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [page,          setPage]          = useState(1)
  const [searched,      setSearched]      = useState(false)

  /* ── panel ── */
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  /* ── filtered list ── */
  const filtered = useMemo(() => {
    let list = allConsumers.filter((c) => getOutstandingDue(c.id) > 0)
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.consumer_code.toLowerCase().includes(q) ||
        getMeterByConsumerId(c.id)?.meter_number.toLowerCase().includes(q) ||
        c.phone?.includes(q)
      )
    }
    if (ward)  list = list.filter((c) => c.ward_number === ward.replace('Ward ', ''))
    if (zone)  list = list.filter((c) => c.ward_number === zone.replace('Zone ', ''))
    return list
  }, [allConsumers, query, ward, zone, searched])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSearch  = () => { setSearched(true); setPage(1) }
  const handleReset   = () => { setQuery(''); setWard(''); setZone(''); setBillStatus(''); setPaymentStatus(''); setSearched(false); setPage(1) }

  /* ── stat cards ── */
  const statCards = [
    { label: 'Total Outstanding', value: `Rs. ${totalOutstanding.toLocaleString()}`, sub: 'Across all consumers', color: 'text-red-600',    bg: 'bg-red-50',    icon: '📋' },
    { label: 'Bills Due Today',   value: String(billsDueToday),                       sub: 'Consumers',           color: 'text-orange-600', bg: 'bg-orange-50', icon: '📅' },
    { label: 'Collected Today',   value: `Rs. ${collectedToday.toLocaleString()}`,    sub: 'Total collection',    color: 'text-emerald-600',bg: 'bg-emerald-50',icon: '💰' },
    { label: 'Advance Balances',  value: `Rs. ${advanceBalances.toLocaleString()}`,   sub: 'Total advance',       color: 'text-blue-600',   bg: 'bg-blue-50',   icon: '💎' },
  ]

  return (
    <div className="space-y-5">
        {/* Page header */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Payment Collection</h1>
          <p className="mt-0.5 text-sm text-slate-500">Search consumers, collect payments and generate receipts.</p>
        </div>

        {/* Success banner */}
        {successMsg && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <p className="text-sm font-semibold text-emerald-800">{successMsg}</p>
            <button onClick={() => setSuccessMsg(null)} className="ml-auto text-emerald-500 hover:text-emerald-700"><X className="h-4 w-4" /></button>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((s) => (
            <div key={s.label} className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm`}>
              <div className="flex items-center gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${s.bg}`}>
                  {s.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate">{s.label}</p>
                  <p className={`text-lg font-extrabold leading-tight ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-slate-400">{s.sub}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search panel */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-bold text-slate-800">Search Consumer</h2>
          </div>
          <div className="p-4 sm:p-5 space-y-4">
            {/* Search input */}
            <input
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition"
              placeholder="Search by consumer code, name, meter no, mobile..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            {/* Filter row */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3">
              {/* Ward */}
              <div className="w-full sm:min-w-[140px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Ward</label>
                <select value={ward} onChange={(e) => setWard(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                  <option value="">All Wards</option>
                  {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              {/* Zone */}
              <div className="w-full sm:min-w-[140px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Zone</label>
                <select value={zone} onChange={(e) => setZone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                  <option value="">All Zones</option>
                  {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </div>
              {/* Bill Status */}
              <div className="w-full sm:min-w-[120px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Bill Status</label>
                <select value={billStatus} onChange={(e) => setBillStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                  <option value="">All</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="partial">Partial</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              {/* Payment Status */}
              <div className="w-full sm:min-w-[120px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Payment Status</label>
                <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                  <option value="">All</option>
                  <option value="paid">Paid</option>
                  <option value="due">Due</option>
                </select>
              </div>
              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:ml-auto">
                <button onClick={handleSearch}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition">
                  <Search className="h-3.5 w-3.5" />Search
                </button>
                <button onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                  <RefreshCw className="h-3.5 w-3.5" />Reset
                </button>
                <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                  <SlidersHorizontal className="h-3.5 w-3.5" />Advanced Filter
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results table */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Search Results</h2>
              <p className="text-[11px] text-slate-400">Showing consumers with outstanding payments</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setSearched((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
                <RefreshCw className="h-3.5 w-3.5" />Refresh
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
                <Download className="h-3.5 w-3.5" />Export
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {['#', 'Consumer', 'Consumer ID', 'Meter No', 'Last Bill Date', 'Current Bill', 'Due Amount', 'Advance', 'Status', 'Action'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((c, i) => (
                  <ConsumerRow
                    key={c.id}
                    idx={(page - 1) * PAGE_SIZE + i + 1}
                    consumer={c}
                    onCollect={(consumer) =>
                      navigate(`/meter-reader/collect-payment/${encodeURIComponent(consumer.consumer_code)}`)
                    }
                  />
                ))}
                {paginated.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-14 text-center">
                      <Search className="mx-auto mb-3 h-10 w-10 text-slate-200" />
                      <p className="text-sm font-semibold text-slate-400">No consumers with outstanding payments found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} entries
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition">
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const p = i + 1
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                      page === p ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}>
                    {p}
                  </button>
                )
              })}
              {totalPages > 5 && <span className="px-1 text-slate-400 text-xs">...</span>}
              {totalPages > 5 && (
                <button onClick={() => setPage(totalPages)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                    page === totalPages ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}>
                  {totalPages}
                </button>
              )}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
    </div>
  )
}
