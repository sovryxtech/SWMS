import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import {
  Banknote, Wallet, TrendingUp, AlertTriangle, Eye, Printer, Download, X, FileText, Calendar, Loader2,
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
import { fetchPayments, fetchPaymentStats, type PaymentStats } from '../services/paymentService'
import type { Payment } from '@/types'

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.position = 'static'
  clone.style.left = ''
  clone.style.top = ''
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
    `<body>${clone.outerHTML}</body></html>`,
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

function fmtTime(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

function fmtDate(d: Date): string {
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${String(d.getDate()).padStart(2, '0')}-${m[d.getMonth()]}-${d.getFullYear()}`
}

function paidMethodLabel(m: string): string {
  const map: Record<string, string> = { cash: 'Cash', eSewa: 'eSewa', esewa: 'eSewa', khalti: 'Khalti', fonepay: 'Fonepay', bank_transfer: 'Bank Transfer', cheque: 'Cheque' }
  return map[m?.toLowerCase()] ?? m ?? ''
}

function statusLabel(s: string): string {
  const map: Record<string, string> = { pending: 'pending', verified: 'verified', rejected: 'rejected', manual_payment: 'manual_payment', refunded: 'refunded', partial: 'partial' }
  return map[s?.toLowerCase()] ?? s ?? ''
}

function billingMonthLabel(dateStr: string): string {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export default function PaymentHistoryPage() {
  const navigate = useNavigate()
  const t = useT()
  const [search, setSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const [drawerRecord, setDrawerRecord] = useState<Payment | null>(null)
  const [printRecord, setPrintRecord] = useState<Payment | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [stats, setStats] = useState<PaymentStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [paginator, setPaginator] = useState({ total: 0, last_page: 1, from: 0, to: 0 })
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const statsLoaded = useRef(false)
  const filters = { search, methodFilter, statusFilter, dateFrom, dateTo }

  const load = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const params: Record<string, any> = { page: p, per_page: 15 }
      if (search) params.search = search
      if (methodFilter) params.payment_method = methodFilter.toLowerCase().replace(/\s+/g, '_')
      if (statusFilter) params.payment_status = statusFilter.toLowerCase().replace(/\s+/g, '_')
      if (dateFrom) params.date_from = dateFrom
      if (dateTo) params.date_to = dateTo
      const [res, statsRes] = await Promise.all([
        fetchPayments(params),
        statsLoaded.current ? Promise.resolve(null) : fetchPaymentStats(),
      ])
      setPayments(res.data)
      setPaginator({ total: res.total, last_page: res.last_page, from: res.from, to: res.to })
      if (statsRes) { setStats(statsRes); statsLoaded.current = true }
    } catch { setPayments([]) }
    setLoading(false)
  }, [search, methodFilter, statusFilter, dateFrom, dateTo])

  useEffect(() => {
    clearTimeout(searchTimer.current)
    if (page === 1) {
      load(1)
    } else {
      setPage(1)
      searchTimer.current = setTimeout(() => load(1), 300)
    }
    return () => clearTimeout(searchTimer.current)
  }, [search, methodFilter, statusFilter, dateFrom, dateTo, load])

  useEffect(() => {
    if (page !== 1) load(page)
  }, [page])

  useEffect(() => {
    if (printRecord) {
      setTimeout(() => { popupPrint('history-receipt-print'); setPrintRecord(null) }, 100)
    }
  }, [printRecord])

  const buildReceiptData = useCallback((record: Payment): BillDocumentData => ({
    docType: 'payment_receipt',
    officeName: 'Water Supply Office',
    municipalityName: 'Sample Municipality',
    receiptNumber: record.receipt_number,
    billNumber: record.bill?.bill_number ?? `BILL-${record.bill_id}`,
    receiptDate: fmtDate(new Date(record.payment_date)),
    receiptTime: fmtTime(new Date(record.created_at ?? record.payment_date)),
    consumerId: record.consumer?.consumer_code ?? `CNS-${record.consumer_id}`,
    consumerName: record.consumer?.name ?? '',
    address: record.consumer?.address ?? '',
    mobile: record.consumer?.phone ?? '',
    currentBill: record.bill?.total_amount ?? record.amount,
    penalty: record.bill?.penalty ?? 0,
    previousDue: 0,
    totalPayable: record.bill?.total_amount ?? record.amount,
    paymentStatus: record.payment_status === 'verified' ? 'PAID' : 'PARTIAL',
    paymentMethod: paidMethodLabel(record.payment_method),
    amountPaid: record.amount,
    dueAmount: record.bill ? Math.max((record.bill.total_amount ?? 0) - record.amount, 0) : 0,
    collectedBy: record.received_by ?? 'Admin',
    transactionId: record.transaction_id ?? '—',
    collectionDate: fmtDate(new Date(record.payment_date)),
    collectionTime: fmtTime(new Date(record.created_at ?? record.payment_date)),
  }), [])

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t('paymentHistory')}
        description={t('pastPayments')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => navigate('/payments/record')}>
              <Banknote className="h-4 w-4" /> {t('recordPayment')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label={t('totalCollection')} value={stats ? `Rs. ${(stats.total_collection ?? 0).toLocaleString()}` : '—'} icon={Wallet} variant="blue" status={t('allTime')} />
        <StatCard label={t('dailyCollection')} value={stats ? `Rs. ${(stats.today_collection ?? 0).toLocaleString()}` : '—'} icon={Banknote} variant="emerald" status={t('today')} />
        <StatCard label={t('monthlyCollection')} value={stats ? `Rs. ${(stats.monthly_collection ?? 0).toLocaleString()}` : '—'} icon={TrendingUp} variant="cyan" status={t('thisMonth')} />
        <StatCard label={t('outstandingAmount')} value={stats ? `Rs. ${(stats.outstanding_balance ?? 0).toLocaleString()}` : '—'} icon={AlertTriangle} variant="rose" status={t('pending')} />
      </div>

      <FilterPanel
        title={t('paymentHistory')}
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPage(1) }}
        searchPlaceholder={t('searchPayments')}
        onReset={() => { setSearch(''); setMethodFilter(''); setStatusFilter(''); setDateFrom(''); setDateTo(''); setPage(1) }}
        extraActions={
          <button type="button"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> {t('exportExcel')}
          </button>
        }
        filters={
          <>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('paymentMethod')}</span>
              <select value={methodFilter} onChange={(e) => { setMethodFilter(e.target.value); setPage(1) }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                <option value="">{t('all')}</option>
                {[t('paymentCash'), t('paymentEsewa'), t('paymentKhalti'), t('paymentFonepay'), t('paymentBank'), t('paymentCheque')].map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('status')}</span>
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                <option value="">{t('all')}</option>
                {[t('verified'), t('pending'), t('rejected')].map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('dateRange')}</span>
              <div className="flex items-center gap-1">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <span className="text-xs text-slate-400">to</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
            </div>
          </>
        }
      />

      <Panel
        title={t('paymentHistory')}
        description={t('paymentDetails')}
        footer={
          paginator.total > 0 && (
            <TableFooter
              from={paginator.from}
              to={paginator.to}
              total={paginator.total}
              page={page}
              pages={paginator.last_page}
              onPageChange={setPage}
            />
          )
        }
      >
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('receiptNumber')}</th>
                <th>{t('id')}</th>
                <th>{t('consumer')}</th>
                <th>{t('consumerId')}</th>
                <th>{t('billNumber')}</th>
                <th>{t('billingMonth')}</th>
                <th>{t('amount')}</th>
                <th>{t('paymentMethod')}</th>
                <th>{t('transactionId')}</th>
                <th>{t('paymentDate')}</th>
                <th>{t('collectedBy')}</th>
                <th>{t('status')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={13} className="py-16 text-center text-sm text-slate-500"><Loader2 className="inline h-5 w-5 animate-spin mr-2" />{t('loading')}</td></tr>
              ) : payments.map((row) => (
                <tr key={row.id} className="transition hover:bg-slate-50">
                  <td><span className="font-mono text-xs font-semibold text-slate-800">{row.receipt_number}</span></td>
                  <td><span className="font-mono text-xs text-slate-600">{row.payment_id ?? `PAY-${String(row.id).padStart(3, '0')}`}</span></td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.consumer?.name ?? ''} size="sm" />
                      <span className="font-semibold text-slate-900">{row.consumer?.name ?? `Consumer #${row.consumer_id}`}</span>
                    </div>
                  </td>
                  <td><span className="font-mono text-xs text-slate-500">{row.consumer?.consumer_code ?? `CNS-${row.consumer_id}`}</span></td>
                  <td><span className="font-mono text-xs text-slate-600">{row.bill?.bill_number ?? `BILL-${row.bill_id}`}</span></td>
                  <td className="text-sm text-slate-600">{billingMonthLabel(row.bill?.billing_period_end ?? '')}</td>
                  <td><span className="font-semibold text-slate-800">Rs. {row.amount.toLocaleString()}</span></td>
                  <td><span className="badge badge-blue">{paidMethodLabel(row.payment_method)}</span></td>
                  <td><span className="font-mono text-xs text-slate-500">{row.transaction_id ?? '—'}</span></td>
                  <td className="text-sm text-slate-600">{row.payment_date}</td>
                  <td className="text-sm text-slate-600">{row.received_by ?? '—'}</td>
                  <td><StatusBadge status={statusLabel(row.payment_status)} /></td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setDrawerRecord(row)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">
                        <Eye className="h-3.5 w-3.5" /> {t('view')}
                      </button>
                      <button type="button" onClick={() => setPrintRecord(row)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100">
                        <Printer className="h-3.5 w-3.5" /> {t('print')}
                      </button>
                      <button type="button" onClick={() => setPrintRecord(row)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100">
                        <Download className="h-3.5 w-3.5" /> {t('download')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && payments.length === 0 && (
                <tr>
                  <td colSpan={13} className="py-16 text-center text-sm text-slate-500">{t('noPaymentRecords')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {drawerRecord && (
        <PaymentDetailsDrawer
          record={drawerRecord}
          onClose={() => setDrawerRecord(null)}
          onPrint={() => { const r = drawerRecord; setDrawerRecord(null); setTimeout(() => setPrintRecord(r), 50) }}
        />
      )}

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
  record: Payment
  onClose: () => void
  onPrint?: () => void
}) {
  const consumerName = record.consumer?.name ?? `Consumer #${record.consumer_id}`
  const consumerCode = record.consumer?.consumer_code ?? `CNS-${record.consumer_id}`
  const consumerPhone = record.consumer?.phone ?? '—'
  const consumerAddress = record.consumer?.address ?? '—'
  const billNumber = record.bill?.bill_number ?? `BILL-${record.bill_id}`
  const billingMonth = billingMonthLabel(record.bill?.billing_period_end ?? '')
  const consumption = record.bill?.consumption ? `${record.bill.consumption} KL` : '—'
  const dueDate = record.bill?.due_date ?? '—'

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Payment Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.receipt_number} · {billNumber}</p>
          </div>
          <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">Consumer Information</h3>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={consumerName} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">{consumerName}</p>
                <p className="text-xs text-slate-500">{consumerCode}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Phone</span>
                <span className="font-medium text-slate-800">{consumerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Address</span>
                <span className="font-medium text-slate-800">{consumerAddress}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-600">Bill Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Bill Number</span>
                <span className="font-mono font-medium text-slate-800">{billNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Billing Month</span>
                <span className="font-medium text-slate-800">{billingMonth}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Consumption</span>
                <span className="font-medium text-slate-800">{consumption}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Due Date</span>
                <span className="font-medium text-slate-800">{dueDate}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">Payment Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Receipt Number</span>
                <span className="font-mono font-medium text-slate-800">{record.receipt_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction ID</span>
                <span className="font-mono font-medium text-slate-800">{record.transaction_id ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Method</span>
                <span className="badge badge-blue">{paidMethodLabel(record.payment_method)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount</span>
                <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Date</span>
                <span className="font-medium text-slate-800">{record.payment_date}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-600">Audit Information</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Received By</span>
                <span className="font-medium text-slate-800">{record.received_by ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Status</span>
                <StatusBadge status={statusLabel(record.payment_status)} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recorded Date</span>
                <span className="font-medium text-slate-800">{record.created_at ? new Date(record.created_at).toLocaleString() : '—'}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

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
                  <span className="font-semibold text-slate-800">{record.receipt_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Consumer</span>
                  <span className="font-semibold text-slate-800">{consumerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Bill No.</span>
                  <span className="font-semibold text-slate-800">{billNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount</span>
                  <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Method</span>
                  <span className="font-semibold text-slate-800">{paidMethodLabel(record.payment_method)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date</span>
                  <span className="font-semibold text-slate-800">{record.payment_date}</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-dashed border-slate-200 text-center">
                <p className="text-[10px] text-slate-400">Thank you for your payment</p>
              </div>
            </div>
          </section>
        </div>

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
