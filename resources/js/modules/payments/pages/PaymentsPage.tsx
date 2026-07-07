import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import {
  ClipboardList, UserCheck, UserX, Banknote, Eye, CheckCircle2, Ban, X, Download,
  FileText, Loader2,
} from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, StatCard, StatusBadge } from '@/components/shared'
import { fetchPayments, fetchPaymentStats, verifyPayment, rejectPayment, requestInfoPayment, type PaymentStats } from '../services/paymentService'
import type { Payment } from '@/types'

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
}

function toRecord(p: Payment): PaymentRecord {
  return {
    id: p.id,
    paymentId: p.payment_id ?? `PAY-${String(p.id).padStart(3, '0')}`,
    consumerName: p.consumer?.name ?? '',
    consumerPhone: p.consumer?.phone ?? '',
    billNumber: p.bill?.bill_number ?? '',
    amount: p.amount,
    paymentMethod: p.payment_method,
    transactionId: p.transaction_id ?? '—',
    submittedDate: p.created_at?.split(' ')[0] ?? p.payment_date,
    status: (p.payment_status === 'completed' ? 'verified' : p.payment_status) as 'pending' | 'verified' | 'rejected',
    consumerId: p.consumer?.consumer_code ?? `CNS-${String(p.consumer_id).padStart(3, '0')}`,
    address: p.consumer?.address ?? '',
    billingMonth: p.bill?.billing_period_end
      ? new Date(p.bill.billing_period_end).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : '',
    dueDate: p.bill?.due_date ?? '',
    consumption: p.bill != null ? `${p.bill.consumption} KL` : '',
  }
}

export default function PaymentsPage() {
  const navigate = useNavigate()
  const t = useT()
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
  const [rejectModal, setRejectModal] = useState<{ id: number; paymentId: string } | { bulk: number[] } | null>(null)
  const [rejectNotes, setRejectNotes] = useState('')
  const [infoModal, setInfoModal] = useState<{ id: number; paymentId: string } | null>(null)
  const [infoNotes, setInfoNotes] = useState('')
  const [payments, setPayments] = useState<Payment[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<PaymentStats | null>(null)

  const walletMethods = ['eSewa', 'Khalti', 'Fonepay']
  const bankMethods = ['Bank Transfer', 'Cheque']

  const loadPayments = () => {
    setLoading(true)
    const method = methodFilter !== 'All' ? methodFilter : undefined
    const status = statusFilter !== 'All' ? statusFilter.toLowerCase() : undefined
    let effectiveMethod: string | undefined = method
    if (!method && categoryFilter !== 'All') {
      if (categoryFilter === 'Cash') effectiveMethod = 'Cash'
      else if (categoryFilter === 'Wallet') effectiveMethod = undefined // multi-method not supported by API
      else if (categoryFilter === 'Bank') effectiveMethod = undefined
    }
    fetchPayments({
      page,
      per_page: 10,
      search: search || undefined,
      payment_method: effectiveMethod,
      payment_status: status,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined,
    })
      .then((res) => {
        setPayments(res.data)
        setTotal(res.total)
        setTotalPages(res.last_page)
      })
      .catch(() => {
        setPayments([])
        setTotal(0)
        setTotalPages(0)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadPayments()
  }, [page, statusFilter, methodFilter, categoryFilter, dateFrom, dateTo])

  useEffect(() => {
    fetchPaymentStats().then(setStats).catch(() => {})
  }, [])

  const handleSearch = () => {
    setPage(1)
    loadPayments()
  }

  const filtered = payments
  const paginated = filtered

  const allSelected = paginated.length > 0 && selected.size === paginated.length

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
      verifyPayment(id).catch(() => {})
    })
    setSelected(new Set())
    setTimeout(loadPayments, 500)
  }

  const bulkReject = () => {
    setRejectNotes('')
    setRejectModal({ bulk: Array.from(selected) })
  }

  const handleVerify = (id: number) => {
    setProcessingId(id)
    verifyPayment(id)
      .then(() => {
        loadPayments()
        setDrawerRecord(null)
      })
      .catch(() => {})
      .finally(() => setProcessingId(null))
  }

  const handleReject = (id: number, paymentId?: string) => {
    setRejectNotes('')
    setRejectModal({ id, paymentId: paymentId ?? `PAY-${String(id).padStart(3,'0')}` })
  }

  const handleRequestInfo = (id: number, paymentId: string) => {
    setInfoNotes('')
    setInfoModal({ id, paymentId })
  }

  const confirmRequestInfo = () => {
    if (!infoModal) return
    setProcessingId(infoModal.id)
    requestInfoPayment(infoModal.id, infoNotes)
      .then(() => {
        loadPayments()
        setDrawerRecord(null)
        setInfoModal(null)
        setInfoNotes('')
      })
      .catch(() => {})
      .finally(() => setProcessingId(null))
  }

  const confirmReject = () => {
    if (!rejectModal) return
    if ('bulk' in rejectModal) {
      const ids = rejectModal.bulk
      setProcessingId(ids[0])
      Promise.all(ids.map((id) => rejectPayment(id, rejectNotes || undefined)))
        .then(() => {
          loadPayments()
          setSelected(new Set())
          setRejectModal(null)
          setRejectNotes('')
        })
        .catch(() => {})
        .finally(() => setProcessingId(null))
    } else {
      setProcessingId(rejectModal.id)
      rejectPayment(rejectModal.id, rejectNotes || undefined)
        .then(() => {
          loadPayments()
          setDrawerRecord(null)
          setRejectModal(null)
          setRejectNotes('')
        })
        .catch(() => {})
        .finally(() => setProcessingId(null))
    }
  }

  const someSelected = selected.size > 0

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t('paymentVerification')}
        description={t('paymentVerification')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => navigate('/payments/record')}>
              <Banknote className="h-4 w-4" /> {t('recordPayment')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label={t('pendingVerification')} value={stats?.pending_count ?? '—'} icon={ClipboardList} variant="amber" status={t('needsAction')} />
        <StatCard label={t('verified')} value={stats?.verified_count ?? '—'} icon={UserCheck} variant="emerald" status={t('approved')} />
        <StatCard label={t('rejected')} value={stats?.rejected_count ?? '—'} icon={UserX} variant="rose" status={t('declined')} />
        <StatCard label={t('dailyCollection')} value={`Rs. ${(stats?.today_collection ?? 0).toLocaleString()}`} icon={Banknote} variant="blue" status={t('collected')} />
      </div>

      <FilterPanel
        title={t('searchPayments')}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('searchPayments')}
        onSearch={handleSearch}
        onReset={() => { setSearch(''); setStatusFilter('All'); setMethodFilter('All'); setCategoryFilter('All'); setDateFrom(''); setDateTo(''); setPage(1); setTimeout(loadPayments, 0) }}
        filters={
          <>
            <FilterPanelSelect label={t('status')} value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1) }} options={[t('all'), t('pending'), t('verified'), t('rejected')]} />
            <FilterPanelSelect label={t('paymentMethod')} value={methodFilter} onChange={(v) => { setMethodFilter(v); setPage(1) }} options={[t('all'), t('paymentCash'), t('paymentEsewa'), t('paymentKhalti'), t('paymentFonepay'), t('paymentBank'), t('paymentCheque')]} />
            <FilterPanelSelect label={t('filterByCategory')} value={categoryFilter} onChange={(v) => { setCategoryFilter(v); setPage(1) }} options={[t('all'), t('wallet'), t('bank'), t('paymentCash')]} />
            <FilterPanelSelect label={t('province')} value={provinceFilter} onChange={(v) => { setProvinceFilter(v); setPage(1) }} options={[t('all'), 'Bagmati', 'Gandaki', 'Koshi']} />
            <FilterPanelSelect label={t('district')} value={districtFilter} onChange={(v) => { setDistrictFilter(v); setPage(1) }} options={[t('all'), 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Kaski']} />
            <FilterPanelSelect label={t('municipality')} value={municipalityFilter} onChange={(v) => { setMunicipalityFilter(v); setPage(1) }} options={[t('all'), 'Kathmandu MC', 'Lalitpur MC', 'Bhaktapur MC', 'Pokhara MC']} />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('dateRange')}</span>
              <div className="flex items-center gap-1">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9 w-[110px] sm:w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <span className="text-xs text-slate-400 shrink-0">to</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9 w-[110px] sm:w-[130px] rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
            </div>
          </>
        }
      />

      {someSelected && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 shadow-sm">
          <span className="text-sm font-semibold text-blue-800">{selected.size} {t('selected')}</span>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={bulkVerify} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition hover:bg-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> {t('verify')} {t('selected')}
            </button>
            <button type="button" onClick={bulkReject} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700">
              <Ban className="h-3.5 w-3.5" /> {t('reject')} {t('selected')}
            </button>
            <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">
              <Download className="h-3.5 w-3.5" /> {t('export')} {t('selected')}
            </button>
          </div>
        </div>
      )}

      <Panel
        title={t('paymentVerification')}
        description={t('description')}
        footer={
          total > 0 && (
            <TableFooter
              from={(page - 1) * 10 + 1}
              to={Math.min(page * 10, total)}
              total={total}
              page={page}
              pages={totalPages}
              onPageChange={setPage}
            />
          )
        }
      >
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-10 px-4">
                    <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  </th>
                  <th>{t('id')}</th>
                  <th>{t('consumer')}</th>
                  <th>{t('billNumber')}</th>
                  <th>{t('amount')}</th>
                  <th>{t('paymentMethod')}</th>
                  <th>{t('transactionId')}</th>
                  <th>{t('paymentDate')}</th>
                  <th>{t('status')}</th>
                  <th>{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((p) => {
                  const row = toRecord(p)
                  return (
                    <tr key={row.id} className={`transition ${selected.has(row.id) ? 'bg-blue-50/50' : ''}`}>
                      <td className="px-4">
                        <input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleOne(row.id)}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      </td>
                      <td><span className="font-mono text-xs font-semibold text-slate-800">{row.paymentId}</span></td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={row.consumerName} size="sm" />
                          <div>
                            <p className="font-semibold text-slate-900">{row.consumerName || '—'}</p>
                            <p className="text-[11px] text-slate-400">{row.consumerPhone}</p>
                          </div>
                        </div>
                      </td>
                      <td><span className="font-mono text-xs text-slate-600">{row.billNumber || '—'}</span></td>
                      <td><span className="font-semibold text-slate-800">Rs. {row.amount.toLocaleString()}</span></td>
                      <td><span className="badge badge-blue">{row.paymentMethod}</span></td>
                      <td><span className="font-mono text-xs text-slate-500">{row.transactionId}</span></td>
                      <td className="text-sm text-slate-600">{row.submittedDate}</td>
                      <td><StatusBadge status={row.status} /></td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => setDrawerRecord(row)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">
                            <Eye className="h-3.5 w-3.5" /> {t('view')}
                          </button>
                          {row.status === 'pending' && (
                            <>
                              <button type="button" onClick={() => handleVerify(row.id)} disabled={processingId === row.id}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50">
                                {processingId === row.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                                {t('verify')}
                              </button>
                              <button type="button" onClick={() => handleReject(row.id, row.paymentId)} disabled={processingId === row.id}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50">
                                <Ban className="h-3.5 w-3.5" /> {t('reject')}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {paginated.length === 0 && !loading && (
                  <tr>
                    <td colSpan={10} className="py-16 text-center text-sm text-slate-500">{t('noPaymentRecords')}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {drawerRecord && (
        <PaymentVerificationDrawer
          record={drawerRecord}
          onClose={() => setDrawerRecord(null)}
          onVerify={handleVerify}
          onReject={handleReject}
          onRequestInfo={handleRequestInfo}
          processing={processingId === drawerRecord.id}
        />
      )}

      {rejectModal && (
        <RejectModal
          bulk={'bulk' in rejectModal ? rejectModal.bulk.length : undefined}
          paymentId={'bulk' in rejectModal ? undefined : rejectModal.paymentId}
          notes={rejectNotes}
          onNotesChange={setRejectNotes}
          onConfirm={confirmReject}
          onCancel={() => { setRejectModal(null); setRejectNotes('') }}
          processing={'bulk' in rejectModal ? processingId !== null : processingId === rejectModal.id}
        />
      )}

      {infoModal && (
        <InfoModal
          paymentId={infoModal.paymentId}
          notes={infoNotes}
          onNotesChange={setInfoNotes}
          onConfirm={confirmRequestInfo}
          onCancel={() => { setInfoModal(null); setInfoNotes('') }}
          processing={processingId === infoModal.id}
        />
      )}
    </div>
  )
}

function RejectModal({
  bulk, paymentId, notes, onNotesChange, onConfirm, onCancel, processing,
}: {
  bulk?: number
  paymentId?: string
  notes: string
  onNotesChange: (v: string) => void
  onConfirm: () => void
  onCancel: () => void
  processing: boolean
}) {
  const t = useT()
  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl shadow-slate-900/20">
          <div className="px-6 pt-6 pb-4">
            <h3 className="text-lg font-bold text-slate-900">{t('reject')} {bulk ? `${bulk} ${t('payments')}` : t('payment')}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {bulk
                ? `${t('reject')} ${bulk} ${t('payments')}.`
                : `${t('reject')} <span class="font-mono font-semibold text-slate-700">${paymentId}</span>.`
              }
            </p>
          </div>
          <div className="px-6 pb-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              {t('remarks')} <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder={t('placeholderRemark')}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-rose-300 focus:ring-2 focus:ring-rose-100 resize-none"
            />
          </div>
          <div className="flex gap-2 border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={processing}
              className="flex-1 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={processing || !notes.trim()}
              className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
            >
              {processing ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t('confirm') + ' ' + t('reject')}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function InfoModal({
  paymentId, notes, onNotesChange, onConfirm, onCancel, processing,
}: {
  paymentId: string
  notes: string
  onNotesChange: (v: string) => void
  onConfirm: () => void
  onCancel: () => void
  processing: boolean
}) {
  const t = useT()
  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl shadow-slate-900/20">
          <div className="px-6 pt-6 pb-4">
            <h3 className="text-lg font-bold text-slate-900">{t('information')}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {t('information')} <span className="font-mono font-semibold text-slate-700">{paymentId}</span>.
            </p>
          </div>
          <div className="px-6 pb-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              {t('information')} <span className="text-amber-500">*</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder={t('information')}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-100 resize-none"
            />
          </div>
          <div className="flex gap-2 border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={processing}
              className="flex-1 rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={processing || !notes.trim()}
              className="flex-1 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-50"
            >
              {processing ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t('submit')}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function PaymentVerificationDrawer({
  record, onClose, onVerify, onReject, onRequestInfo, processing,
}: {
  record: PaymentRecord
  onClose: () => void
  onVerify: (id: number) => void
  onReject: (id: number, paymentId?: string) => void
  onRequestInfo: (id: number, paymentId: string) => void
  processing: boolean
}) {
  const t = useT()
  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t('paymentVerification')}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.paymentId} · {record.billNumber}</p>
          </div>
          <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">{t('consumerInfo')}</h3>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={record.consumerName} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">{record.consumerName || '—'}</p>
                <p className="text-xs text-slate-500">{record.consumerId}</p>
              </div>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('phone')}</span>
                <span className="font-medium text-slate-800">{record.consumerPhone || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('address')}</span>
                <span className="font-medium text-slate-800">{record.address || '—'}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-600">{t('billDetails')}</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('billNumber')}</span>
                <span className="font-mono font-medium text-slate-800">{record.billNumber || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('billingMonth')}</span>
                <span className="font-medium text-slate-800">{record.billingMonth || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('consumption')}</span>
                <span className="font-medium text-slate-800">{record.consumption || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('dueDate')}</span>
                <span className="font-medium text-slate-800">{record.dueDate || '—'}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5">
                <span className="font-semibold text-slate-700">{t('totalAmount')}</span>
                <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">{t('paymentDetails')}</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('paymentMethod')}</span>
                <span className="badge badge-blue">{record.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('transactionId')}</span>
                <span className="font-mono font-medium text-slate-800">{record.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('paymentDate')}</span>
                <span className="font-medium text-slate-800">{record.submittedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('amount')}</span>
                <span className="font-bold text-slate-900">Rs. {record.amount.toLocaleString()}</span>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-amber-600">{t('documents')}</h3>
            <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8">
              <div className="text-center">
                <FileText className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-2 text-sm font-medium text-slate-500">{t('paymentReceipt')}</p>
                <p className="text-xs text-slate-400 mt-1">{record.paymentMethod} · {record.transactionId !== '—' ? record.transactionId : 'Cash'}</p>
                <button type="button" className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50">
                  <Download className="h-3.5 w-3.5" /> {t('view')} {t('receipt')}
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          {record.status === 'pending' ? (
            <div className="flex gap-2">
              <button type="button" onClick={() => onReject(record.id, record.paymentId)} disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">
                <Ban className="h-4 w-4" /> {t('reject')} {t('payment')}
              </button>
              <button type="button" onClick={() => onRequestInfo(record.id, record.paymentId)} disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-amber-200 bg-white px-4 py-2.5 text-sm font-bold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50">
                <FileText className="h-4 w-4" /> {t('information')}
              </button>
              <button type="button" onClick={() => onVerify(record.id)} disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50">
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {t('verify')} {t('payment')}
              </button>
            </div>
          ) : (
            <button type="button" onClick={onClose} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
              {t('close')}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
