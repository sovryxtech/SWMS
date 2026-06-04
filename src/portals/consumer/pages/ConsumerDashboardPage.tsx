import { Link } from 'react-router-dom'
import { Droplets, Receipt, TrendingUp, AlertTriangle } from 'lucide-react'
import { StatCard } from '@/components/shared/StatCard'
import {
  getMockBills,
  getMockComplaints,
  getMockReadings,
  MOCK_CONSUMER,
} from '@/mocks/mockData'
import { Button } from '@/components/ui/button'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

export default function ConsumerDashboardPage() {
  const bills = getMockBills()
  const current = bills.find((b) => b.status === 'unpaid' || b.status === 'partial')
  const readings = getMockReadings().slice(0, 6).reverse()
  const openComplaints = getMockComplaints().filter(
    (c) => !['closed', 'resolved'].includes(c.status)
  ).length

  const chartData = readings.map((r) => ({
    month: r.reading_date.slice(0, 7),
    units: r.consumption,
  }))

  const yearlyUnits = readings.reduce((s, r) => s + r.consumption, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Welcome, {MOCK_CONSUMER.name}</h1>
        <p className="text-sm text-slate-500">
          Consumer ID: <span className="font-mono font-semibold">{MOCK_CONSUMER.consumer_code}</span>
          {' · '}Ward {MOCK_CONSUMER.ward_number}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current bill due"
          value={current ? `Rs. ${current.due_amount}` : 'None'}
          icon={Receipt}
          variant="amber"
        />
        <StatCard
          label="This period usage"
          value={`${current?.consumption ?? 0} units`}
          icon={Droplets}
          variant="cyan"
        />
        <StatCard
          label="12-month usage"
          value={`${yearlyUnits} units`}
          icon={TrendingUp}
          variant="blue"
        />
        <StatCard
          label="Open complaints"
          value={openComplaints}
          icon={AlertTriangle}
          variant="rose"
        />
      </div>

      {current && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase text-amber-800">Current bill</p>
              <p className="text-lg font-bold text-slate-900">{current.bill_number}</p>
              <p className="text-sm text-slate-600">
                Period ending {current.billing_period_end} · Due {current.due_date}
              </p>
              <p className="mt-2 text-2xl font-extrabold text-amber-900">
                Rs. {current.due_amount.toLocaleString()}
              </p>
            </div>
            <Link to="/consumer/payments">
              <Button variant="primary" size="lg">
                Pay now
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="text-sm font-bold">Water usage (units)</h3>
        </div>
        <div className="card-body h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="units" fill="#0891b2" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
