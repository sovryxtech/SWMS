import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Banknote, Wallet, TrendingUp, AlertTriangle, Eye, Printer, Download, X, FileText, Calendar,
} from 'lucide-react'
import {
  FilterPanel,
  Panel,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, StatCard, StatusBadge } from '@/components/shared'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'
import {
  getHistoryRecords,
  onHistoryChanged,
  type PaymentHistoryRecord,
} from '../shared/historyStore'

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const w = window.open('', '_blank', 'width=440,height=820')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Payment Receipt</title>' +
    '<style>' +
    '@page { size: 80mm auto; margin: 0; }' +
    '* { margin:0; padding:0; box-sizing:border-box; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }' +
    'html,body { background:#f5f5f5; display:flex; justify-content:center; padding:20px; }' +
    'body > * { background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.12); }' +
    '@media print { html,body { background:#fff; padding:0; } body > * { box-shadow:none; } }' +
    '</style></head>' +
    `<body>${el.outerHTML}</body></html>`,
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

export default function PaymentHistoryPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [drawerRecord, setDrawerRecord] = useState<PaymentHistoryRecord | null>(null)
  const [records, setRecords] = useState<PaymentHistoryRecord[]>(() => getHistoryRecords())
  const [printRecord, setPrintRecord] = useState<PaymentHistoryRecord | null>(null)

  useEffect(() => {
    return onHistoryChanged(() => setRecords(getHistoryRecords()))
  }, [])

  useEffect(() => {
    if (printRecord) {
      setTimeout(() => { popupPrint('history-receipt-print'); setPrintRecord(null) }, 100)
    }
  }, [printRecord])

  const buildReceiptData = useCallback((record: PaymentHistoryRecord): BillDocumentData => ({
    docType: 'payment_receipt',
    officeName: 'Water Supply Office',
    municipalityName: 'Sample Municipality',
    receiptNumber: record.receiptNumber,
    billNumber: record.billNumber,
    receiptDate: record.paymentDate,
    receiptTime: record.recordedDate.split(' ').slice(1).join(' ') || '',
    consumerId: record.consumerId,
    consumerName: record.consumerName,
    address: record.address,
    mobile: record.consumerPhone,
    currentBill: record.amount,
    previousDue: 0,
    totalPayable: record.amount,
    paymentStatus: 'PAID',
    paymentMethod: record.paymentMethod,
    amountPaid: record.amount,
    dueAmount: 0,
    collectedBy: record.receivedBy,
    transactionId: record.transactionId,
    collectionDate: record.paymentDate,
    collectionTime: record.recordedDate.split(' ').slice(1).join(' ') || '',
  }), [])

  const filtered = useMemo(() => {
    let list = [...records]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(
        (r) =>
          r.consumerName.toLowerCase().includes(q) ||
          r.consumerId.toLowerCase().includes(q) ||
          r.billNumber.toLowerCase().includes(q) ||
          r.receiptNumber.toLowerCase().includes(q) ||
          r.paymentId.toLowerCase().includes(q),
      )
    }
    if (methodFilter !== 'All') {
      list = list.filter((r) => r.paymentMethod === methodFilter)
    }
    if (statusFilter !== 'All') {
      list = list.filter((r) => r.status === statusFilter.toLowerCase().replace(/\s+/g, '_'))
    }
    return list
  }, [search, methodFilter, statusFilter, records])

  const totalPages = Math.ceil(filtered.length / 10)
  const paginated = filtered.slice((page - 1) * 10, page * 10)

  const stats = useMemo(() => {
    const total = records.reduce((s, r) => s + r.amount, 0)
    const today = records
      .filter((r) => r.paymentDate === new Date().toISOString().slice(0, 10))
      .reduce((s, r) => s + r.amount, 0)
    const thisMonth = records
      .filter((r) => r.paymentDate >= `${new Date().toISOString().slice(0, 7)}-01`)
      .reduce((s, r) => s + r.amount, 0)
    const outstanding = 4850
    return { total, today, thisMonth, outstanding }
  }, [records])

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Payment History"
        description="View all processed payments and download receipts"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => navigate('/payments/record')}>
              <Banknote className="h-4 w-4" /> Record Payment
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Total Collection" value={`Rs. ${stats.total.toLocaleString()}`} icon={Wallet} variant="blue" status="Overall" />
        <StatCard label="Today's Collection" value={`Rs. ${stats.today.toLocaleString()}`} icon={Banknote} variant="emerald" status="Today" />
        <StatCard label="Monthly Collection" value={`Rs. ${stats.thisMonth.toLocaleString()}`} icon={TrendingUp} variant="cyan" status="This Month" />
        <StatCard label="Outstanding Balance" value={`Rs. ${stats.outstanding.toLocaleString()}`} icon={AlertTriangle} variant="rose" status="Pending" />
      </div>

      <FilterPanel
        title="Search Payment History"
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by consumer name, ID, bill number, receipt..."
        onReset={() => { setSearch(''); setMethodFilter('All'); setStatusFilter('All'); setPage(1) }}
        extraActions={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export Excel
          </button>
        }
        filters={
          <>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Payment Method</span>
              <select value={methodFilter} onChange={(e) => { setMethodFilter(e.target.value); setPage(1) }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                {['All', 'Cash', 'eSewa', 'Khalti', 'Fonepay', 'Bank Transfer', 'Cheque'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Status</span>
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                {['All', 'Verified', 'Manual Payment', 'Refunded', 'Partial Payment'].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Date Range</span>
              <div className="flex items-center gap-1">
                <input type="date" className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <span className="text-xs text-slate-400">to</span>
                <input type="date" className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
            </div>
          </>
        }
      />

      <Panel
        title="Payment History Records"
        description="Complete list of all processed payments"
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
                <th>Receipt No.</th>
                <th>Payment ID</th>
                <th>Consumer</th>
                <th>Consumer ID</th>
                <th>Bill No.</th>
                <th>Billing Month</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Transaction ID</th>
                <th>Payment Date</th>
                <th>Received By</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((row) => (
                <tr key={row.id} className="transition hover:bg-slate-50">
                  <td><span className="font-mono text-xs font-semibold text-slate-800">{row.receiptNumber}</span></td>
                  <td><span className="font-mono text-xs text-slate-600">{row.paymentId}</span></td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.consumerName} size="sm" />
                      <span className="font-semibold text-slate-900">{row.consumerName}</span>
                    </div>
                  </td>
                  <td><span className="font-mono text-xs text-slate-500">{row.consumerId}</span></td>
                  <td><span className="font-mono text-xs text-slate-600">{row.billNumber}</span></td>
                  <td className="text-sm text-slate-600">{row.billingMonth}</td>
                  <td><span className="font-semibold text-slate-800">Rs. {row.amount.toLocaleString()}</span></td>
                  <td><span className="badge badge-blue">{row.paymentMethod}</span></td>
                  <td><span className="font-mono text-xs text-slate-500">{row.transactionId}</span></td>
                  <td className="text-sm text-slate-600">{row.paymentDate}</td>
                  <td className="text-sm text-slate-600">{row.receivedBy}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => setDrawerRecord(row)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
                        title="View details">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setPrintRecord(row)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                        title="Print receipt">
                        <Printer className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setPrintRecord(row)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                        title="Download receipt PDF">
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={13} className="py-16 text-center text-sm text-slate-500">No payment history found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Payment Details Drawer */}
      {drawerRecord && (
        <PaymentDetailsDrawer
          record={drawerRecord}
          onClose={() => setDrawerRecord(null)}
          onPrint={() => { setDrawerRecord(null); setTimeout(() => setPrintRecord(drawerRecord), 50) }}
        />
      )}

      {/* Hidden receipt for printing */}
      {printRecord && (
        <div id="history-receipt-print" style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          <UnifiedBillDocument data={buildReceiptData(printRecord)} paperWidth="80mm" />
        </div>
      )}
    </div>
  )
}

function PaymentDetailsDrawer({
  record,
  onClose,
  onPrint,
}: {
  record: PaymentHistoryRecord
  onClose: () => void
  onPrint?: () => void
}) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Payment Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.receiptNumber} · {record.billNumber}</p>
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
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Payment Information */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">Payment Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Receipt Number</span>
                <span className="font-mono font-medium text-slate-800">{record.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction ID</span>
                <span className="font-mono font-medium text-slate-800">{record.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Method</span>
                <span className="badge badge-blue">{record.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Date</span>
                <span className="font-medium text-slate-800">{record.paymentDate}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Audit Information */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-600">Audit Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Recorded By</span>
                <span className="font-medium text-slate-800">{record.receivedBy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verified By</span>
                <span className="font-medium text-slate-800">{record.verifiedBy || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recorded Date</span>
                <span className="font-medium text-slate-800">{record.recordedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Verified Date</span>
                <span className="font-medium text-slate-800">{record.verifiedDate || '—'}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Receipt Preview */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">Receipt Preview</h3>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-center border-b border-dashed border-slate-200 pb-3 mb-3">
                <p className="text-xs font-bold text-slate-800">WATER SUPPLY OFFICE</p>
                <p className="text-[10px] text-slate-400">Payment Receipt</p>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Receipt No.</span>
                  <span className="font-semibold text-slate-800">{record.receiptNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Consumer</span>
                  <span className="font-semibold text-slate-800">{record.consumerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Bill No.</span>
                  <span className="font-semibold text-slate-800">{record.billNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount</span>
                  <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Method</span>
                  <span className="font-semibold text-slate-800">{record.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date</span>
                  <span className="font-semibold text-slate-800">{record.paymentDate}</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-dashed border-slate-200 text-center">
                <p className="text-[10px] text-slate-400">Thank you for your payment</p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-200 px-5 py-4">
          <div className="flex gap-3">
            <button type="button" onClick={onPrint}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              <Printer className="h-4 w-4" /> Print Receipt
            </button>
            <button type="button" onClick={onPrint}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
              <Download className="h-4 w-4" /> Download PDF
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
