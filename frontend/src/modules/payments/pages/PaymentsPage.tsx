import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ClipboardList, UserCheck, UserX, Banknote, Eye, CheckCircle2, Ban, X, Download,
  FileText, Search,
} from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, DataTable, StatCard, StatusBadge } from '@/components/shared'

interface PaymentRecord {
  id: number
  paymentId: string
  consumerName: string
  consumerPhone: string
  billNumber: string
  amount: number
  paymentMethod: string
  transactionId: string
  submittedDate: string
  status: 'pending' | 'verified' | 'rejected'
  consumerId: string
  address: string
  billingMonth: string
  dueDate: string
  consumption: string
  proofImage?: string
}

const mockPayments: PaymentRecord[] = [
  { id: 1, paymentId: 'PAY-001', consumerName: 'Ram Bahadur Thapa', consumerPhone: '9841234567', billNumber: 'BILL-2025-00124', amount: 1250, paymentMethod: 'eSewa', transactionId: 'ESW-8A3F2B', submittedDate: '2026-06-19', status: 'pending', consumerId: 'CNS-001', address: 'Ward 3, Main Road', billingMonth: 'Jestha 2082', dueDate: '2026-07-15', consumption: '32 KL' },
  { id: 2, paymentId: 'PAY-002', consumerName: 'Sita Tamang', consumerPhone: '9812345678', billNumber: 'BILL-2025-00125', amount: 850, paymentMethod: 'Cash', transactionId: '—', submittedDate: '2026-06-19', status: 'pending', consumerId: 'CNS-002', address: 'Ward 2, Lakeside', billingMonth: 'Jestha 2082', dueDate: '2026-07-15', consumption: '18 KL' },
  { id: 3, paymentId: 'PAY-003', consumerName: 'Kumar Rai', consumerPhone: '9851023456', billNumber: 'BILL-2025-00126', amount: 3350, paymentMethod: 'Khalti', transactionId: 'KHT-7D1E9C', submittedDate: '2026-06-18', status: 'pending', consumerId: 'CNS-003', address: 'Ward 4, Market Chowk', billingMonth: 'Jestha 2082', dueDate: '2026-07-15', consumption: '67 KL' },
  { id: 4, paymentId: 'PAY-004', consumerName: 'Maya Magar', consumerPhone: '9800112233', billNumber: 'BILL-2025-00127', amount: 2100, paymentMethod: 'Fonepay', transactionId: 'FNP-4B5C8A', submittedDate: '2026-06-18', status: 'verified', consumerId: 'CNS-004', address: 'Ward 1, Hillside', billingMonth: 'Baishakh 2082', dueDate: '2026-06-15', consumption: '45 KL' },
  { id: 5, paymentId: 'PAY-005', consumerName: 'Bikram Gurung', consumerPhone: '9851098765', billNumber: 'BILL-2025-00128', amount: 500, paymentMethod: 'Bank Transfer', transactionId: 'BTX-9A2D7F', submittedDate: '2026-06-17', status: 'rejected', consumerId: 'CNS-005', address: 'Ward 3, Shanti Nagar', billingMonth: 'Baishakh 2082', dueDate: '2026-06-15', consumption: '10 KL' },
  { id: 6, paymentId: 'PAY-006', consumerName: 'Sita Tamang', consumerPhone: '9812345678', billNumber: 'BILL-2025-00129', amount: 850, paymentMethod: 'Cash', transactionId: '—', submittedDate: '2026-06-17', status: 'pending', consumerId: 'CNS-002', address: 'Ward 2, Lakeside', billingMonth: 'Baishakh 2082', dueDate: '2026-06-15', consumption: '18 KL' },
  { id: 7, paymentId: 'PAY-007', consumerName: 'Ram Bahadur Thapa', consumerPhone: '9841234567', billNumber: 'BILL-2025-00130', amount: 1250, paymentMethod: 'eSewa', transactionId: 'ESW-2C4D6E', submittedDate: '2026-06-16', status: 'verified', consumerId: 'CNS-001', address: 'Ward 3, Main Road', billingMonth: 'Chaitra 2081', dueDate: '2026-05-15', consumption: '30 KL' },
  { id: 8, paymentId: 'PAY-008', consumerName: 'Maya Magar', consumerPhone: '9800112233', billNumber: 'BILL-2025-00131', amount: 2100, paymentMethod: 'Cheque', transactionId: 'CHQ-001234', submittedDate: '2026-06-15', status: 'pending', consumerId: 'CNS-004', address: 'Ward 1, Hillside', billingMonth: 'Chaitra 2081', dueDate: '2026-05-15', consumption: '45 KL' },
]

export default function PaymentsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [methodFilter, setMethodFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [provinceFilter, setProvinceFilter] = useState('All')
  const [districtFilter, setDistrictFilter] = useState('All')
  const [municipalityFilter, setMunicipalityFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [drawerRecord, setDrawerRecord] = useState<PaymentRecord | null>(null)
  const [processingId, setProcessingId] = useState<number | null>(null)

  const walletMethods = ['eSewa', 'Khalti', 'Fonepay']
  const bankMethods = ['Bank Transfer', 'Cheque']

  const filtered = useMemo(() => {
    let list = [...mockPayments]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(
        (r) =>
          r.consumerName.toLowerCase().includes(q) ||
          r.paymentId.toLowerCase().includes(q) ||
          r.transactionId.toLowerCase().includes(q) ||
          r.billNumber.toLowerCase().includes(q),
      )
    }
    if (statusFilter !== 'All') {
      list = list.filter((r) => r.status === statusFilter.toLowerCase())
    }
    if (methodFilter !== 'All') {
      list = list.filter((r) => r.paymentMethod === methodFilter)
    }
    if (categoryFilter === 'Wallet') {
      list = list.filter((r) => walletMethods.includes(r.paymentMethod))
    } else if (categoryFilter === 'Bank') {
      list = list.filter((r) => bankMethods.includes(r.paymentMethod))
    } else if (categoryFilter === 'Cash') {
      list = list.filter((r) => r.paymentMethod === 'Cash')
    }
    return list
  }, [search, statusFilter, methodFilter, categoryFilter])

  const totalPages = Math.ceil(filtered.length / 10)
  const paginated = filtered.slice((page - 1) * 10, page * 10)

  const stats = useMemo(() => {
    const pending = mockPayments.filter((r) => r.status === 'pending').length
    const verified = mockPayments.filter((r) => r.status === 'verified').length
    const rejected = mockPayments.filter((r) => r.status === 'rejected').length
    const today = mockPayments.filter((r) => r.submittedDate === new Date().toISOString().slice(0, 10)).length
    const todayCollection = mockPayments
      .filter((r) => r.status !== 'rejected' && r.submittedDate === new Date().toISOString().slice(0, 10))
      .reduce((sum, r) => sum + r.amount, 0)
    return { pending, verified, rejected, today, todayCollection }
  }, [])

  const allSelected = paginated.length > 0 && selected.size === paginated.length
  const someSelected = selected.size > 0

  const toggleAll = () => {
    if (allSelected) {
      setSelected(new Set())
    } else {
      setSelected(new Set(paginated.map((r) => r.id)))
    }
  }

  const toggleOne = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const bulkVerify = () => {
    selected.forEach((id) => {
      const r = mockPayments.find((p) => p.id === id)
      if (r) r.status = 'verified'
    })
    setSelected(new Set())
  }

  const bulkReject = () => {
    selected.forEach((id) => {
      const r = mockPayments.find((p) => p.id === id)
      if (r) r.status = 'rejected'
    })
    setSelected(new Set())
  }

  const handleVerify = (id: number) => {
    setProcessingId(id)
    setTimeout(() => {
      const r = mockPayments.find((p) => p.id === id)
      if (r) r.status = 'verified'
      setProcessingId(null)
      setDrawerRecord(null)
    }, 600)
  }

  const handleReject = (id: number) => {
    setProcessingId(id)
    setTimeout(() => {
      const r = mockPayments.find((p) => p.id === id)
      if (r) r.status = 'rejected'
      setProcessingId(null)
      setDrawerRecord(null)
    }, 600)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Payment Verification"
        description="Review and verify incoming payment submissions"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => navigate('/payments/record')}>
              <Banknote className="h-4 w-4" /> Record Payment
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Pending Verification" value={stats.pending} icon={ClipboardList} variant="amber" status="Needs Review" />
        <StatCard label="Verified Today" value={stats.verified} icon={UserCheck} variant="emerald" status="Approved" />
        <StatCard label="Rejected Today" value={stats.rejected} icon={UserX} variant="rose" status="Declined" />
        <StatCard label="Today's Collection" value={`Rs. ${stats.todayCollection.toLocaleString()}`} icon={Banknote} variant="blue" status="Collected" />
      </div>

      <FilterPanel
        title="Search Payments"
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search consumer, payment ID, transaction ID..."
        onReset={() => { setSearch(''); setStatusFilter('All'); setMethodFilter('All'); setCategoryFilter('All'); setDateFrom(''); setDateTo(''); setPage(1) }}
        filters={
          <>
            <FilterPanelSelect label="Status" value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1) }} options={['All', 'Pending', 'Verified', 'Rejected']} />
            <FilterPanelSelect label="Payment Method" value={methodFilter} onChange={(v) => { setMethodFilter(v); setPage(1) }} options={['All', 'Cash', 'eSewa', 'Khalti', 'Fonepay', 'Bank Transfer', 'Cheque']} />
            <FilterPanelSelect label="Wallet / Bank" value={categoryFilter} onChange={(v) => { setCategoryFilter(v); setPage(1) }} options={['All', 'Wallet', 'Bank', 'Cash']} />
            <FilterPanelSelect label="Province" value={provinceFilter} onChange={(v) => { setProvinceFilter(v); setPage(1) }} options={['All', 'Bagmati', 'Gandaki', 'Koshi']} />
            <FilterPanelSelect label="District" value={districtFilter} onChange={(v) => { setDistrictFilter(v); setPage(1) }} options={['All', 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Kaski']} />
            <FilterPanelSelect label="Municipality" value={municipalityFilter} onChange={(v) => { setMunicipalityFilter(v); setPage(1) }} options={['All', 'Kathmandu MC', 'Lalitpur MC', 'Bhaktapur MC', 'Pokhara MC']} />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Date Range</span>
              <div className="flex items-center gap-1">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9 w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <span className="text-xs text-slate-400">to</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9 w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
            </div>
          </>
        }
      />

      {someSelected && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 shadow-sm">
          <span className="text-sm font-semibold text-blue-800">{selected.size} selected</span>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={bulkVerify} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition hover:bg-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Verify Selected
            </button>
            <button type="button" onClick={bulkReject} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700">
              <Ban className="h-3.5 w-3.5" /> Reject Selected
            </button>
            <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">
              <Download className="h-3.5 w-3.5" /> Export Selected
            </button>
          </div>
        </div>
      )}

      <Panel
        title="Payment Verification Queue"
        description="Review payment submissions before approving"
        footer={
          filtered.length > 0 && (
            <TableFooter
              from={(page - 1) * 10 + 1}
              to={Math.min(page * 10, filtered.length)}
              total={filtered.length}
              page={page}
              pages={totalPages}
              onPageChange={setPage}
            />
          )
        }
      >
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-10 px-4">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th>Payment ID</th>
                <th>Consumer</th>
                <th>Bill Number</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Transaction ID</th>
                <th>Submitted Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((row) => (
                <tr key={row.id} className={`transition ${selected.has(row.id) ? 'bg-blue-50/50' : ''}`}>
                  <td className="px-4">
                    <input
                      type="checkbox"
                      checked={selected.has(row.id)}
                      onChange={() => toggleOne(row.id)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td><span className="font-mono text-xs font-semibold text-slate-800">{row.paymentId}</span></td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.consumerName} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-900">{row.consumerName}</p>
                        <p className="text-[11px] text-slate-400">{row.consumerPhone}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className="font-mono text-xs text-slate-600">{row.billNumber}</span></td>
                  <td><span className="font-semibold text-slate-800">Rs. {row.amount.toLocaleString()}</span></td>
                  <td><span className="badge badge-blue">{row.paymentMethod}</span></td>
                  <td><span className="font-mono text-xs text-slate-500">{row.transactionId}</span></td>
                  <td className="text-sm text-slate-600">{row.submittedDate}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDrawerRecord(row)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {row.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleVerify(row.id)}
                            disabled={processingId === row.id}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                          >
                            {processingId === row.id ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(row.id)}
                            disabled={processingId === row.id}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                          >
                            <Ban className="h-3.5 w-3.5" /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-sm text-slate-500">No payment records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Verification Drawer */}
      {drawerRecord && (
        <PaymentVerificationDrawer
          record={drawerRecord}
          onClose={() => setDrawerRecord(null)}
          onVerify={handleVerify}
          onReject={handleReject}
          processing={processingId === drawerRecord.id}
        />
      )}
    </div>
  )
}

function PaymentVerificationDrawer({
  record,
  onClose,
  onVerify,
  onReject,
  processing,
}: {
  record: PaymentRecord
  onClose: () => void
  onVerify: (id: number) => void
  onReject: (id: number) => void
  processing: boolean
}) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Payment Verification</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.paymentId} · {record.billNumber}</p>
          </div>
          <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Consumer Information */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">Consumer Information</h3>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={record.consumerName} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">{record.consumerName}</p>
                <p className="text-xs text-slate-500">{record.consumerId}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Phone</span>
                <span className="font-medium text-slate-800">{record.consumerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Address</span>
                <span className="font-medium text-slate-800">{record.address}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Bill Information */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-600">Bill Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Bill Number</span>
                <span className="font-mono font-medium text-slate-800">{record.billNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Billing Month</span>
                <span className="font-medium text-slate-800">{record.billingMonth}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Consumption</span>
                <span className="font-medium text-slate-800">{record.consumption}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Due Date</span>
                <span className="font-medium text-slate-800">{record.dueDate}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5">
                <span className="font-semibold text-slate-700">Total Amount</span>
                <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Payment Information */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">Payment Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Method</span>
                <span className="badge badge-blue">{record.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction ID</span>
                <span className="font-mono font-medium text-slate-800">{record.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Submitted Date</span>
                <span className="font-medium text-slate-800">{record.submittedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Payment Proof */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-600">Payment Proof Screenshot</h3>
            <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8">
              <div className="text-center">
                <FileText className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-500">Payment Receipt</p>
                <p className="text-xs text-slate-400 mt-1">{record.paymentMethod} · {record.transactionId !== '—' ? record.transactionId : 'Cash'}</p>
                <button type="button" className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50">
                  <Download className="h-3.5 w-3.5" /> View Receipt
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-200 px-5 py-4">
          {record.status === 'pending' ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onReject(record.id)}
                disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
              >
                <Ban className="h-4 w-4" />
                Reject Payment
              </button>
              <button
                type="button"
                disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-amber-200 bg-white px-4 py-2.5 text-sm font-bold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50"
              >
                <FileText className="h-4 w-4" />
                Request More Info
              </button>
              <button
                type="button"
                onClick={() => onVerify(record.id)}
                disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {processing ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <CheckCircle2 className="h-4 w-4" />}
                Verify Payment
              </button>
            </div>
          ) : (
            <button type="button" onClick={onClose} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
              Close
            </button>
          )}
        </div>
      </div>
    </>
  )
}
