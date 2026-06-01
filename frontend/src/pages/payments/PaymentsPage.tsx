import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/ui/PageHeader'
import { useNavigate } from 'react-router-dom'

export default function PaymentsPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Collection"
        breadcrumb="Home / Payments / Collection"
        description="Process payments, review bill summaries, and confirm receipts for consumers."
        actions={
          <>
            <Button variant="secondary" size="sm">Receipt Settings</Button>
            <Button onClick={() => navigate('/billing/generate')} size="sm">Generate Bill</Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.95fr]">
        <Card className="rounded-3xl border-gray-200">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">Consumer Details</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">CM-00001</h2>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Name</p>
              <p className="text-base font-semibold text-slate-900">Ram Bahadur Thapa</p>
            </div>
            <div className="space-y-3 rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Ward</p>
              <p className="text-base font-semibold text-slate-900">Ward No. 6, Pokhara</p>
            </div>
            <div className="space-y-3 rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Meter No.</p>
              <p className="text-base font-semibold text-slate-900">MT-001234</p>
            </div>
            <div className="space-y-3 rounded-3xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Mobile</p>
              <p className="text-base font-semibold text-slate-900">9812345678</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-gray-200">
          <CardHeader>
            <p className="text-sm font-medium text-slate-500">Bill Summary</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-3xl bg-slate-50 p-5">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Total Bill Amount</span>
                <span className="font-semibold text-slate-900">Rs. 1,670.00</span>
              </div>
            </div>
            <div className="grid gap-3">
              {[
                { label: 'Paid Amount', value: 'Rs. 0.00' },
                { label: 'Due Amount', value: 'Rs. 1,670.00', variant: 'danger' },
                { label: 'Last Payment', value: '2024-04-20' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-3xl bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>{item.label}</span>
                    <span className={`font-semibold ${item.variant === 'danger' ? 'text-red-600' : 'text-slate-900'}`}>
                      {item.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <Card className="rounded-3xl border-gray-200">
          <CardHeader>
            <p className="text-sm font-medium text-slate-500">Payment Information</p>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Payment Method</p>
                <p className="mt-2 text-slate-900">Cash</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Received Amount</p>
                <p className="mt-2 text-slate-900">Rs. 1,670</p>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Payment Date</p>
                <p className="mt-2 text-slate-900">2024-05-20</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Reference / Note</p>
                <p className="mt-2 text-slate-900">Cash collection</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button>Confirm Payment</Button>
              <Button variant="outline">Print Receipt</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-gray-200">
          <CardHeader>
            <p className="text-sm font-medium text-slate-500">Billing Breakdown</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Water Charge (per 1000 Ltr)', amount: '1,500.00' },
              { label: 'Service Charge', amount: '50.00' },
              { label: 'Meter Charge', amount: '100.00' },
              { label: 'Other Charge', amount: '20.00' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className="font-medium text-slate-900">Rs. {item.amount}</span>
              </div>
            ))}
            <div className="rounded-3xl bg-slate-100 px-4 py-3">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
                <span>Total Amount</span>
                <span>Rs. 1,670.00</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
