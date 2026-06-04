import {
  Users,
  Receipt,
  AlertTriangle,
  Droplets,
  TrendingUp,
  Wallet,
  Shield,
  FileText,
  UserCog,
  BellRing,
  BarChart3,
  BadgeDollarSign,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/shared/StatCard'

function formatCurrency(n: number) {
  return `Rs. ${n.toLocaleString('en-NP', { maximumFractionDigits: 0 })}`
}

const dummySummary = {
  total_consumers: 1284,
  active_consumers: 1096,
  outstanding: 2450000,
  total_collected: 1840000,
  pending_complaints: 18,
  overdue_bills_count: 42,
  total_bills: 314,
  payments_count: 186,
  new_consumers: 27,
}

const dummyRevenue = [
  { month: 'Jan', revenue: 184000 },
  { month: 'Feb', revenue: 221000 },
  { month: 'Mar', revenue: 208000 },
  { month: 'Apr', revenue: 246000 },
  { month: 'May', revenue: 272000 },
  { month: 'Jun', revenue: 305000 },
]

const dummyRecentBills = [
  { id: 1, bill_number: 'BILL-1024', consumer_id: 101, consumer: { name: 'Sita Rai' }, total_amount: 1450, due_date: '2026-06-12', status: 'paid' },
  { id: 2, bill_number: 'BILL-1025', consumer_id: 102, consumer: { name: 'Ramesh Gurung' }, total_amount: 1880, due_date: '2026-06-14', status: 'pending' },
  { id: 3, bill_number: 'BILL-1026', consumer_id: 103, consumer: { name: 'Anita Shrestha' }, total_amount: 2240, due_date: '2026-06-10', status: 'overdue' },
  { id: 4, bill_number: 'BILL-1027', consumer_id: 104, consumer: { name: 'Binod Karki' }, total_amount: 1325, due_date: '2026-06-18', status: 'paid' },
]

const managementCards = [
  { label: 'Consumers & Meters', description: 'Add, edit, and track connection profiles and meter records.', path: '/consumers', icon: Users, iconClass: 'bg-sky-100 text-sky-600' },
  { label: 'Billing & Tariffs', description: 'Generate bills, review dues, and manage tariff structures.', path: '/billing', icon: FileText, iconClass: 'bg-cyan-100 text-cyan-600' },
  { label: 'Payments & Status', description: 'Verify payments, confirm settlement, and monitor collection status.', path: '/payments', icon: BadgeDollarSign, iconClass: 'bg-emerald-100 text-emerald-600' },
  { label: 'Complaints', description: 'Review service complaints and update resolution status quickly.', path: '/complaints', icon: BellRing, iconClass: 'bg-rose-100 text-rose-600' },
  { label: 'Employees', description: 'Manage staff and add meter readers with assigned responsibilities.', path: '/employees', icon: UserCog, iconClass: 'bg-violet-100 text-violet-600' },
  { label: 'Reports', description: 'Pull consumer, billing, and payment reports for decision making.', path: '/reports', icon: BarChart3, iconClass: 'bg-amber-100 text-amber-600' },
  { label: 'Roles & Permissions', description: 'Create staff accounts, assign roles, and control access rights.', path: '/roles-permissions', icon: Shield, iconClass: 'bg-indigo-100 text-indigo-600' },
]

export default function DashboardPage() {
  const s = dummySummary
  const revenue = dummyRevenue
  const recentBills = dummyRecentBills
  const collectionCoverage = s && (s.total_collected + s.outstanding) > 0
    ? Math.round((s.total_collected / (s.total_collected + s.outstanding)) * 100)
    : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin System Dashboard"
        subtitle="Key statistics, performance signals, and admin management overview"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <StatCard label="Total Consumers" value={s?.total_consumers ?? 0} icon={Users} variant="blue" />
            <StatCard label="Active Connections" value={s?.active_consumers ?? 0} icon={Droplets} variant="cyan" />
            <StatCard label="Outstanding" value={formatCurrency(s?.outstanding ?? 0)} icon={Wallet} variant="amber" />
            <StatCard label="Collected (period)" value={formatCurrency(s?.total_collected ?? 0)} icon={TrendingUp} variant="green" />
            <StatCard label="Pending Complaints" value={s?.pending_complaints ?? 0} icon={AlertTriangle} variant="rose" />
            <StatCard label="Overdue Bills" value={s?.overdue_bills_count ?? 0} icon={Receipt} variant="violet" />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="card bg-gradient-to-br from-sky-600 to-cyan-600 text-white">
              <div className="card-body">
                <p className="text-xs uppercase tracking-[0.25em] text-sky-100">Collection Coverage</p>
                <p className="mt-3 text-3xl font-bold">{collectionCoverage}%</p>
                <p className="mt-1 text-sm text-sky-100">Collected versus outstanding amounts in the current period.</p>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-emerald-600 to-green-600 text-white">
              <div className="card-body">
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-100">Active Operations</p>
                <p className="mt-3 text-3xl font-bold">{(s?.total_bills ?? 0) + (s?.payments_count ?? 0)}</p>
                <p className="mt-1 text-sm text-emerald-100">Bills and payment transactions currently under review.</p>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
              <div className="card-body">
                <p className="text-xs uppercase tracking-[0.25em] text-violet-100">Service Load</p>
                <p className="mt-3 text-3xl font-bold">{(s?.pending_complaints ?? 0) + (s?.overdue_bills_count ?? 0)}</p>
                <p className="mt-1 text-sm text-violet-100">Pending complaints and overdue bills requiring follow-up.</p>
              </div>
            </div>
            <div className="card bg-gradient-to-br from-amber-500 to-orange-500 text-white">
              <div className="card-body">
                <p className="text-xs uppercase tracking-[0.25em] text-amber-100">New Consumers</p>
                <p className="mt-3 text-3xl font-bold">{s?.new_consumers ?? 0}</p>
                <p className="mt-1 text-sm text-amber-100">Fresh connections added during the reporting cycle.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card">
              <div className="card-header">
                <h3 className="text-sm font-bold text-slate-900">Monthly Revenue</h3>
              </div>
              <div className="card-body h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenue ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="text-sm font-bold text-slate-900">Collection Trend</h3>
              </div>
              <div className="card-body h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenue ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#0891b2" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="text-sm font-bold text-slate-900">Admin Management Hub</h3>
              <p className="text-xs text-slate-500">Direct access to the core operational modules of the water system.</p>
            </div>
            <div className="card-body grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {managementCards.map(({ label, description, path, icon: Icon, iconClass }) => (
                <Link
                  key={label}
                  to={path}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:bg-sky-50/70"
                >
                  <div className="flex items-start gap-3">
                    <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${iconClass}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">{label}</h4>
                      <p className="mt-1 text-xs text-slate-500">{description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="text-sm font-bold text-slate-900">Recent Bills</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Bill #</th>
                    <th>Consumer</th>
                    <th>Amount</th>
                    <th>Due</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(recentBills ?? []).slice(0, 8).map((bill) => (
                    <tr key={bill.id}>
                      <td className="font-medium">{bill.bill_number}</td>
                      <td>{bill.consumer?.name ?? `ID ${bill.consumer_id}`}</td>
                      <td>{formatCurrency(bill.total_amount)}</td>
                      <td>{bill.due_date}</td>
                      <td>
                        <span className={`badge badge-${bill.status === 'paid' ? 'success' : bill.status === 'overdue' ? 'danger' : 'warning'}`}>
                          {bill.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!recentBills?.length && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No recent bills
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
    </div>
  )
}
