import { Link } from 'react-router-dom'
import { getMockBills } from '@/mocks/mockData'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'

export default function ConsumerBillsPage() {
  const bills = getMockBills()
  const current = bills.find((b) => ['unpaid', 'partial', 'overdue'].includes(b.status))
  const history = bills.filter((b) => b.id !== current?.id)

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Bills</h1>

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
          Current bill
        </h2>
        {current ? (
          <div className="card overflow-hidden">
            <div className="card-body">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="font-mono text-sm font-bold text-sky-700">{current.bill_number}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {current.billing_period_start} — {current.billing_period_end}
                  </p>
                  <p className="mt-2 text-sm">
                    Reading: {current.previous_reading} → {current.current_reading} (
                    <strong>{current.consumption} units</strong>)
                  </p>
                  <p className="mt-3 text-2xl font-bold text-slate-900">
                    Rs. {current.total_amount.toLocaleString()}
                  </p>
                  <p className="text-sm text-amber-700">Due: Rs. {current.due_amount.toLocaleString()} by {current.due_date}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={current.status} />
                  <Link to="/consumer/payments">
                    <Button variant="primary">Pay online</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No outstanding bill.</p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
          Bill history
        </h2>
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Period</th>
                <th>Units</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((b) => (
                <tr key={b.id}>
                  <td className="font-mono text-xs">{b.bill_number}</td>
                  <td>{b.billing_period_end}</td>
                  <td>{b.consumption}</td>
                  <td>Rs. {b.total_amount.toLocaleString()}</td>
                  <td>
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
