import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, User, CheckCircle2, Receipt, Calendar, Clock, Wallet, Printer, FileText, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'
import { addHistoryRecord, notifyHistoryChanged, type PaymentHistoryRecord } from '../shared/historyStore'

type SearchMode = 'name' | 'consumer_id' | 'phone'

interface ConsumerResult {
  id: string
  name: string
  consumerId: string
  phone: string
  address: string
  status: string
  billNumber: string
  billingMonth: string
  dueAmount: number
  dueDate: string
  consumption: string
  previousBalance: number
  billStatus: string
}

const MOCK_CONSUMERS: ConsumerResult[] = [
  { id: '1', name: 'Ram Bahadur Thapa', consumerId: 'CNS-001', phone: '9841234567', address: 'Ward 3, Main Road', status: 'active', billNumber: 'BILL-2025-00124', billingMonth: 'Jestha 2082', dueAmount: 1250, dueDate: '2026-07-15', consumption: '32 KL', previousBalance: 0, billStatus: 'pending' },
  { id: '2', name: 'Sita Tamang', consumerId: 'CNS-002', phone: '9812345678', address: 'Ward 2, Lakeside', status: 'active', billNumber: 'BILL-2025-00125', billingMonth: 'Jestha 2082', dueAmount: 850, dueDate: '2026-07-15', consumption: '18 KL', previousBalance: 120, billStatus: 'pending' },
  { id: '3', name: 'Kumar Rai', consumerId: 'CNS-003', phone: '9851023456', address: 'Ward 4, Market Chowk', status: 'active', billNumber: 'BILL-2025-00126', billingMonth: 'Jestha 2082', dueAmount: 3350, dueDate: '2026-07-15', consumption: '67 KL', previousBalance: 0, billStatus: 'overdue' },
  { id: '4', name: 'Maya Magar', consumerId: 'CNS-004', phone: '9800112233', address: 'Ward 1, Hillside', status: 'active', billNumber: 'BILL-2025-00127', billingMonth: 'Baishakh 2082', dueAmount: 2100, dueDate: '2026-06-15', consumption: '45 KL', previousBalance: 350, billStatus: 'overdue' },
  { id: '5', name: 'Bikram Gurung', consumerId: 'CNS-005', phone: '9851098765', address: 'Ward 3, Shanti Nagar', status: 'inactive', billNumber: 'BILL-2025-00128', billingMonth: 'Baishakh 2082', dueAmount: 500, dueDate: '2026-06-15', consumption: '10 KL', previousBalance: 0, billStatus: 'paid' },
]

const RECENT_PAYMENTS = [
  { id: 1, name: 'Sita Tamang', amount: 850, method: 'Cash', date: '2026-06-19' },
  { id: 2, name: 'Kumar Rai', amount: 3350, method: 'eSewa', date: '2026-06-18' },
  { id: 3, name: 'Maya Magar', amount: 2100, method: 'Fonepay', date: '2026-06-18' },
  { id: 4, name: 'Ram Bahadur Thapa', amount: 1250, method: 'Bank Transfer', date: '2026-06-16' },
]

const PAYMENT_METHODS = ['Cash', 'eSewa', 'Khalti', 'Fonepay', 'Bank Transfer', 'Cheque']

let _receiptCounter = 100
function nextReceiptNumber(): string {
  _receiptCounter++
  const y = new Date().getFullYear()
  return `RCPT-${y}-${String(_receiptCounter).padStart(4, '0')}`
}

let _paymentCounter = 50
function nextPaymentId(): string {
  _paymentCounter++
  return `PAY-${String(_paymentCounter).padStart(3, '0')}`
}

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

function fmtTime(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

function fmtDate(d: Date): string {
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${String(d.getDate()).padStart(2, '0')}-${m[d.getMonth()]}-${d.getFullYear()}`
}

export default function RecordPaymentPage() {
  const navigate = useNavigate()
  const [searchMode, setSearchMode] = useState<SearchMode>('name')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedConsumer, setSelectedConsumer] = useState<ConsumerResult | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState<ConsumerResult[]>([])
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10))
  const [paidAmount, setPaidAmount] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [receivedBy, setReceivedBy] = useState('Admin')
  const [notes, setNotes] = useState('')
  const [receiptData, setReceiptData] = useState<{ bill: BillDocumentData; record: PaymentHistoryRecord } | null>(null)

  const handleSearch = () => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return
    let filtered = MOCK_CONSUMERS
    if (searchMode === 'name') filtered = MOCK_CONSUMERS.filter((c) => c.name.toLowerCase().includes(q))
    else if (searchMode === 'consumer_id') filtered = MOCK_CONSUMERS.filter((c) => c.consumerId.toLowerCase().includes(q))
    else if (searchMode === 'phone') filtered = MOCK_CONSUMERS.filter((c) => c.phone.includes(q))
    setResults(filtered)
    setShowResults(true)
  }

  const selectConsumer = (c: ConsumerResult) => {
    setSelectedConsumer(c)
    setPaidAmount(String(c.dueAmount))
    setShowResults(false)
    setSearchQuery('')
  }

  const handleReset = () => {
    setSelectedConsumer(null)
    setSearchQuery('')
    setShowResults(false)
    setResults([])
    setPaymentMethod('Cash')
    setPaymentDate(new Date().toISOString().slice(0, 10))
    setPaidAmount('')
    setReferenceNumber('')
    setReceivedBy('Admin')
    setNotes('')
  }

  const buildReceipt = useCallback(() => {
    if (!selectedConsumer) return null
    const now = new Date()
    const paid = Number(paidAmount) || 0
    const totalPayable = selectedConsumer.dueAmount + selectedConsumer.previousBalance
    const receiptNo = nextReceiptNumber()
    const payId = nextPaymentId()

    const bill: BillDocumentData = {
      docType: 'payment_receipt',
      officeName: 'Water Supply Office',
      municipalityName: 'Sample Municipality',
      receiptNumber: receiptNo,
      billNumber: selectedConsumer.billNumber,
      receiptDate: fmtDate(new Date(paymentDate)),
      receiptTime: fmtTime(now),
      consumerId: selectedConsumer.consumerId,
      consumerName: selectedConsumer.name,
      address: selectedConsumer.address,
      mobile: selectedConsumer.phone,
      currentBill: selectedConsumer.dueAmount,
      previousDue: selectedConsumer.previousBalance,
      totalPayable,
      paymentStatus: paid >= totalPayable ? 'PAID' : 'PARTIAL',
      paymentMethod,
      amountPaid: paid,
      dueAmount: Math.max(totalPayable - paid, 0),
      collectedBy: receivedBy,
      transactionId: referenceNumber || '—',
      collectionDate: fmtDate(new Date(paymentDate)),
      collectionTime: fmtTime(now),
    }

    const record: PaymentHistoryRecord = {
      id: Date.now(),
      receiptNumber: receiptNo,
      paymentId: payId,
      consumerName: selectedConsumer.name,
      consumerId: selectedConsumer.consumerId,
      consumerPhone: selectedConsumer.phone,
      address: selectedConsumer.address,
      billNumber: selectedConsumer.billNumber,
      billingMonth: selectedConsumer.billingMonth,
      amount: paid,
      paymentMethod,
      transactionId: referenceNumber || '—',
      paymentDate,
      receivedBy,
      verifiedBy: receivedBy,
      recordedDate: `${fmtDate(now)} ${fmtTime(now)}`,
      verifiedDate: `${fmtDate(now)} ${fmtTime(now)}`,
      consumption: selectedConsumer.consumption,
      dueDate: selectedConsumer.dueDate,
      status: 'verified',
    }

    return { bill, record }
  }, [selectedConsumer, paidAmount, paymentMethod, paymentDate, referenceNumber, receivedBy])

  const handleRecord = () => {
    const data = buildReceipt()
    if (!data) return
    setReceiptData(data)
  }

  const handleConfirmAndSave = () => {
    if (receiptData) {
      addHistoryRecord(receiptData.record)
      notifyHistoryChanged()
    }
    navigate('/payments/history')
  }

  const handlePrint = () => {
    if (!receiptData) return
    popupPrint('record-payment-receipt')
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
              <h1 className="text-xl font-bold text-slate-900">Payment Receipt</h1>
              <p className="text-xs text-slate-400">{receiptData.record.consumerName} · {receiptData.record.receiptNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handlePrint} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
              <Printer className="h-4 w-4" /> Print
            </button>
            <button type="button" onClick={handleConfirmAndSave} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              <FileText className="h-4 w-4" /> Save & View History
            </button>
          </div>
        </div>

        <div className="text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">80mm Thermal Receipt Preview</span>
        </div>

        <div className="flex justify-center">
          <div style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)', background: '#fff' }}>
            <UnifiedBillDocument data={receiptData.bill} id="record-payment-receipt" paperWidth="80mm" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button type="button" onClick={handlePrint} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <Printer className="h-4 w-4" /> Print Receipt
          </button>
          <button type="button" onClick={handleConfirmAndSave} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
            <ArrowRight className="h-4 w-4" /> View Payment History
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
          <h1 className="text-xl font-bold text-slate-900">Record Payment</h1>
          <p className="text-xs text-slate-400">Search consumer and process payment</p>
        </div>
      </div>

      <div className="flex gap-5">
        <div className="min-w-0 flex-1 space-y-5">
          {/* Consumer Search */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
              <p className="text-sm font-bold text-slate-800">Search Consumer</p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {([['name', 'Consumer Name'], ['consumer_id', 'Consumer ID'], ['phone', 'Phone Number']] as [SearchMode, string][]).map(([key, label]) => (
                  <button key={key} type="button" onClick={() => { setSearchMode(key); setSearchQuery('') }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition ${searchMode === key ? 'border-blue-600 bg-white text-blue-700' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>
                    {label}
                  </button>
                ))}
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={searchMode === 'name' ? 'Enter consumer name...' : searchMode === 'consumer_id' ? 'Enter consumer ID...' : 'Enter phone number...'}
                  className="h-10 flex-1 min-w-[180px] rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <button type="button" onClick={handleSearch} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700">
                  <Search className="h-4 w-4" /> Search
                </button>
              </div>

              {showResults && results.length > 0 && (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {results.map((c) => (
                    <button key={c.id} type="button" onClick={() => selectConsumer(c)}
                      className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-slate-50">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                        {c.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.consumerId} · {c.phone}</p>
                      </div>
                      <StatusBadge status={c.status} />
                    </button>
                  ))}
                </div>
              )}
              {showResults && results.length === 0 && (
                <p className="text-sm text-slate-400 py-2">No consumers found.</p>
              )}
            </div>
          </div>

          {/* Consumer Card */}
          {selectedConsumer && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <User className="h-3.5 w-3.5 text-blue-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Consumer Information</span>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 py-4 text-sm">
                <div className="flex items-center gap-3 col-span-2 mb-1">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-base font-bold text-blue-700">{selectedConsumer.name.charAt(0)}</div>
                  <div>
                    <p className="font-bold text-slate-900">{selectedConsumer.name}</p>
                    <p className="text-xs text-slate-400">{selectedConsumer.consumerId}</p>
                  </div>
                  <div className="ml-auto"><StatusBadge status={selectedConsumer.status} /></div>
                </div>
                <div><span className="text-slate-400">Phone</span><p className="font-medium text-slate-800">{selectedConsumer.phone}</p></div>
                <div className="col-span-2"><span className="text-slate-400">Address</span><p className="font-medium text-slate-800">{selectedConsumer.address}</p></div>
              </div>
            </div>
          )}

          {/* Bill Information */}
          {selectedConsumer && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <Receipt className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Bill Information</span>
              </div>
              <div className="divide-y divide-slate-50 px-5 text-sm">
                {[
                  ['Bill Number', selectedConsumer.billNumber],
                  ['Billing Month', selectedConsumer.billingMonth],
                  ['Due Amount', `Rs. ${selectedConsumer.dueAmount.toLocaleString()}`],
                  ['Due Date', selectedConsumer.dueDate],
                  ['Consumption', selectedConsumer.consumption],
                  ['Previous Balance', `Rs. ${selectedConsumer.previousBalance.toLocaleString()}`],
                ].map(([l, v]) => (
                  <div key={String(l)} className="flex items-center justify-between py-2.5">
                    <span className="text-slate-500">{l}</span>
                    <span className="font-semibold text-slate-800">{v}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-3">
                  <span className="font-semibold text-slate-700">Bill Status</span>
                  <StatusBadge status={selectedConsumer.billStatus} />
                </div>
              </div>
            </div>
          )}

          {/* Payment Form - always visible */}
          <div className={`rounded-xl border shadow-sm overflow-hidden transition ${selectedConsumer ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50'}`}>
            <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
              <Wallet className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Payment Form</span>
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Payment Method</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50">
                    {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Payment Date</label>
                  <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Paid Amount (Rs.)</label>
                  <input type="number" min={0} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-lg font-bold text-slate-900 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Reference Number</label>
                  <input type="text" value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} placeholder="Optional" disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Received By</label>
                  <input type="text" value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Notes</label>
                  <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." disabled={!selectedConsumer}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50" />
                </div>
              </div>
            </div>
          </div>

          {/* Actions - always visible */}
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleReset} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
              Reset
            </button>
            <button type="button" onClick={() => navigate('/payments')} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
              Cancel
            </button>
            <button type="button" onClick={handleRecord} disabled={!selectedConsumer}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
              <CheckCircle2 className="h-4 w-4" /> Record Payment
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        {selectedConsumer && (
          <div className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Payment Summary</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Due Amount</span>
                    <span className="font-semibold text-slate-800">Rs. {selectedConsumer.dueAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Previous Balance</span>
                    <span className="font-semibold text-slate-800">Rs. {selectedConsumer.previousBalance.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-2.5">
                    <span className="font-semibold text-slate-700">Total Payable</span>
                    <span className="font-bold text-blue-600">Rs. {(selectedConsumer.dueAmount + selectedConsumer.previousBalance).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Paying</span>
                    <span className="font-bold text-emerald-600">Rs. {Number(paidAmount || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Quick Information</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-500">Billing:</span>
                    <span className="font-medium text-slate-800">{selectedConsumer.billingMonth}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-500">Due:</span>
                    <span className="font-medium text-slate-800">{selectedConsumer.dueDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Receipt className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-500">Bill:</span>
                    <span className="font-mono text-xs font-medium text-slate-800">{selectedConsumer.billNumber}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Recent Payments</h3>
                <div className="divide-y divide-slate-100">
                  {RECENT_PAYMENTS.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">{p.name}</p>
                        <p className="text-[10px] text-slate-400">{p.method} · {p.date}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-900">Rs. {p.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden" style={{ marginLeft: 220 }}>
        <div className="flex items-center gap-3">
          <button type="button" onClick={handleReset} className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Reset</button>
          <button type="button" onClick={() => navigate('/payments')} className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={handleRecord} disabled={!selectedConsumer} className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"><CheckCircle2 className="inline h-4 w-4 mr-1" /> Record</button>
        </div>
      </div>
    </div>
  )
}
