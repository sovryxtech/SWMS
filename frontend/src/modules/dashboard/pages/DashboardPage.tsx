import { Link } from 'react-router-dom'
import {
  Users,
  Receipt,
  AlertTriangle,
  Droplets,
  Wallet,
  BellRing,
  Plus,
  CheckCircle2,
  Package,
  DollarSign,
  ClipboardList,
  Truck,
  FilePlus,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'

const stats = [
  { label: 'Total Consumers', value: '12,458', change: '+3.5%', helper: 'from last month', icon: Users, color: 'bg-sky-100 text-sky-600' },
  { label: 'Total Meters', value: '13,982', change: '+2.8%', helper: 'installed', icon: Droplets, color: 'bg-cyan-100 text-cyan-600' },
  { label: 'Monthly Revenue', value: 'Rs. 28,45,380', change: '+12.5%', helper: 'from last month', icon: Wallet, color: 'bg-emerald-100 text-emerald-600' },
  { label: 'Pending Bills', value: '2,156', change: '-4.1%', helper: 'awaiting payment', icon: Receipt, color: 'bg-amber-100 text-amber-600' },
  { label: 'Complaints', value: '86', change: '+8.2%', helper: 'open issues', icon: AlertTriangle, color: 'bg-rose-100 text-rose-600' },
  { label: 'Low Stock', value: '15', change: '-2', helper: 'needs refill', icon: Package, color: 'bg-violet-100 text-violet-600' },
]

const revenueData = [
  { month: 'Nov', revenue: 8500 },
  { month: 'Dec', revenue: 12000 },
  { month: 'Jan', revenue: 18000 },
  { month: 'Feb', revenue: 21000 },
  { month: 'Mar', revenue: 26000 },
  { month: 'Apr', revenue: 31000 },
  { month: 'May', revenue: 38000 },
]

const actions = [
  { label: 'Add Consumer', icon: Plus, color: 'bg-sky-100 text-sky-600' },
  { label: 'Generate Bill', icon: FilePlus, color: 'bg-cyan-100 text-cyan-600' },
  { label: 'Record Reading', icon: ClipboardList, color: 'bg-emerald-100 text-emerald-600' },
  { label: 'Receive Payment', icon: DollarSign, color: 'bg-amber-100 text-amber-600' },
  { label: 'Add Complaint', icon: AlertTriangle, color: 'bg-rose-100 text-rose-600' },
  { label: 'Stock In', icon: Truck, color: 'bg-indigo-100 text-indigo-600' },
]

const bills = [
  { id: 'BIL-2081-1345', consumer: 'Ram Kumar Shrestha', amount: 'Rs. 1,250', status: 'pending' },
  { id: 'BIL-2081-1344', consumer: 'Sita Devi Adhikari', amount: 'Rs. 950', status: 'paid' },
  { id: 'BIL-2081-1343', consumer: 'Mohan Bahadur Khadka', amount: 'Rs. 1,800', status: 'partial' },
  { id: 'BIL-2081-1342', consumer: 'Laxmi Kumari Thapa', amount: 'Rs. 1,150', status: 'pending' },
  { id: 'BIL-2081-1341', consumer: 'Gopal Prasad Paudel', amount: 'Rs. 850', status: 'paid' },
]

const notifications = [
  { time: '10:30 AM', text: 'Payment of Rs. 1,250 received from a customer', icon: BellRing, badge: 'bg-emerald-100 text-emerald-700' },
  { time: '10:15 AM', text: 'Meter reading recorded successfully', icon: CheckCircle2, badge: 'bg-sky-100 text-sky-700' },
  { time: '09:45 AM', text: 'New complaint was submitted', icon: AlertTriangle, badge: 'bg-amber-100 text-amber-700' },
  { time: '09:10 AM', text: '15mm Pipe stock is running low', icon: AlertTriangle, badge: 'bg-rose-100 text-rose-700' },
]

const lowStock = [
  { item: '15mm Pipe', available: '12 mtr', status: 'Low Stock' },
  { item: '20mm Valve', available: '5 pcs', status: 'Low Stock' },
  { item: 'Water Meter 15mm', available: '3 pcs', status: 'Low Stock' },
  { item: 'PPR Pipe 25mm', available: '8 mtr', status: 'Low Stock' },
]

const systemOverview = [
  { label: 'Total Users', value: '42' },
  { label: 'Active Users', value: '28' },
  { label: 'Today’s Readings', value: '1,245' },
  { label: 'Today’s Collection', value: 'Rs. 1,45,230' },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Premium water utility ERP dashboard with clean, fast workflows for office staff.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <span className="font-medium">May 24, 2024</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <span className="font-medium">This Month</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="h-[120px] rounded-[16px] border border-slate-200 bg-white shadow-sm">
            <CardContent className="flex flex-col justify-between gap-3 px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">{stat.label}</p>
                <p className="mt-3 text-2xl font-semibold text-slate-900">{stat.value}</p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">{stat.helper}</span>
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-[14px] ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.8fr_1fr]">
        <Card className="rounded-[16px] border border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Revenue analytics</h2>
              <p className="mt-1 text-sm text-slate-500">Monthly collection trend over six months.</p>
            </div>
            <Button variant="outline" size="sm">This Year</Button>
          </CardHeader>
          <CardContent className="h-[360px] px-4 pb-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={{ top: 14, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 16, borderColor: '#e2e8f0', boxShadow: '0 10px 30px rgba(15,23,42,0.08)' }} />
                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#1d4ed8' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="rounded-[16px] border border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
                <p className="mt-1 text-sm text-slate-500">Common tasks for daily operations.</p>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  className="flex h-[90px] w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-slate-200 bg-slate-50 px-3 text-center transition hover:border-sky-200 hover:bg-sky-50"
                >
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-3xl ${action.color}`}>
                    <action.icon className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{action.label}</p>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[16px] border border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Notifications</h2>
                <p className="mt-1 text-sm text-slate-500">Latest system alerts.</p>
              </div>
              <Link to="/reports" className="text-sm font-semibold text-sky-600 hover:text-sky-700">View All</Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {notifications.map((note) => (
                <div key={note.time} className="flex items-start gap-3 rounded-[16px] border border-slate-200 bg-slate-50 p-4">
                  <span className={`mt-1 inline-flex h-10 w-10 items-center justify-center rounded-2xl ${note.badge}`}>
                    <note.icon className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">{note.text}</p>
                    <p className="mt-1 text-xs text-slate-500">{note.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.8fr_1.2fr]">
        <Card className="rounded-[16px] border border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Bills</h2>
              <p className="mt-1 text-sm text-slate-500">Latest billing records with current status.</p>
            </div>
            <Link to="/billing" className="text-sm font-semibold text-sky-600 hover:text-sky-700">View all</Link>
          </CardHeader>
          <div className="overflow-x-auto rounded-[16px] border-t border-slate-200 bg-white">
            <table className="data-table min-w-[720px]">
              <thead>
                <tr className="h-[48px]">
                  <th>Bill number</th>
                  <th>Consumer name</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) => (
                  <tr key={bill.id} className="h-[52px]">
                    <td className="font-medium text-slate-900">{bill.id}</td>
                    <td>{bill.consumer}</td>
                    <td>{bill.amount}</td>
                    <td><StatusBadge status={bill.status} /></td>
                    <td>
                      <Button variant="ghost" size="sm">View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="rounded-[16px] border border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Inventory Alerts</h2>
                <p className="mt-1 text-sm text-slate-500">Low stock items awaiting restock.</p>
              </div>
              <Link to="/inventory" className="text-sm font-semibold text-sky-600 hover:text-sky-700">View All</Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {lowStock.map((item) => (
                <div key={item.item} className="flex items-center justify-between rounded-[16px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <div>
                    <p className="font-semibold text-slate-900">{item.item}</p>
                    <p className="mt-1 text-sm text-slate-500">Available: {item.available}</p>
                  </div>
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">{item.status}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[16px] border border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <h2 className="text-base font-semibold text-slate-900">System Overview</h2>
            </CardHeader>
            <CardContent className="grid gap-3">
              {systemOverview.map((stat) => (
                <div key={stat.label} className="rounded-[16px] border border-slate-200 bg-slate-50 px-4 py-4">
                  <p className="text-sm font-semibold text-slate-900">{stat.label}</p>
                  <p className="mt-2 text-xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
