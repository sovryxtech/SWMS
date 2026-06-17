import { useState } from 'react'
import { Bell, Calendar, Download, FileText, RefreshCw, TrendingUp, Users, Wallet } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, StatCard, Copyright } from '@/components/shared'
import { StatusBadge } from '@/components/shared'

type ReportKey = 'daily-collection' | 'monthly-revenue' | 'outstanding' | 'consumers' | 'complaints'

const reportTypes: {
  key: ReportKey
  label: string
  icon: typeof Wallet
  metric: string
  summary: { label: string; value: string }[]
  chart: { period: string; value: number }[]
}[] = [
  {
    key: 'daily-collection',
    label: 'Daily Collection',
    icon: Wallet,
    metric: 'Collection',
    summary: [
      { label: 'Collected Today', value: 'Rs. 1,84,000' },
      { label: 'Transactions', value: '186' },
      { label: 'Average Receipt', value: 'Rs. 989' },
    ],
    chart: [
      { period: '8 AM', value: 18000 },
      { period: '10 AM', value: 42000 },
      { period: '12 PM', value: 76000 },
      { period: '2 PM', value: 112000 },
      { period: '4 PM', value: 156000 },
      { period: '6 PM', value: 184000 },
    ],
  },
  {
    key: 'monthly-revenue',
    label: 'Monthly Revenue',
    icon: TrendingUp,
    metric: 'Revenue',
    summary: [
      { label: 'June Revenue', value: 'Rs. 30,50,000' },
      { label: 'Growth', value: '+12.4%' },
      { label: 'Paid Bills', value: '1,864' },
    ],
    chart: [
      { period: 'Jan', value: 2050000 },
      { period: 'Feb', value: 2190000 },
      { period: 'Mar', value: 2360000 },
      { period: 'Apr', value: 2580000 },
      { period: 'May', value: 2845380 },
      { period: 'Jun', value: 3050000 },
    ],
  },
  {
    key: 'outstanding',
    label: 'Outstanding Balances',
    icon: FileText,
    metric: 'Outstanding',
    summary: [
      { label: 'Total Outstanding', value: 'Rs. 24,50,000' },
      { label: 'Overdue Bills', value: '42' },
      { label: 'Recovery Rate', value: '74%' },
    ],
    chart: [
      { period: 'Ward 1', value: 260000 },
      { period: 'Ward 2', value: 310000 },
      { period: 'Ward 3', value: 280000 },
      { period: 'Ward 4', value: 220000 },
      { period: 'Ward 5', value: 390000 },
      { period: 'Ward 6', value: 450000 },
    ],
  },
  {
    key: 'consumers',
    label: 'Consumer Report',
    icon: Users,
    metric: 'Consumers',
    summary: [
      { label: 'Total Consumers', value: '12,458' },
      { label: 'Active Connections', value: '11,932' },
      { label: 'New Connections', value: '248' },
    ],
    chart: [
      { period: 'Jan', value: 11890 },
      { period: 'Feb', value: 12020 },
      { period: 'Mar', value: 12128 },
      { period: 'Apr', value: 12210 },
      { period: 'May', value: 12458 },
      { period: 'Jun', value: 12620 },
    ],
  },
  {
    key: 'complaints',
    label: 'Complaint Report',
    icon: Bell,
    metric: 'Complaints',
    summary: [
      { label: 'Open Complaints', value: '18' },
      { label: 'Resolved', value: '63' },
      { label: 'Avg Resolution', value: '2.4 days' },
    ],
    chart: [
      { period: 'Supply', value: 26 },
      { period: 'Meter', value: 18 },
      { period: 'Billing', value: 14 },
      { period: 'Leakage', value: 21 },
      { period: 'Connection', value: 7 },
    ],
  },
]

const exportRows = [
  { id: 1, name: 'Daily Collection Summary', period: 'May 24, 2024', owner: 'Admin Officer', status: 'completed' },
  { id: 2, name: 'Monthly Revenue Report', period: 'May 2024', owner: 'Nabin Bhandari', status: 'completed' },
  { id: 3, name: 'Outstanding Balance Aging', period: 'May 2024', owner: 'Asha Tamang', status: 'processing' },
  { id: 4, name: 'Complaint Resolution SLA', period: 'This Month', owner: 'Admin Officer', status: 'pending' },
]

export default function ReportsPage() {
  const [active, setActive] = useState<ReportKey>('daily-collection')
  const current = reportTypes.find((report) => report.key === active) ?? reportTypes[0]
  const CurrentIcon = current.icon

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Reports Center"
        description="Generate operational, financial, consumer, and service performance reports."
        actions={
          <>
            <Button variant="secondary" size="sm">
              <Calendar className="h-4 w-4" /> This Month
            </Button>
            <Button variant="primary" size="sm">
              <Download className="h-4 w-4" /> Export Report
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Monthly Revenue" value="Rs. 30,50,000" icon={TrendingUp} variant="emerald" status="Collected" />
        <StatCard label="Outstanding Balance" value="Rs. 24,50,000" icon={FileText} variant="amber" status="Pending" />
        <StatCard label="Active Consumers" value="11,932" icon={Users} variant="blue" status="Registered" />
        <StatCard label="Complaint SLA" value="2.4 days" icon={Bell} variant="purple" status="Average" />
        <StatCard label="Exports Generated" value="128" icon={Download} variant="cyan" status="This Month" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Report Builder"
          description="Choose a report type and preview its current data before exporting."
          actions={
            <Button variant="secondary" size="sm">
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          }
        >
          <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-4">
            {reportTypes.map((report) => {
              const Icon = report.icon
              const selected = active === report.key

              return (
                <button
                  key={report.key}
                  type="button"
                  onClick={() => setActive(report.key)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                    selected ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {report.label}
                </button>
              )
            })}
          </div>

          <div className="grid gap-5 p-5 lg:grid-cols-[1.5fr_0.8fr]">
            <div className="h-[320px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={current.chart} margin={{ top: 12, right: 16, left: -14, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reportValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', boxShadow: '0 10px 24px rgba(15,23,42,0.1)' }}
                    formatter={(value) => [
                      typeof value === 'number' ? value.toLocaleString() : value ?? '',
                      current.metric,
                    ]}
                  />
                  <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2.5} fill="url(#reportValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                  <CurrentIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{current.label}</h3>
                  <p className="text-xs text-slate-500">Preview dataset</p>
                </div>
              </div>
              {current.summary.map((item) => (
                <div key={item.label} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-b-0">
                  <span className="text-sm text-slate-500">{item.label}</span>
                  <span className="text-sm font-bold text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel
          title="Export Queue"
          description="Recently generated and scheduled report files."
          footer={<TableFooter from={1} to={exportRows.length} total={128} pages={16} />}
        >
          <DataTable
            loading={false}
            data={exportRows}
            keyField="id"
            columns={[
              { key: 'name', header: 'Report' },
              { key: 'period', header: 'Period' },
              { key: 'owner', header: 'Owner' },
              { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              {
                key: 'action',
                header: 'Action',
                render: (row) => (
                  <RowActions
                    label={row.name}
                    onView={() => window.alert(`View report ${row.name}`)}
                    onEdit={() => window.alert(`Edit report ${row.name}`)}
                    onDelete={() => window.confirm(`Delete report ${row.name}?`) && window.alert('Delete action is not implemented.')}
                  />
                ),
              },
            ]}
          />
        </Panel>
      </div>
    </div>
  )
}
