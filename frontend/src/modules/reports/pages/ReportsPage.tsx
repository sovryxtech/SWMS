import { useState, useEffect, useCallback } from 'react'
import { Bell, Calendar, Download, FileText, RefreshCw, TrendingUp, Users, Wallet, CreditCard, Package, Briefcase } from 'lucide-react'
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
  SectionHeader,
  formInp,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { StatCard } from '@/components/shared'
import { usePageData } from '@/hooks/usePageData'
import {
  fetchDailyCollection,
  fetchMonthlyRevenueReport,
  fetchOutstandingReport,
  fetchConsumerReport,
  fetchComplaintReport,
  fetchPaymentReport,
  fetchBillReport,
  fetchInventoryReport,
  fetchEmployeeReport,
} from '../services/reportService'
import type {
  DailyCollectionParams,
  MonthlyRevenueParams,
  OutstandingParams,
  ConsumerReportParams,
  ComplaintReportParams,
  PaymentReportParams,
  BillReportParams,
  InventoryReportParams,
  EmployeeReportParams,
} from '../services/reportService'

type ReportKey = 'daily-collection' | 'monthly-revenue' | 'outstanding' | 'consumers' | 'complaints' | 'payments' | 'bills' | 'inventory' | 'employees'

interface ChartItem { period: string; value: number }
interface SummaryItem { label: string; value: string }
interface ReportData { chart: ChartItem[]; summary: SummaryItem[] }

const today = () => new Date().toISOString().split('T')[0]
const thirtyDaysAgo = () => { const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().split('T')[0] }

function csvEscape(v: unknown): string {
  const s = String(v ?? '')
  return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
}

function downloadCSV(filename: string, headers: string[], rows: Record<string, unknown>[]) {
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

const reportTypes: { key: ReportKey; label: string; icon: typeof Wallet; metric: string }[] = [
  { key: 'daily-collection', label: 'Daily Collection', icon: Wallet, metric: 'Collection' },
  { key: 'monthly-revenue', label: 'Monthly Revenue', icon: TrendingUp, metric: 'Revenue' },
  { key: 'outstanding', label: 'Outstanding Balances', icon: FileText, metric: 'Outstanding' },
  { key: 'consumers', label: 'Consumer Report', icon: Users, metric: 'Consumers' },
  { key: 'complaints', label: 'Complaint Report', icon: Bell, metric: 'Complaints' },
  { key: 'payments', label: 'Payment Report', icon: CreditCard, metric: 'Payments' },
  { key: 'bills', label: 'Bill Report', icon: FileText, metric: 'Bills' },
  { key: 'inventory', label: 'Inventory Report', icon: Package, metric: 'Items' },
  { key: 'employees', label: 'Employee Report', icon: Briefcase, metric: 'Employees' },
]

const _overviewCache: { data: Record<string, string> | null; pending: Promise<void> | null } = { data: null, pending: null }

async function fetchOverview(): Promise<Record<string, string>> {
  const [revenue, outstanding, consumers] = await Promise.all([
    fetchMonthlyRevenueReport().catch(() => null),
    fetchOutstandingReport().catch(() => null),
    fetchConsumerReport().catch(() => null),
  ])
  const monthly = revenue ?? []
  const totalRevenue = monthly.reduce((s, i) => s + i.collected, 0)
  const outstandingItems = outstanding ?? []
  const totalOutstanding = outstandingItems.reduce((s, i) => s + i.balance, 0)
  const consumersList = consumers ?? []
  const activeConsumers = consumersList.filter((i) => i.status === 'active').length
  return {
    revenue: `Rs. ${totalRevenue.toLocaleString()}`,
    outstanding: `Rs. ${totalOutstanding.toLocaleString()}`,
    consumers: activeConsumers.toLocaleString(),
    totalConsumers: consumersList.length.toLocaleString(),
  }
}

export default function ReportsPage() {
  const [active, setActive] = useState<ReportKey>('daily-collection')
  const [dateFrom, setDateFrom] = useState(thirtyDaysAgo())
  const [dateTo, setDateTo] = useState(today())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [overview, setOverview] = useState<Record<string, string>>(() => _overviewCache.data ?? {})

  const current = reportTypes.find((r) => r.key === active)!
  const CurrentIcon = current.icon
  const dateParams = { date_from: dateFrom, date_to: dateTo }

  const buildFetcher = useCallback(() => {
    const fetchMap: Record<ReportKey, (params: Record<string, string>) => Promise<ReportData>> = {
      'daily-collection': async (p) => {
        const items = await fetchDailyCollection(p as DailyCollectionParams)
        const total = items.reduce((s, i) => s + i.total, 0)
        return { chart: items.map((i) => ({ period: i.date, value: i.total })), summary: [
          { label: 'Collected', value: `Rs. ${total.toLocaleString()}` },
          { label: 'Transactions', value: String(items.length) },
          { label: 'Average Receipt', value: `Rs. ${items.length ? Math.round(total / items.length).toLocaleString() : '0'}` },
        ]}
      },
      'monthly-revenue': async (p) => {
        const items = await fetchMonthlyRevenueReport(p as MonthlyRevenueParams)
        const currentMonth = items[items.length - 1]
        return { chart: items.map((i) => ({ period: i.month, value: i.collected })), summary: [
          { label: 'Current Revenue', value: currentMonth ? `Rs. ${currentMonth.collected.toLocaleString()}` : 'Rs. 0' },
          { label: 'Billed', value: `Rs. ${items.reduce((s, i) => s + i.billed, 0).toLocaleString()}` },
          { label: 'Outstanding', value: `Rs. ${items.reduce((s, i) => s + i.outstanding, 0).toLocaleString()}` },
        ]}
      },
      'outstanding': async (p) => {
        const items = await fetchOutstandingReport(p as OutstandingParams)
        const total = items.reduce((s, i) => s + i.balance, 0)
        const byWard = items.reduce<Record<string, number>>((acc, i) => { acc[i.ward] = (acc[i.ward] || 0) + i.balance; return acc }, {})
        return { chart: Object.entries(byWard).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Total Outstanding', value: `Rs. ${total.toLocaleString()}` },
          { label: 'Accounts', value: String(items.length) },
          { label: 'Avg Balance', value: `Rs. ${items.length ? Math.round(total / items.length).toLocaleString() : '0'}` },
        ]}
      },
      'consumers': async (p) => {
        const items = await fetchConsumerReport(p as ConsumerReportParams)
        const active = items.filter((i) => i.status === 'active').length
        const byType = items.reduce<Record<string, number>>((acc, i) => { acc[i.connection_type] = (acc[i.connection_type] || 0) + 1; return acc }, {})
        return { chart: Object.entries(byType).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Total Consumers', value: String(items.length) },
          { label: 'Active Connections', value: String(active) },
          { label: 'Inactive', value: String(items.length - active) },
        ]}
      },
      'complaints': async (p) => {
        const items = await fetchComplaintReport(p as ComplaintReportParams)
        const open = items.filter((i) => i.status === 'open' || i.status === 'pending').length
        const resolved = items.filter((i) => i.status === 'resolved' || i.status === 'closed').length
        const byCategory = items.reduce<Record<string, number>>((acc, i) => { acc[i.category] = (acc[i.category] || 0) + 1; return acc }, {})
        return { chart: Object.entries(byCategory).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Open', value: String(open) }, { label: 'Resolved', value: String(resolved) }, { label: 'Total', value: String(items.length) },
        ]}
      },
      'payments': async (p) => {
        const items = await fetchPaymentReport(p as PaymentReportParams)
        const total = items.reduce((s, i) => s + i.amount, 0)
        const byMethod = items.reduce<Record<string, number>>((acc, i) => { acc[i.payment_method] = (acc[i.payment_method] || 0) + i.amount; return acc }, {})
        return { chart: Object.entries(byMethod).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Total Payments', value: `Rs. ${total.toLocaleString()}` },
          { label: 'Transactions', value: String(items.length) },
          { label: 'Avg Payment', value: `Rs. ${items.length ? Math.round(total / items.length).toLocaleString() : '0'}` },
        ]}
      },
      'bills': async (p) => {
        const items = await fetchBillReport(p as BillReportParams)
        const total = items.reduce((s, i) => s + Number(i.total_amount ?? 0), 0)
        const paid = items.filter((i) => i.status === 'paid').length
        const unpaid = items.filter((i) => i.status === 'unpaid' || i.status === 'pending').length
        const byMonth = items.reduce<Record<string, number>>((acc, i) => {
          const m = (i as any).bill_date ? (i as any).bill_date.slice(0, 7) : 'Unknown'
          acc[m] = (acc[m] || 0) + Number(i.total_amount ?? 0)
          return acc
        }, {})
        return { chart: Object.entries(byMonth).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Total Billed', value: `Rs. ${total.toLocaleString()}` },
          { label: 'Paid', value: String(paid) }, { label: 'Unpaid', value: String(unpaid) },
        ]}
      },
      'inventory': async () => {
        const items = await fetchInventoryReport()
        const totalValue = items.reduce((s, i) => s + (i.quantity * i.unit_price), 0)
        const lowStock = items.filter((i) => i.stock_status === 'low_stock' || i.stock_status === 'out_of_stock').length
        const byCategory = items.reduce<Record<string, number>>((acc, i) => { acc[i.category] = (acc[i.category] || 0) + 1; return acc }, {})
        return { chart: Object.entries(byCategory).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Total Items', value: String(items.length) },
          { label: 'Stock Value', value: `Rs. ${totalValue.toLocaleString()}` },
          { label: 'Low Stock', value: String(lowStock) },
        ]}
      },
      'employees': async () => {
        const items = await fetchEmployeeReport()
        const active = items.filter((i) => i.is_active).length
        const byDept = items.reduce<Record<string, number>>((acc, i) => { acc[i.department] = (acc[i.department] || 0) + 1; return acc }, {})
        return { chart: Object.entries(byDept).map(([period, value]) => ({ period, value })), summary: [
          { label: 'Total Employees', value: String(items.length) },
          { label: 'Active', value: String(active) },
          { label: 'Departments', value: String(Object.keys(byDept).length) },
        ]}
      },
    }
    return fetchMap[active](dateFrom || dateTo ? { ...(dateFrom ? { date_from: dateFrom } : {}), ...(dateTo ? { date_to: dateTo } : {}) } : {})
  }, [active, dateFrom, dateTo])

  const cacheKey = `${active}:${dateFrom}:${dateTo}`
  const { data, loading, refresh } = usePageData(cacheKey, buildFetcher)
  const chartData = data?.chart ?? []
  const summaryData = data?.summary ?? []

  useEffect(() => {
    if (_overviewCache.pending) {
      _overviewCache.pending.then(() => { if (_overviewCache.data) setOverview(_overviewCache.data) })
      return
    }
    _overviewCache.pending = fetchOverview().then((result) => {
      _overviewCache.data = result; _overviewCache.pending = null; setOverview(result)
    })
  }, [])

  const handleExport = () => {
    const parts = current.label.toLowerCase().replace(/\s+/g, '-')
    const filename = `${parts}-report-${today()}.csv`
    downloadCSV(filename, ['period', 'value'], chartData as any)
  }

  const dateLabel = dateFrom === dateTo ? dateFrom : `${dateFrom} – ${dateTo}`

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Reports Center"
        description="Generate operational, financial, consumer, and service performance reports."
        actions={
          <div className="flex items-center gap-2 relative">
            <div className="relative">
              <Button variant="secondary" size="sm" onClick={() => setShowDatePicker(!showDatePicker)}>
                <Calendar className="h-4 w-4" /> {dateLabel}
              </Button>
              {showDatePicker && (
                <div className="absolute right-0 top-full mt-2 z-20 bg-white rounded-xl border border-slate-200 shadow-lg p-4 flex gap-3" onClick={(e) => e.stopPropagation()}>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">From</label>
                    <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setShowDatePicker(false) }} className={formInp} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">To</label>
                    <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setShowDatePicker(false) }} className={formInp} />
                  </div>
                </div>
              )}
            </div>
            <Button variant="primary" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" /> Export Report
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Monthly Revenue" value={overview.revenue ?? 'Loading...'} icon={TrendingUp} variant="emerald" status="Collected" />
        <StatCard label="Outstanding Balance" value={overview.outstanding ?? 'Loading...'} icon={FileText} variant="amber" status="Pending" />
        <StatCard label="Active Consumers" value={overview.consumers ?? 'Loading...'} icon={Users} variant="blue" status="Registered" />
        <StatCard label="Total Consumers" value={overview.totalConsumers ?? 'Loading...'} icon={Bell} variant="purple" status="Registered" />
        <StatCard label="Exports Generated" value="128" icon={Download} variant="cyan" status="This Month" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Report Builder"
          description="Choose a report type and preview its current data before exporting."
          actions={
            <Button variant="secondary" size="sm" onClick={refresh}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          }
        >
          <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/80 px-5 py-4">
            {reportTypes.map((report) => {
              const Icon = report.icon
              const selected = active === report.key
              return (
                <button key={report.key} type="button" onClick={() => setActive(report.key)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                    selected ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {report.label}
                </button>
              )
            })}
          </div>

          {loading ? (
            <div className="flex h-[320px] items-center justify-center text-sm text-slate-400">Loading report data…</div>
          ) : (
            <div className="grid gap-5 p-5 lg:grid-cols-[1.5fr_0.8fr]">
              <div className="h-[320px] min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 12, right: 16, left: -14, bottom: 0 }}>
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
                      formatter={(value) => [typeof value === 'number' ? value.toLocaleString() : value ?? '', current.metric]}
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
                {summaryData.map((item) => (
                  <div key={item.label} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-b-0">
                    <span className="text-sm text-slate-500">{item.label}</span>
                    <span className="text-sm font-bold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <Panel title="Export Queue" description="Recently generated and scheduled report files.">
          <div className="flex h-[320px] items-center justify-center text-sm text-slate-400">
            <p>Export history will appear here</p>
          </div>
        </Panel>
      </div>
    </div>
  )
}
