import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  QrCode, CheckCircle2, Smartphone, CreditCard,
  ArrowLeft, ScanLine, Wallet, Printer,
} from 'lucide-react'
import { Button } from '@/components/ui'
import { getConsumerByCode, getMeterByConsumerId, getBillingInfo, getPreviousReadingValue } from '@/mocks/meterReaderStore'
import { getMockBills, getMockReadings, payMockBill } from '@/mocks/mockData'

const PAYMENT_METHODS = [
  { id: 'qr', label: 'QR Payment', icon: QrCode, color: 'bg-emerald-600' },
  { id: 'esewa', label: 'eSewa', icon: Smartphone, color: 'bg-green-700' },
  { id: 'khalti', label: 'Khalti', icon: Smartphone, color: 'bg-violet-600' },
  { id: 'mobile', label: 'Mobile Banking', icon: Wallet, color: 'bg-blue-600' },
  { id: 'cash', label: 'Cash', icon: CreditCard, color: 'bg-amber-600' },
]

export default function MeterReaderPaymentsPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const consumerCode = searchParams.get('consumer')
  const consumer = consumerCode ? getConsumerByCode(decodeURIComponent(consumerCode)) : undefined
  const bills = consumer
    ? getMockBills().filter((b) => b.consumer_id === consumer.id).sort((a, b) => b.created_at.localeCompare(a.created_at))
    : getMockBills().filter((b) => ['unpaid', 'partial', 'overdue'].includes(b.status))

  const latestBill = consumer ? bills[0] : bills[0] ?? null

  const [method, setMethod] = useState('qr')
  const [txnId, setTxnId] = useState('')
  const [amount, setAmount] = useState(latestBill?.due_amount?.toString() ?? '')
  const [qrStep, setQrStep] = useState<'show' | 'scan' | 'verified'>('show')
  const [paying, setPaying] = useState(false)
  const [success, setSuccess] = useState<{ receipt: string; amount: number; consumerCode: string } | null>(null)
  const [printMode, setPrintMode] = useState<'none' | 'browser' | 'thermal'>('none')
  const [error, setError] = useState<string | null>(null)

  const payAmount = useMemo(() => Number(amount) || (latestBill?.due_amount ?? 0), [amount, latestBill])

  const handleScanQR = () => {
    setQrStep('scan')
    setTimeout(() => {
      setQrStep('verified')
      setTxnId(`TXN-${Date.now().toString(36).toUpperCase()}`)
    }, 1500)
  }

  const handleVerifyAndPay = () => {
    if (!latestBill) { setError('No bill selected'); return }
    if (method !== 'cash' && !txnId.trim()) { setError('Please enter or scan a transaction ID'); return }
    setError(null)
    setPaying(true)
    setTimeout(() => {
      const payment = payMockBill(latestBill.id, payAmount, method, txnId || undefined)
      setPaying(false)
      if (payment) {
        setSuccess({
          receipt: payment.receipt_number,
          amount: payAmount,
          consumerCode: consumer?.consumer_code ?? '',
        })
      }
    }, 1200)
  }

  if (success) {
    return (
      <div className="space-y-5">
        <div id="payment-receipt-print" className="rounded-xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-9 w-9 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Payment Verified!</h2>
          <p className="mt-1 text-sm text-slate-500">Payment collected and recorded successfully.</p>
          <div className="mx-auto mt-4 max-w-xs rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-bold uppercase text-emerald-800">Receipt Number</p>
            <p className="font-mono text-base font-bold text-slate-800">{success.receipt}</p>
            <p className="mt-1 text-sm text-slate-600">Amount: Rs. {success.amount.toLocaleString()}</p>
          </div>
          <p className="mt-3 text-sm text-emerald-700 font-semibold">
            Outstanding Due: Rs. 0 &middot; Bill Status: PAID
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {success.consumerCode && (
              <Button variant="success" onClick={() => navigate(`/meter-reader/receipt/${encodeURIComponent(success.consumerCode)}`)}>
                View Receipt
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate('/meter-reader/search')}>
              Next Consumer
            </Button>
          </div>
        </div>
        {/* Print buttons */}
        <div className="flex justify-center gap-3">
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
            <Printer className="h-4 w-4" /> Print Receipt
          </button>
          <Button variant="success" onClick={() => navigate(`/meter-reader/receipt/${encodeURIComponent(success.consumerCode)}`)}>
            Thermal Print
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Collect Payment</h1>
          {consumer && <p className="text-sm text-slate-500">{consumer.name} &middot; {consumer.consumer_code}</p>}
          {!consumer && <p className="text-sm text-slate-500">Select a payment method</p>}
        </div>
        <Link to={consumer ? `/meter-reader/consumer/${encodeURIComponent(consumer.consumer_code)}` : '/meter-reader/search'}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {/* Bill Summary */}
      {latestBill && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-sm font-bold text-slate-800">{latestBill.bill_number}</p>
              <p className="text-xs text-slate-500">{consumer?.name ?? 'Consumer'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Total Amount</p>
              <p className="text-xl font-bold text-emerald-700">Rs. {latestBill.total_amount.toLocaleString()}</p>
              <p className="text-xs text-rose-500">Due: Rs. {latestBill.due_amount.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {/* Payment Method Selection */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">Choose Payment Method</h2>
        </div>
        <div className="grid grid-cols-5 gap-2 p-4">
          {PAYMENT_METHODS.map((m) => {
            const Icon = m.icon
            return (
              <button key={m.id} type="button" onClick={() => { setMethod(m.id); setQrStep('show'); setTxnId('') }}
                className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition ${
                  method === m.id ? 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200' : 'border-slate-100 hover:border-slate-200'
                }`}>
                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${m.color}`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-[10px] font-semibold text-slate-700 leading-tight">{m.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* QR Payment Flow */}
      {method === 'qr' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <QrCode className="h-4 w-4 text-emerald-600" /> QR Payment
            </h2>
          </div>
          <div className="p-5 space-y-4 text-center">
            {qrStep === 'show' && (
              <>
                <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-4">
                  <div className="text-center">
                    <QrCode className="mx-auto h-24 w-24 text-emerald-600" />
                    <p className="mt-3 text-2xl font-bold text-slate-900">Rs. {payAmount.toLocaleString()}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-500">Ask consumer to scan this QR code to pay</p>
                <Button variant="success" onClick={handleScanQR}>
                  <ScanLine className="h-4 w-4" /> I've Received Payment
                </Button>
              </>
            )}
            {qrStep === 'scan' && (
              <div className="flex flex-col items-center gap-3 py-8">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                  <Smartphone className="h-8 w-8 text-amber-600" />
                </div>
                <p className="text-sm text-slate-500">Waiting for consumer to complete payment...</p>
              </div>
            )}
            {qrStep === 'verified' && (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-emerald-800">Transaction Verified</p>
                  <p className="font-mono text-xs text-emerald-700">TXN ID: {txnId}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* eSewa / Khalti / Mobile Banking */}
      {(method === 'esewa' || method === 'khalti' || method === 'mobile') && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900 capitalize">{method} Payment</h2>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="filter-label">Transaction ID *</label>
              <input className="form-input mt-1" placeholder={`Enter ${method} transaction ID`}
                value={txnId} onChange={(e) => setTxnId(e.target.value)} />
            </div>
            <div>
              <label className="filter-label">Amount (Rs.)</label>
              <input className="form-input mt-1" type="number" value={amount}
                onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {/* Cash */}
      {method === 'cash' && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">Cash Collection</h2>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="filter-label">Amount Received (Rs.)</label>
              <input className="form-input mt-1 text-lg font-bold" type="number" value={amount}
                onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Confirm that you have received <strong>Rs. {payAmount.toLocaleString()}</strong> in cash from the consumer.
            </div>
          </div>
        </div>
      )}

      {/* Confirm Button */}
      {latestBill && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Amount to Collect</p>
              <p className="text-2xl font-bold text-emerald-700">Rs. {payAmount.toLocaleString()}</p>
            </div>
            <Button variant="success" size="lg" loading={paying} onClick={handleVerifyAndPay}
              disabled={(method !== 'cash' && !txnId.trim()) || payAmount <= 0}>
              <CheckCircle2 className="h-4 w-4" /> Confirm Payment
            </Button>
          </div>
        </div>
      )}

      {!latestBill && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white py-10 text-center shadow-sm">
          <p className="text-sm text-slate-400">No pending bills found.</p>
          <Link to="/meter-reader/search" className="mt-2 inline-block text-sm font-semibold text-emerald-700 hover:underline">
            Search a consumer to collect payment
          </Link>
        </div>
      )}
    </div>
  )
}
