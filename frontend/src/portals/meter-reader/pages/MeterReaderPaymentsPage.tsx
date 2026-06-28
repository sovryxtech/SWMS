import { useState, useMemo, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Search, RefreshCw, Download, X, CheckCircle2,
  Printer, ChevronLeft, ChevronRight,
  SlidersHorizontal, History, AlertCircle, Calendar, DollarSign, Gem,
} from 'lucide-react'
import { formatDisplayDate } from '../utils/thermalPrint'
import { printReceipt, formatReceiptDate, formatReceiptTime, type ReceiptData } from '@/components/shared/ReceiptPrinter'
import { StatCard } from '@/components/shared'
import type { Bill, Payment } from '@/types'
import { fetchConsumers } from '../services/meterReaderService'
import { fetchPayments, fetchPaymentStats, fetchConsumerBills } from '@/modules/payments/services/paymentService'

const PAGE_SIZE = 5
const WARDS  = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6']
const ZONES  = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4']

function ConsumerRow({
  idx, consumer, bill, onCollect,
}: {
  idx: number
  consumer: Record<string, any>
  bill?: Bill | null
  onCollect: (c: Record<string, any>) => void
}) {
  const meterNumber = consumer.meter_number ?? null
  const due = bill?.due_amount ?? 0
  if (!bill || due === 0) return null

  const isPaid = bill.status === 'paid' || bill.status === 'Paid'

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm">
      <td className="px-4 py-3 text-slate-500 text-xs">{idx}</td>
      <td className="px-4 py-3">
        <p className="font-bold text-slate-900">{consumer.name}</p>
        <p className="text-[10px] text-slate-400">{consumer.phone ?? '—'}</p>
      </td>
      <td className="px-4 py-3 font-mono text-xs text-slate-700">{consumer.consumer_code}</td>
      <td className="px-4 py-3 font-mono text-xs text-slate-700">{meterNumber ?? '—'}</td>
      <td className="px-4 py-3 text-xs text-slate-500">{formatDisplayDate(bill.billing_period_end ?? bill.created_at)}</td>
      <td className="px-4 py-3 text-xs text-slate-700">Rs. {(bill.total_amount ?? 0).toLocaleString()}</td>
      <td className="px-4 py-3 text-sm font-bold text-red-600">Rs. {due.toLocaleString()}</td>
      <td className="px-4 py-3 text-xs text-slate-400">—</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
          isPaid ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
        }`}>
          {isPaid ? 'Paid' : 'Due'}
        </span>
      </td>
      <td className="px-4 py-3">
        <button onClick={() => onCollect(consumer)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 transition active:scale-[0.97]">
          Collect Payment
        </button>
      </td>
    </tr>
  )
}

export default function MeterReaderPaymentsPage() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<'collect' | 'history'>('collect')
  const [consumers, setConsumers] = useState<Record<string, any>[]>([])
  const [billsMap, setBillsMap] = useState<Record<number, Bill>>({})
  const [allPayments, setAllPayments] = useState<Payment[]>([])
  const [stats, setStats] = useState({ total_outstanding: 0, bills_due_today: 0, collected_today: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchConsumers({ per_page: 100 })
      .then((res: any) => {
        const list = Array.isArray(res) ? res : (res as any)?.data ?? []
        setConsumers(list)
        return list
      })
      .then((list: any[]) => {
        const billPromises = list
          .filter((c: any) => c.outstanding_balance > 0)
          .slice(0, 50)
          .map((c: any) =>
            fetchConsumerBills(c.id).then((bills) => ({ consumerId: c.id, bill: bills?.[0] }))
          )
        return Promise.allSettled(billPromises)
      })
      .then((results) => {
        const map: Record<number, Bill> = {}
        for (const r of results) {
          if (r.status === 'fulfilled' && r.value.bill) {
            map[r.value.consumerId] = r.value.bill as Bill
          }
        }
        setBillsMap(map)
      })
      .catch(() => {})
    fetchPaymentStats()
      .then((s: any) => setStats({
        total_outstanding: s.outstanding_balance ?? 0,
        bills_due_today: 0,
        collected_today: s.today_collection ?? 0,
      }))
      .catch(() => {})
    fetchPayments({ per_page: 50 })
      .then((res) => setAllPayments(res.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const [query,         setQuery]         = useState('')
  const [ward,          setWard]          = useState('')
  const [zone,          setZone]          = useState('')
  const [billStatus,    setBillStatus]    = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [page,          setPage]          = useState(1)
  const [searched,      setSearched]      = useState(false)

  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let list = consumers.filter((c) => {
      const bill = billsMap[c.id]
      return bill && (bill.due_amount ?? 0) > 0
    })
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.consumer_code.toLowerCase().includes(q) ||
        (c.meter_number ?? '').toLowerCase().includes(q) ||
        (c.phone ?? '').includes(q)
      )
    }
    if (ward)  list = list.filter((c) => c.ward_number === ward.replace('Ward ', ''))
    if (zone)  list = list.filter((c) => c.ward_number === zone.replace('Zone ', ''))
    if (billStatus) list = list.filter((c) => billsMap[c.id]?.status === billStatus)
    return list
  }, [consumers, query, ward, zone, searched, billStatus, billsMap])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSearch  = () => { setSearched(true); setPage(1) }
  const handleReset   = () => { setQuery(''); setWard(''); setZone(''); setBillStatus(''); setPaymentStatus(''); setSearched(false); setPage(1) }

  const PAYMENT_HISTORY = useMemo(() =>
    allPayments.map((p) => ({
      id: String(p.id),
      receiptNo: p.receipt_number ?? `RCP-${p.id}`,
      date: p.payment_date,
      consumerName: p.consumer?.name ?? `Consumer #${p.consumer_id}`,
      consumerId: p.consumer?.consumer_code ?? `ID-${p.consumer_id}`,
      amount: p.amount,
      method: p.payment_method,
      status: p.payment_status === 'completed' || p.payment_status === 'verified' ? 'completed' : p.payment_status,
    })),
  [allPayments])

  return (
    <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Payments</h1>
          <p className="mt-0.5 text-sm text-slate-500">Collect payments and view payment history.</p>
        </div>

        <div className="border-b border-slate-200 bg-white rounded-t-xl">
          <div className="flex gap-6 px-4">
            <button
              onClick={() => setActiveTab('collect')}
              className={`relative pb-3 px-2 text-sm font-bold transition-colors ${
                activeTab === 'collect'
                  ? 'text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Collect Payment
              {activeTab === 'collect' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`relative pb-3 px-2 text-sm font-bold transition-colors ${
                activeTab === 'history'
                  ? 'text-blue-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <History className="h-4 w-4" />
                Payment History
              </span>
              {activeTab === 'history' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3">
            <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
            <p className="text-sm font-semibold text-blue-800">{successMsg}</p>
            <button onClick={() => setSuccessMsg(null)} className="ml-auto text-blue-500 hover:text-blue-700"><X className="h-4 w-4" /></button>
          </div>
        )}

        {activeTab === 'collect' && (
        <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Outstanding" value={`Rs. ${(stats.total_outstanding ?? 0).toLocaleString()}`} icon={AlertCircle} variant="rose" status="Across all consumers" />
          <StatCard label="Bills Due Today" value={String(stats.bills_due_today ?? 0)} icon={Calendar} variant="amber" status="Consumers" />
          <StatCard label="Collected Today" value={`Rs. ${(stats.collected_today ?? 0).toLocaleString()}`} icon={DollarSign} variant="blue" status="Total collection" />
          <StatCard label="Advance Balances" value="Rs. 0" icon={Gem} variant="cyan" status="Total advance" />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-bold text-slate-800">Search Consumer</h2>
          </div>
          <div className="p-4 sm:p-5 space-y-4">
            <input
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
              placeholder="Search by consumer code, name, meter no, mobile..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3">
              <div className="w-full sm:min-w-[140px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Ward</label>
                <select value={ward} onChange={(e) => setWard(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                  <option value="">All Wards</option>
                  {WARDS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="w-full sm:min-w-[140px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Zone</label>
                <select value={zone} onChange={(e) => setZone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                  <option value="">All Zones</option>
                  {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </div>
              <div className="w-full sm:min-w-[120px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Bill Status</label>
                <select value={billStatus} onChange={(e) => setBillStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                  <option value="">All</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="partial">Partial</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <div className="w-full sm:min-w-[120px] sm:w-auto">
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Payment Status</label>
                <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                  <option value="">All</option>
                  <option value="paid">Paid</option>
                  <option value="due">Due</option>
                </select>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:ml-auto">
                <button onClick={handleSearch}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition">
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

          {loading ? (
            <div className="py-14 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-sm text-slate-400">Loading consumers...</p>
            </div>
          ) : (
          <>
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
                    bill={billsMap[c.id]}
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
                      page === p ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}>
                    {p}
                  </button>
                )
              })}
              {totalPages > 5 && <span className="px-1 text-slate-400 text-xs">...</span>}
              {totalPages > 5 && (
                <button onClick={() => setPage(totalPages)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                    page === totalPages ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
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
          </>
          )}
        </div>
        </>
        )}

        {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl text-xl bg-blue-50">
                  💰
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate">Today's Collection</p>
                  <p className="text-lg font-extrabold leading-tight text-blue-600">
                    Rs. {allPayments.filter(p => p.payment_date?.startsWith(new Date().toISOString().slice(0, 10))).reduce((s, p) => s + p.amount, 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-400">{allPayments.filter(p => p.payment_date?.startsWith(new Date().toISOString().slice(0, 10))).length} payments</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl text-xl bg-blue-50">
                  📊
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate">Total Transactions</p>
                  <p className="text-lg font-extrabold leading-tight text-blue-600">{allPayments.length}</p>
                  <p className="text-[10px] text-slate-400">All time</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl text-xl bg-purple-50">
                  🧾
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500 truncate">Total Collected</p>
                  <p className="text-lg font-extrabold leading-tight text-purple-600">
                    Rs. {allPayments.reduce((s, p) => s + p.amount, 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-400">All payments</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800">Recent Payment History</h2>
                <p className="text-[11px] text-slate-400">Last {PAYMENT_HISTORY.length} payments collected</p>
              </div>
              <div className="flex gap-2">
                <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
                  <Download className="h-3.5 w-3.5" />Export
                </button>
              </div>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    {['Receipt No', 'Date & Time', 'Consumer', 'Consumer ID', 'Amount', 'Method', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PAYMENT_HISTORY.map((payment) => (
                    <tr key={payment.id} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{payment.receiptNo}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <div>{formatDisplayDate(payment.date)}</div>
                        <div className="text-[10px] text-slate-400">{new Date(payment.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900 text-sm">{payment.consumerName}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{payment.consumerId}</td>
                      <td className="px-4 py-3 text-sm font-bold text-blue-600">Rs. {payment.amount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold bg-blue-100 text-blue-700">
                          {payment.method}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold bg-blue-100 text-blue-700">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const receiptData: ReceiptData = {
                                receiptNo: payment.receiptNo,
                                billNo: 'BILL-' + payment.receiptNo.split('-')[2],
                                date: formatReceiptDate(payment.date),
                                time: formatReceiptTime(payment.date),
                                consumerId: payment.consumerId,
                                consumerName: payment.consumerName,
                                mobile: '9851022456',
                                address: 'Ward 4, Market Chowk',
                                ward: 'Ward 4',
                                meterNo: 'MTR-2022-0110',
                                meterSize: '15mm',
                                previousReading: 1406,
                                currentReading: 1408,
                                consumedUnit: 2,
                                meterStatus: 'NORMAL',
                                minimumCharge: 200.00,
                                consumptionCharge: 16.00,
                                serviceCharge: 50.00,
                                vatTax: 12.00,
                                currentBill: 398.00,
                                penalty: 0,
                                previousDue: 160.00,
                                advanceAdjustment: 0,
                                totalPayable: payment.amount,
                                paymentStatus: 'PAID',
                                paymentMethod: payment.method,
                                amountPaid: payment.amount,
                                dueAmount: 0,
                                advanceAmount: 0,
                                collectedBy: 'Hari Prasad',
                                transactionId: payment.receiptNo,
                              }
                              printReceipt(receiptData)
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            Print
                          </button>
                          <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-100">
              {PAYMENT_HISTORY.map((payment) => (
                <div key={payment.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-mono text-xs text-blue-600 font-bold">{payment.receiptNo}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {formatDisplayDate(payment.date)} • {new Date(payment.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className="inline-flex items-center rounded-full px-2 py-1 text-[9px] font-bold bg-blue-100 text-blue-700">
                      <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
                      PAID
                    </span>
                  </div>
                  <div className="space-y-2 mb-3">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{payment.consumerName}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{payment.consumerId}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Amount Paid</span>
                      <span className="text-base font-extrabold text-blue-600">Rs. {payment.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Payment Method</span>
                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold bg-blue-100 text-blue-700">
                        {payment.method}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const receiptData: ReceiptData = {
                          receiptNo: payment.receiptNo,
                          billNo: 'BILL-' + payment.receiptNo.split('-')[2],
                          date: formatDisplayDate(payment.date),
                          time: new Date(payment.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                          consumerName: payment.consumerName,
                          consumerId: payment.consumerId,
                          address: 'Ward 4, Market Chowk',
                          mobile: '9851022456',
                          meterNo: 'MTR-2022-0110',
                          meterSize: '15mm',
                          ward: 'Ward 4',
                          previousReading: 1406,
                          currentReading: 1408,
                          consumedUnit: 2,
                          meterStatus: 'NORMAL',
                          minimumCharge: 200.00,
                          consumptionCharge: 16.00,
                          serviceCharge: 50.00,
                          vatTax: 12.00,
                          currentBill: 398.00,
                          penalty: 0,
                          previousDue: 160.00,
                          totalPayable: payment.amount,
                          paymentMethod: payment.method,
                          amountPaid: payment.amount,
                          dueAmount: 0,
                          advanceAmount: 0,
                          collectedBy: 'Hari Prasad',
                          transactionId: payment.receiptNo,
                        }
                        printReceipt(receiptData)
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print Receipt
                    </button>
                    <button className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 px-5 py-3 text-center">
              <Link
                to="/meter-reader/payment-history"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
              >
                View Complete Payment History
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
        )}
    </div>
  )
}
