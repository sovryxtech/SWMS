import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useT } from '@/i18n'
import { ArrowLeft, Search, User, CheckCircle2, Receipt, Calendar, Clock, Wallet, Printer, FileText, ArrowRight, Loader2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'
import { processPayment, searchConsumers, fetchConsumerBills } from '../services/paymentService'
import { fetchConsumer } from '@/modules/consumers/services/consumerService'
import type { Consumer, Bill } from '@/types'

const PAYMENT_METHODS = ['Cash', 'eSewa', 'Khalti', 'Fonepay', 'Bank Transfer', 'Cheque']

const fm = (n: number | string) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function overdueDays(dueDate: string): number {
  const diff = new Date().getTime() - new Date(dueDate).getTime()
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)))
}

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

export default function RecordPaymentPage() {
  const navigate = useNavigate()
  const t = useT()
  const [searchParams] = useSearchParams()
  const consumerIdParam = searchParams.get('consumerId')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState<Consumer[]>([])
  const [consumerBills, setConsumerBills] = useState<Bill[]>([])
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null)
  const [searching, setSearching] = useState(false)
  const [loadingBills, setLoadingBills] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10))
  const [paidAmount, setPaidAmount] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [receivedBy, setReceivedBy] = useState('Admin')
  const [notes, setNotes] = useState('')
  const [receiptData, setReceiptData] = useState<{ bill: BillDocumentData; receiptNumber: string } | null>(null)
  const [selectAll, setSelectAll] = useState(true)

  // Auto-select consumer from URL param
  useEffect(() => {
    if (!consumerIdParam) return
    fetchConsumer(Number(consumerIdParam)).then((c) => {
      setSelectedConsumer(c)
    }).catch(() => {})
  }, [consumerIdParam])

  const handleSearch = async () => {
    const q = searchQuery.trim()
    if (!q) return
    setSearching(true)
    setShowResults(true)
    try {
      const data = await searchConsumers(q)
      setResults(data)
    } catch {
      setResults([])
    }
    setSearching(false)
  }

  useEffect(() => {
    if (!selectedConsumer) return

    let cancelled = false
    setLoadingBills(true)
    setConsumerBills([])
    setSelectedBill(null)

    fetchConsumerBills(selectedConsumer.id)
      .then((bills) => {
        if (cancelled) return
        setConsumerBills(bills)
        if (bills.length > 0) {
          const unpaid = bills
            .filter(b => ['unpaid', 'partial', 'overdue'].includes(b.status) && b.due_amount > 0)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          const outstanding = unpaid.reduce((sum, b) => sum + b.due_amount, 0)
          const latestUnpaid = unpaid[0] ?? bills[0]
          setSelectedBill(latestUnpaid)
          setSelectAll(unpaid.length > 1)
          setPaidAmount(String(unpaid.length > 1 ? outstanding : (latestUnpaid.due_amount || latestUnpaid.total_amount)))
        }
      })
      .catch(() => {
        if (!cancelled) setConsumerBills([])
      })
      .finally(() => {
        if (!cancelled) setLoadingBills(false)
      })

    return () => { cancelled = true }
  }, [selectedConsumer])

  const selectConsumer = (c: Consumer) => {
    setSelectedConsumer(c)
    setShowResults(false)
    setSearchQuery('')
  }

  const handleReset = () => {
    setSelectedConsumer(null)
    setSelectedBill(null)
    setConsumerBills([])
    setSearchQuery('')
    setShowResults(false)
    setResults([])
    setPaymentMethod('Cash')
    setPaymentDate(new Date().toISOString().slice(0, 10))
    setPaidAmount('')
    setReferenceNumber('')
    setReceivedBy('Admin')
    setNotes('')
    setSelectAll(false)
  }

  const unpaidBills = consumerBills
    .filter(b => ['unpaid', 'partial', 'overdue'].includes(b.status) && b.due_amount > 0)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  const totalOutstanding = unpaidBills.reduce((sum, b) => sum + Number(b.due_amount), 0)

  const handleRecord = async () => {
    if (!selectedBill) {
      alert(t('selectConsumerWithBill'))
      return
    }
    setSubmitting(true)
    try {
      const payment = await processPayment({
        bill_id: selectedBill.id,
        amount: Number(paidAmount) || 0,
        payment_method: paymentMethod.toLowerCase().replace(/\s+/g, '_'),
        payment_date: paymentDate,
        transaction_id: referenceNumber || undefined,
        received_by: receivedBy,
        notes: notes || undefined,
      })

      const now = new Date()
      const paid = Number(paidAmount) || 0
      const billDoc: BillDocumentData = {
        docType: 'payment_receipt',
        officeName: 'Water Supply Office',
        municipalityName: 'Sample Municipality',
        receiptNumber: payment.receipt_number,
        billNumber: selectedBill.bill_number,
        receiptDate: fmtDate(new Date(paymentDate)),
        receiptTime: fmtTime(now),
        consumerId: selectedConsumer?.consumer_code ?? `CNS-${selectedConsumer?.id}`,
        consumerName: selectedConsumer?.name ?? '',
        address: selectedConsumer?.address ?? '',
        mobile: selectedConsumer?.phone ?? '',
        currentBill: selectedBill.total_amount,
        penalty: selectedBill.penalty ?? 0,
        previousDue: totalOutstanding - selectedBill.total_amount,
        totalPayable: totalOutstanding,
        paymentStatus: paid >= totalOutstanding ? 'PAID' : 'PARTIAL',
        paymentMethod,
        amountPaid: paid,
        dueAmount: Math.max(totalOutstanding - paid, 0),
        advanceAmount: Math.max(paid - totalOutstanding, 0),
        collectedBy: receivedBy,
        transactionId: referenceNumber || '—',
        collectionDate: fmtDate(new Date(paymentDate)),
        collectionTime: fmtTime(now),
      }

      setReceiptData({ bill: billDoc, receiptNumber: payment.receipt_number })
    } catch (err: any) {
      alert(err?.response?.data?.message || t('failedToProcess'))
    }
    setSubmitting(false)
  }

  const handlePrint = () => {
    if (!receiptData) return
    popupPrint('record-payment-receipt')
  }

  const handleConfirmAndSave = () => {
    navigate('/payments/history')
  }

  if (receiptData) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 pb-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setReceiptData(null)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{t('paymentReceipt')}</h1>
              <p className="text-xs text-slate-400">{selectedConsumer?.name} · {receiptData.receiptNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handlePrint} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
              <Printer className="h-4 w-4" /> {t('print')}
            </button>
            <button type="button" onClick={handleConfirmAndSave} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              <FileText className="h-4 w-4" /> {t('save')} & {t('view')} {t('history')}
            </button>
          </div>
        </div>

        <div className="text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{t('bvThermalReceipt')}</span>
        </div>

        <div className="flex justify-center">
          <div style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)', background: '#fff' }}>
            <UnifiedBillDocument data={receiptData.bill} id="record-payment-receipt" paperWidth="80mm" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button type="button" onClick={handlePrint} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <Printer className="h-4 w-4" /> {t('printReceipt')}
          </button>
          <button type="button" onClick={handleConfirmAndSave} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
            <ArrowRight className="h-4 w-4" /> {t('paymentHistory')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/payments')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{t('recordPayment')}</h1>
          <p className="text-xs text-slate-400">{t('searchConsumer')} {t('and')} {t('process')} {t('payment')}</p>
        </div>
      </div>

      <div className="flex gap-5">
        <div className="min-w-0 flex-1 space-y-5">
          {/* Consumer Search */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
              <p className="text-sm font-bold text-slate-800">{t('searchConsumer')}</p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <div className="flex items-center gap-2">
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={t('searchConsumers')}
                  className="h-10 flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <button type="button" onClick={handleSearch} disabled={searching}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} {t('search')}
                </button>
              </div>

              {showResults && (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 max-h-60 overflow-y-auto">
                  {results.length > 0 ? results.map((c) => (
                    <button key={c.id} type="button" onClick={() => selectConsumer(c)}
                      className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-slate-50">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                        {c.name?.charAt(0) ?? '?'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.consumer_code} · {c.phone}</p>
                      </div>
                      <StatusBadge status={(c.connection_status ?? 'active')} />
                    </button>
                  )) : (
                    <p className="px-4 py-3 text-sm text-slate-400">{t('noConsumersFound')}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Consumer Card */}
          {selectedConsumer && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <User className="h-3.5 w-3.5 text-blue-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{t('consumerInformation')}</span>
              </div>
              <div className="px-5 py-4 space-y-2.5 text-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-base font-bold text-blue-700">{selectedConsumer.name?.charAt(0) ?? '?'}</div>
                  <div>
                    <p className="font-bold text-slate-900">{selectedConsumer.name}</p>
                    <p className="text-xs text-slate-400">{selectedConsumer.consumer_code}</p>
                  </div>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-400">{t('phone')}</span>
                  <span className="font-medium text-slate-800">{selectedConsumer.phone ?? '—'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Bill Information */}
          {selectedConsumer && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <Receipt className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{t('billInformation')}</span>
              </div>
              {loadingBills ? (
                <div className="flex items-center justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /></div>
              ) : selectedBill ? (
                <div className="divide-y divide-slate-50 px-5 text-sm">
                  {[
                    [t('billNumber'), selectedBill.bill_number],
                    [t('billingMonth'), new Date(selectedBill.billing_period_end).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })],
                    [t('consumption'), `${selectedBill.consumption} KL`],
                    [t('dueDate'), new Date(selectedBill.due_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })],
                  ].map(([l, v]) => (
                    <div key={String(l)} className="flex items-center justify-between py-2.5">
                      <span className="text-slate-500">{l}</span>
                      <span className="font-semibold text-slate-800">{v}</span>
                    </div>
                  ))}
                  {(selectedBill.penalty > 0 || overdueDays(selectedBill.due_date) > 0) && (
                    <div className="flex items-center justify-between py-2.5">
                      <span className="flex items-center gap-1 text-amber-600">
                        <AlertTriangle className="h-3 w-3" />
                        {t('penalty')}
                      </span>
                      <span className="font-semibold text-amber-600">
                        Rs. {fm(selectedBill.penalty)} ({overdueDays(selectedBill.due_date)} days overdue)
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="px-5 py-4 text-sm text-slate-400">{t('noBillsFound')}</p>
              )}
              {unpaidBills.length > 1 && (
                <div className="border-t border-slate-100 px-5 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600">{t('selectBill')}</label>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectAll) {
                          setSelectAll(false)
                          const first = unpaidBills[0]
                          setSelectedBill(first)
                          setPaidAmount(String(first.due_amount || first.total_amount))
                        } else {
                          setSelectAll(true)
                          setSelectedBill(unpaidBills[0])
                          setPaidAmount(String(totalOutstanding))
                        }
                      }}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                    >
                      {selectAll ? t('selectIndividualBill') : t('payAllBills')}
                    </button>
                  </div>
                  <select value={selectAll ? 'all' : selectedBill?.id ?? ''} onChange={(e) => {
                    const val = e.target.value
                    if (val === 'all') {
                      setSelectAll(true)
                      setSelectedBill(unpaidBills[0])
                      setPaidAmount(String(totalOutstanding))
                    } else {
                      setSelectAll(false)
                      const bill = unpaidBills.find(b => b.id === Number(val))
                      setSelectedBill(bill ?? null)
                      if (bill) setPaidAmount(String(bill.due_amount || bill.total_amount))
                    }
                  }}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                    <option value="all">All {unpaidBills.length} Bills — Rs. {fm(totalOutstanding)}</option>
                    {unpaidBills.map((b) => {
                      const days = overdueDays(b.due_date)
                      return (
                        <option key={b.id} value={b.id}>
                          {b.bill_number} — Rs. {fm(b.due_amount)}{b.penalty > 0 ? ` (+ Rs. ${fm(b.penalty)} penalty)` : ''}{days > 0 ? ` (${days}d overdue)` : ''}
                        </option>
                      )
                    })}
                  </select>
                  {selectAll && (
                    <p className="text-xs text-slate-500">
                      Paying Rs. {fm(totalOutstanding)} for all {unpaidBills.length} bills.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Payment Form */}
          <div className={`rounded-xl border shadow-sm overflow-hidden transition ${selectedConsumer ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50'}`}>
            <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
              <Wallet className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{t('paymentForm')}</span>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('paymentMethod')}</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50">
                    {[t('paymentCash'), t('paymentEsewa'), t('paymentKhalti'), t('paymentFonepay'), t('paymentBank'), t('paymentCheque')].map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('paymentDate')}</label>
                  <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('paidAmount')} (Rs.)</label>
                  <input type="number" min={0} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-lg font-bold text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('referenceNumber')}</label>
                  <input type="text" value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} placeholder={t('optional')} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('receivedBy')}</label>
                  <input type="text" value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">{t('notes')}</label>
                  <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('optionalNotes')} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleReset} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
              {t('reset')}
            </button>
            <button type="button" onClick={() => navigate('/payments')} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
              {t('cancel')}
            </button>
            <button type="button" onClick={handleRecord} disabled={!selectedConsumer || submitting}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {t('recordPayment')}
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        {selectedConsumer && selectedBill && (
          <div className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('paymentSummary')}</h3>
                <div className="space-y-2.5 text-sm">
                  {unpaidBills.length > 1 && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t('outstandingBills')}</span>
                      <span className="font-semibold text-slate-800">{unpaidBills.length}x</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t('dueAmount')}</span>
                    <span className="font-semibold text-slate-800">Rs. {fm(totalOutstanding)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-2.5">
                    <span className="font-semibold text-slate-700">{t('totalPayable')}</span>
                    <span className="font-bold text-blue-600">Rs. {fm(totalOutstanding)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t('paying')}</span>
                    <span className="font-bold text-emerald-600">Rs. {fm(paidAmount || 0)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('quickInformation')}</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-500">{t('billNumber')}:</span>
                    <span className="font-mono text-xs font-medium text-slate-800">{selectedBill.bill_number}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Receipt className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-500">{t('dueDate')}:</span>
                    <span className="font-medium text-slate-800">{new Date(selectedBill.due_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden" style={{ marginLeft: 220 }}>
        <div className="flex items-center gap-3">
          <button type="button" onClick={handleReset} className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">{t('reset')}</button>
          <button type="button" onClick={() => navigate('/payments')} className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">{t('cancel')}</button>
          <button type="button" onClick={handleRecord} disabled={!selectedConsumer || submitting}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
            {submitting ? <Loader2 className="inline h-4 w-4 animate-spin mr-1" /> : <CheckCircle2 className="inline h-4 w-4 mr-1" />} {t('record')}
          </button>
        </div>
      </div>
    </div>
  )
}
