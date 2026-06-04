import { useState } from 'react'
import { getMockBills, getMockPayments, payMockBill } from '@/mocks/mockData'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shared/StatusBadge'

export default function ConsumerPaymentsPage() {
  const [refresh, setRefresh] = useState(0)
  const bills = getMockBills()
  const payments = getMockPayments()
  const unpaid = bills.find((b) => ['unpaid', 'partial'].includes(b.status))

  const [method, setMethod] = useState('esewa')
  const [txnId, setTxnId] = useState('')
  const [paying, setPaying] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  void refresh

  const handlePay = () => {
    if (!unpaid) return
    setPaying(true)
    setTimeout(() => {
      payMockBill(unpaid.id, unpaid.due_amount, method, txnId || undefined)
      setMessage(`Payment successful! Receipt recorded.`)
      setPaying(false)
      setRefresh((n) => n + 1)
    }, 800)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Payments</h1>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {unpaid && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-sm font-bold">Pay online</h3>
          </div>
          <div className="card-body space-y-4">
            <p className="text-sm text-slate-600">
              Bill <strong>{unpaid.bill_number}</strong> — Amount due:{' '}
              <strong>Rs. {unpaid.due_amount.toLocaleString()}</strong>
            </p>
            <div>
              <label className="filter-label">Payment method</label>
              <select
                className="form-select mt-1 max-w-xs"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="esewa">eSewa</option>
                <option value="khalti">Khalti</option>
                <option value="fonepay">Fonepay</option>
                <option value="bank_transfer">Bank transfer</option>
              </select>
            </div>
            <div>
              <label className="filter-label">Transaction ID (optional)</label>
              <input
                className="form-input mt-1 max-w-xs"
                placeholder="e.g. ESW-123456"
                value={txnId}
                onChange={(e) => setTxnId(e.target.value)}
              />
            </div>
            <Button variant="primary" loading={paying} onClick={handlePay}>
              Confirm payment (demo)
            </Button>
            <p className="text-xs text-slate-400">
              Simulated payment — no real charge. Data saved in your browser.
            </p>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="card-header">
          <h3 className="text-sm font-bold">Payment history</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Receipt</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="font-mono text-xs">{p.receipt_number}</td>
                <td>{p.payment_date}</td>
                <td>Rs. {p.amount.toLocaleString()}</td>
                <td className="capitalize">{p.payment_method}</td>
                <td>
                  <StatusBadge status={p.payment_status} />
                </td>
              </tr>
            ))}
            {!payments.length && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  No payments yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
