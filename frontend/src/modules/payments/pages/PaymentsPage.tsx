import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, RefreshCw, Download, SlidersHorizontal,
  Banknote, Receipt, Diamond, ClipboardList, CreditCard,
} from 'lucide-react'

// ── Types ─────────────────────────────────────────────────────────────────────

type PaymentStatus = 'due' | 'paid' | 'partial' | 'overdue'

interface ConsumerRow {
  id: number
  consumer_name: string
  consumer_phone: string
  consumer_id: string
  meter_no: string
  last_bill_date: string
  current_bill: number
  due_amount: number
  advance: number
  status: PaymentStatus
}

// ── Mock Data ─────────────────────────────────────────────────────────────────

const mockConsumers: ConsumerRow[] = [
  { id: 1, consumer_name: 'Ram Bahadur Thapa',    consumer_phone: '9841234567', consumer_id: 'CNS-DEMO001', meter_no: 'MTR-2024-0001', last_bill_date: '1-May-2025', current_bill: 850,  due_amount: 1,   advance: 0, status: 'due'     },
  { id: 2, consumer_name: 'Sita Kumari Sharma',   consumer_phone: '9852345678', consumer_id: 'CNS-DEMO002', meter_no: 'MTR-2024-0002', last_bill_date: '1-May-2025', current_bill: 1200, due_amount: 400, advance: 0, status: 'partial' },
  { id: 3, consumer_name: 'Mohan Prasad Adhikari',consumer_phone: '9801234567', consumer_id: 'CNS-DEMO003', meter_no: 'MTR-2024-0003', last_bill_date: '1-May-2025', current_bill: 750,  due_amount: 750, advance: 0, status: 'overdue' },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, string> = {
    due:     'bg-red-100 text-red-700 border border-red-200',
    overdue: 'bg-red-100 text-red-700 border border-red-200',
    partial: 'bg-amber-100 text-amber-700 border border-amber-200',
    paid:    'bg-emerald-100 text-emerald-700 border border-emerald-200',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>
      {status === 'due' || status === 'overdue' ? 'Due' : status === 'partial' ? 'Partial' : 'Paid'}
    </span>
  )
}

function StatCard({ label, value, sub, icon, valueColor }: {
  label: string; value: string; sub?: string; icon: React.ReactNode; valueColor?: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className={`text-2xl font-bold leading-tight ${valueColor ?? 'text-slate-900'}`}>{value}</p>
        {sub && <p className="text-[11px] text-slate-400">{sub}</p>}
      </div>
    </div>
  )
}

// ── Collect Payment Tab ───────────────────────────────────────────────────────

function CollectPaymentTab() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [ward, setWard] = useState('All Wards')
  const [zone, setZone] = useState('All Zones')
  const [billStatus, setBillStatus] = useState('All')
  const [paymentStatus, setPaymentStatus] = useState('All')
  const [searched, setSearched] = useState(true)
  const [results, setResults] = useState<ConsumerRow[]>(mockConsumers)

  const handleSearch = () => {
    const q = query.trim().toLowerCase()
    setResults(mockConsumers.filter((c) => {
      const matchesSearch = !q ||
        c.consumer_name.toLowerCase().includes(q) ||
        c.consumer_id.toLowerCase().includes(q) ||
        c.meter_no.toLowerCase().includes(q) ||
        c.consumer_phone.includes(q)
      const matchesStatus = paymentStatus === 'All' || c.status === paymentStatus.toLowerCase()
      return matchesSearch && matchesStatus
    }))
    setSearched(true)
  }

  const handleReset = () => {
    setQuery('')
    setWard('All Wards')
    setZone('All Zones')
    setBillStatus('All')
    setPaymentStatus('All')
    setResults(mockConsumers)
    setSearched(true)
  }

  return (
    <div className="space-y-4">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total Outstanding" value="Rs. 1"   sub="Across all consumers" valueColor="text-red-600"    icon={<ClipboardList className="h-6 w-6 text-slate-400" />} />
        <StatCard label="Bills Due Today"   value="0"       sub="Consumers"            valueColor="text-orange-500" icon={<Receipt className="h-6 w-6 text-orange-300" />} />
        <StatCard label="Collected Today"   value="Rs. 849" sub="Total collection"     valueColor="text-emerald-600"icon={<Banknote className="h-6 w-6 text-amber-400" />} />
        <StatCard label="Advance Balances"  value="Rs. 0"   sub="Total advance"        valueColor="text-blue-600"   icon={<Diamond className="h-6 w-6 text-blue-300" />} />
      </div>

      {/* Search Consumer Panel */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <Search className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-800">Search Consumer</h3>
        </div>
        <div className="px-5 pt-4 pb-5 space-y-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search by consumer code, name, meter no, mobile..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
          />
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Ward</p>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
              >
                {['All Wards','Ward 1','Ward 2','Ward 3','Ward 4','Ward 5'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Zone</p>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
              >
                {['All Zones','Zone A','Zone B','Zone C'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Bill Status</p>
              <select
                value={billStatus}
                onChange={(e) => setBillStatus(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
              >
                {['All','Generated','Pending'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Payment Status</p>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
              >
                {['All','Due','Paid','Partial','Overdue'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleSearch}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                <Search className="h-4 w-4" /> Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Advanced Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Results */}
      {searched && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Search Results</h3>
              <p className="text-[11px] text-slate-400">Showing consumers with outstanding payments</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> Export
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  {['#','CONSUMER','CONSUMER ID','METER NO','LAST BILL DATE','CURRENT BILL','DUE AMOUNT','ADVANCE','STATUS','ACTION'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((row, idx) => (
                  <tr key={row.id} className="border-b border-slate-100 text-sm hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3.5 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{row.consumer_name}</p>
                      <p className="text-[11px] text-slate-400">{row.consumer_phone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{row.consumer_id}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{row.meter_no}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.last_bill_date}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">Rs. {row.current_bill.toLocaleString()}</td>
                    <td className="px-4 py-3.5 font-bold text-red-600">Rs. {row.due_amount.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-slate-600">Rs. {row.advance.toLocaleString()}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={row.status} /></td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/payments/collect/${row.id}`)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-semibold text-white transition hover:bg-green-700"
                      >
                        Collect Payment
                      </button>
                    </td>
                  </tr>
                ))}
                {results.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-sm text-slate-400">
                      No consumers found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Payment History Tab ───────────────────────────────────────────────────────

const historyRows = [
  { id: 1, receipt: 'RCPT-2025-0012', consumer: 'Ram Bahadur Thapa',     consumer_id: 'CNS-DEMO001', amount: 849, method: 'Cash',   date: '17-Jun-2025', status: 'verified' as const },
  { id: 2, receipt: 'RCPT-2025-0011', consumer: 'Sita Kumari Sharma',    consumer_id: 'CNS-DEMO002', amount: 800, method: 'eSewa',  date: '16-Jun-2025', status: 'verified' as const },
  { id: 3, receipt: 'RCPT-2025-0010', consumer: 'Mohan Prasad Adhikari', consumer_id: 'CNS-DEMO003', amount: 750, method: 'Khalti', date: '15-Jun-2025', status: 'pending'  as const },
]

function PaymentHistoryTab() {
  const [search, setSearch] = useState('')

  const filtered = historyRows.filter((r) => {
    const q = search.toLowerCase()
    return !q || r.receipt.toLowerCase().includes(q) || r.consumer.toLowerCase().includes(q) || r.consumer_id.toLowerCase().includes(q)
  })

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <h3 className="text-sm font-semibold text-slate-900">Payment History</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search receipts..."
              className="h-8 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-green-400 focus:ring-2 focus:ring-green-100 transition"
            />
          </div>
          <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              {['RECEIPT NO','CONSUMER','CONSUMER ID','AMOUNT','METHOD','DATE','STATUS'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id} className="border-b border-slate-100 text-sm hover:bg-slate-50/50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-xs text-green-700">{row.receipt}</td>
                <td className="px-4 py-3.5 font-medium text-slate-800">{row.consumer}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-slate-600">{row.consumer_id}</td>
                <td className="px-4 py-3.5 font-semibold text-slate-900">Rs. {row.amount.toLocaleString()}</td>
                <td className="px-4 py-3.5 text-slate-600">{row.method}</td>
                <td className="px-4 py-3.5 text-slate-600">{row.date}</td>
                <td className="px-4 py-3.5">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    row.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>{row.status}</span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-12 text-center text-sm text-slate-400">No payment records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function PaymentsPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Payments</h1>
          <p className="mt-0.5 text-sm text-slate-500">Collect payments and view payment history.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/payments/record')}
          className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
        >
          <CreditCard className="h-4 w-4" /> Record Payment
        </button>
      </div>

      <CollectPaymentTab />
    </div>
  )
}
