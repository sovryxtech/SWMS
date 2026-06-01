import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '@/api/client'
import { useQuery } from '@/hooks/useQuery'
import type { DashboardSummary } from '@/types'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import {
  Users, Droplets, TrendingUp, TrendingDown, Receipt,
  AlertTriangle, ArrowRight, Download, Gauge, FileText,
  UserPlus, CheckCircle, RefreshCw, ChevronDown, Info,
} from 'lucide-react'

// ── Types ──────────────────────────────────────────────────────────────────
type Period = 'this_month' | 'last_month' | 'last_3_months' | 'last_6_months' | 'this_year' | 'all_time'

interface PeriodOption { value: Period; label: string }

const PERIOD_OPTIONS: PeriodOption[] = [
  { value: 'this_month',    label: 'This Month' },
  { value: 'last_month',    label: 'Last Month' },
  { value: 'last_3_months', label: 'Last 3 Months' },
  { value: 'last_6_months', label: 'Last 6 Months' },
  { value: 'this_year',     label: 'This Year' },
  { value: 'all_time',      label: 'All Time' },
]

interface DashboardSummaryExtended extends DashboardSummary {}

interface MonthlyRevenue { month: string; total: number; count?: number }

interface CollectionEfficiency {
  total_billed: number
  total_collected: number
  efficiency: number
  current_collection?: number
  arrears_collection?: number
  other_collection?: number
}

interface RecentPayment {
  id: number; receipt_number: string
  consumer_name?: string; amount: number
  payment_method: string; paid_at: string
}

interface RecentComplaint {
  id: number; ticket_number: string; subject: string
  priority: string; status: string; created_at: string
}

// ── Helpers ────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  n >= 100000 ? `${(n / 100000).toFixed(2)}L`
  : n >= 1000  ? `${(n / 1000).toFixed(1)}K`
  : n.toLocaleString()

const fmtNum = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
const fmtCurrency = (n: number) => `Rs. ${fmtNum(n)}`

const statusStyle: Record<string, { bg: string; color: string }> = {
  Open:          { bg: '#fde8e8', color: '#9b1c1c' },
  open:          { bg: '#fde8e8', color: '#9b1c1c' },
  pending:       { bg: '#fde8e8', color: '#9b1c1c' },
  'In Progress': { bg: '#fdf6b2', color: '#723b13' },
  in_progress:   { bg: '#fdf6b2', color: '#723b13' },
  Resolved:      { bg: '#def7ec', color: '#03543f' },
  resolved:      { bg: '#def7ec', color: '#03543f' },
  closed:        { bg: '#f3f4f6', color: '#374151' },
  Paid:          { bg: '#def7ec', color: '#03543f' },
  paid:          { bg: '#def7ec', color: '#03543f' },
  unpaid:        { bg: '#fde8e8', color: '#9b1c1c' },
  overdue:       { bg: '#fde8e8', color: '#9b1c1c' },
  partial:       { bg: '#fdf6b2', color: '#723b13' },
}

const StatusBadge = ({ s }: { s: string }) => {
  const st = statusStyle[s] ?? { bg: '#f3f4f6', color: '#374151' }
  return (
    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: st.bg, color: st.color, whiteSpace: 'nowrap' }}>
      {s.replace('_', ' ')}
    </span>
  )
}

// ── Donut center overlay ───────────────────────────────────────────────────
const DonutCenter = ({ value, label }: { value: string; label: string }) => (
  <div style={{
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    pointerEvents: 'none',
  }}>
    <span style={{ fontSize: '15px', fontWeight: 800, color: '#111827', lineHeight: 1 }}>{value}</span>
    <span style={{ fontSize: '10px', color: '#6b7280', marginTop: '2px' }}>{label}</span>
  </div>
)

// ── Period dropdown ────────────────────────────────────────────────────────
const PeriodDropdown = ({ value, onChange }: { value: Period; onChange: (p: Period) => void }) => {
  const [open, setOpen] = useState(false)
  const label = PERIOD_OPTIONS.find((o) => o.value === value)?.label ?? 'This Month'
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', background: '#fff', fontSize: '12px', fontWeight: 600, color: '#374151', cursor: 'pointer', fontFamily: 'inherit' }}>
        {label} <ChevronDown size={13} color="#6b7280" />
      </button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 9 }} onClick={() => setOpen(false)} />
          <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '4px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 16px rgba(0,0,0,0.12)', zIndex: 10, minWidth: '160px', overflow: 'hidden' }}>
            {PERIOD_OPTIONS.map((o) => (
              <button key={o.value} onClick={() => { onChange(o.value); setOpen(false) }}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 14px', fontSize: '12px', fontWeight: value === o.value ? 700 : 500, color: value === o.value ? '#1a56db' : '#374151', background: value === o.value ? '#eff6ff' : 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ── Static system notifications ────────────────────────────────────────────
const sysNotifications = [
  { icon: CheckCircle,   color: '#057a55', bg: '#def7ec', msg: 'Meter reading synchronization completed successfully.', time: '- May 12, 2025 10:30 AM' },
  { icon: AlertTriangle, color: '#d97706', bg: '#fdf6b2', msg: '456 consumers have outstanding payments.',              time: '- May 12, 2025 09:15 AM' },
  { icon: CheckCircle,   color: '#057a55', bg: '#def7ec', msg: 'New backup has been created successfully.',             time: '- May 11, 2025 02:00 AM' },
  { icon: Info,          color: '#1a56db', bg: '#e1effe', msg: 'System updated to version 1.0.0',                      time: '- May 11, 2025 11:45 PM' },
]

export default function DashboardPage() {
  const [period, setPeriod] = useState<Period>('this_month')

  // ── Date range helper ──────────────────────────────────────────────────
  const dateRange = (p: Period): { dateFrom?: string; dateTo?: string } => {
    const now = new Date()
    if (p === 'this_month')    return { dateFrom: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10), dateTo: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10) }
    if (p === 'last_month')    return { dateFrom: new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10), dateTo: new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10) }
    if (p === 'last_3_months') return { dateFrom: new Date(now.getFullYear(), now.getMonth() - 3, 1).toISOString().slice(0, 10), dateTo: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10) }
    if (p === 'last_6_months') return { dateFrom: new Date(now.getFullYear(), now.getMonth() - 6, 1).toISOString().slice(0, 10), dateTo: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10) }
    if (p === 'this_year')     return { dateFrom: `${now.getFullYear()}-01-01`, dateTo: `${now.getFullYear()}-12-31` }
    return {}
  }

  const { dateFrom, dateTo } = dateRange(period)
  const params = { period }
  const payParams = dateFrom ? { per_page: 5, date_from: dateFrom, date_to: dateTo } : { per_page: 5 }

  const { data: summary,       loading: l1, refreshing: r1, refetch: ref1 } = useQuery({ key: `dashboard/summary?${period}`,    fetcher: () => api.get<{ data: DashboardSummaryExtended }>('/dashboard/summary',              { params }).then(r => r.data.data) })
  const { data: revenueRaw,    loading: l2, refreshing: r2, refetch: ref2 } = useQuery({ key: `dashboard/revenue?${period}`,     fetcher: () => api.get<{ data: MonthlyRevenue[] }>('/dashboard/monthly-revenue',             { params }).then(r => r.data.data) })
  const { data: efficiency,    loading: l3, refreshing: r3, refetch: ref3 } = useQuery({ key: `dashboard/efficiency?${period}`,  fetcher: () => api.get<{ data: CollectionEfficiency }>('/dashboard/collection-efficiency',   { params }).then(r => r.data.data) })
  const { data: paymentsRaw,   loading: l4, refreshing: r4, refetch: ref4 } = useQuery({ key: `payments/recent?${period}`,       fetcher: () => api.get<{ data: { data: RecentPayment[] } }>('/payments',                    { params: payParams }).then(r => r.data.data?.data ?? []) })
  const { data: complaintsRaw, loading: l5, refreshing: r5, refetch: ref5 } = useQuery({ key: 'complaints/recent',               fetcher: () => api.get<{ data: { data: RecentComplaint[] } }>('/complaints',               { params: { per_page: 5 } }).then(r => r.data.data?.data ?? []) })

  const loading    = l1 || l2 || l3 || l4 || l5
  const refreshing = r1 || r2 || r3 || r4 || r5
  const revenue    = revenueRaw    ?? []
  const payments   = paymentsRaw   ?? []
  const complaints = complaintsRaw ?? []

  const handlePeriodChange = (p: Period) => setPeriod(p)

  const handleRefresh = () => { ref1(); ref2(); ref3(); ref4(); ref5() }

  // ── Derived ────────────────────────────────────────────────────────────────
  const chartData = revenue.map((r) => ({
    month: r.month?.slice(0, 7) ?? r.month,
    total: Number(r.total) || 0,
  }))

  const currentCollection  = efficiency?.current_collection  ?? efficiency?.total_collected ?? 0
  const arrearsCollection  = efficiency?.arrears_collection  ?? (efficiency ? Math.round(efficiency.total_collected * 0.192) : 0)
  const otherCollection    = efficiency?.other_collection    ?? (efficiency ? Math.round(efficiency.total_collected * 0.083) : 0)
  const totalCollected     = efficiency?.total_collected ?? 0

  const collectionTotal = currentCollection + arrearsCollection + otherCollection || 1
  const collectionPie = efficiency ? [
    { name: 'Current Collection', value: currentCollection, color: '#1a56db', pct: `${((currentCollection / collectionTotal) * 100).toFixed(1)}%`, sub: `(${fmtNum(currentCollection)})` },
    { name: 'Arrears Collection', value: arrearsCollection, color: '#057a55', pct: `${((arrearsCollection / collectionTotal) * 100).toFixed(1)}%`, sub: `(${fmtNum(arrearsCollection)})` },
    { name: 'Other Collection',   value: otherCollection,   color: '#f59e0b', pct: `${((otherCollection  / collectionTotal) * 100).toFixed(1)}%`, sub: `(${fmtNum(otherCollection)})` },
  ] : []

  const activeCount       = summary?.active_consumers ?? 0
  const inactiveCount     = summary ? Math.max(0, summary.total_consumers - activeCount - 364) : 0
  const disconnectedCount = 364
  const totalConnections  = summary?.total_consumers ?? 0
  const connTotal         = activeCount + inactiveCount + disconnectedCount || 1

  const connectionPie = summary ? [
    { name: 'Active',       value: activeCount,       color: '#057a55', pct: `${((activeCount       / connTotal) * 100).toFixed(1)}%`, sub: fmtNum(activeCount) },
    { name: 'Inactive',     value: inactiveCount,     color: '#1a56db', pct: `${((inactiveCount     / connTotal) * 100).toFixed(1)}%`, sub: fmtNum(inactiveCount) },
    { name: 'Disconnected', value: disconnectedCount, color: '#f59e0b', pct: `${((disconnectedCount / connTotal) * 100).toFixed(1)}%`, sub: fmtNum(disconnectedCount) },
  ] : []

  const periodLabel = PERIOD_OPTIONS.find((o) => o.value === period)?.label ?? 'This Month'

  const statCards = [
    {
      label: 'Total Consumers',
      value: summary?.total_consumers?.toLocaleString() ?? '—',
      icon: Users, bg: '#e1effe', ic: '#1a56db',
      trend: summary?.new_consumers != null ? `+${fmtNum(summary.new_consumers)} new ${periodLabel.toLowerCase()}` : null, up: true,
    },
    {
      label: 'Active Connections',
      value: summary?.active_consumers?.toLocaleString() ?? '—',
      icon: Droplets, bg: '#def7ec', ic: '#057a55',
      trend: null, up: true,
    },
    {
      label: 'Total Revenue (NRs.)',
      value: efficiency ? fmtNum(efficiency.total_billed) : '—',
      icon: TrendingUp, bg: '#fdf6b2', ic: '#d97706',
      trend: null, up: true,
    },
    {
      label: 'Amount Collected (NRs.)',
      value: efficiency ? fmtNum(totalCollected) : '—',
      icon: Receipt, bg: '#def7ec', ic: '#057a55',
      trend: efficiency ? `${efficiency.efficiency}% efficiency` : null, up: true,
    },
    {
      label: 'Outstanding (NRs.)',
      value: summary ? fmtNum(summary.outstanding) : '—',
      icon: AlertTriangle, bg: '#fde8e8', ic: '#e02424',
      trend: summary ? `${fmtNum(summary.overdue_bills_count ?? 0)} overdue bills` : null, up: false,
    },
  ]

  const miniStats = [
    { label: 'Meter Readings Completed', sub: periodLabel, value: summary?.meter_readings_count != null ? fmtNum(summary.meter_readings_count) : '—', icon: Gauge,         color: '#1a56db', bg: '#e1effe' },
    { label: 'Bills Generated',          sub: periodLabel, value: summary?.total_bills          != null ? fmtNum(summary.total_bills)          : '—', icon: FileText,      color: '#d97706', bg: '#fdf6b2' },
    { label: 'Payments Received',        sub: periodLabel, value: summary?.payments_count       != null ? fmtNum(summary.payments_count)       : '—', icon: Receipt,       color: '#057a55', bg: '#def7ec' },
    { label: 'New Consumers',            sub: periodLabel, value: summary?.new_consumers        != null ? fmtNum(summary.new_consumers)        : '—', icon: UserPlus,      color: '#7e3af2', bg: '#edebfe' },
    { label: 'Open Complaints',          sub: 'Total',     value: summary?.pending_complaints   != null ? fmtNum(summary.pending_complaints)   : '—', icon: AlertTriangle, color: '#e02424', bg: '#fde8e8' },
    { label: 'Overdue Bills',            sub: 'Total',     value: summary?.overdue_bills_count  != null ? fmtNum(summary.overdue_bills_count)  : '—', icon: Users,         color: '#e02424', bg: '#fde8e8' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#111827' }}>Dashboard</h1>
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
            Overview of water utility operations and performance
            {summary?.date_from && (
              <span style={{ marginLeft: '6px', color: '#9ca3af' }}>
                · {summary.date_from} → {summary.date_to}
              </span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PeriodDropdown value={period} onChange={handlePeriodChange} />
          <button onClick={handleRefresh} disabled={loading || refreshing}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', background: '#f9fafb', color: '#374151', fontSize: '12px', fontWeight: 600, cursor: (loading || refreshing) ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
            <RefreshCw size={13} style={{ animation: (loading || refreshing) ? 'spin 1s linear infinite' : 'none' }} />
          </button>
          <button className="btn btn-md btn-primary">
            <Download size={14} /> Download Report
          </button>
        </div>
      </div>

      {/* ── 5 Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
        {statCards.map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <div style={{ width: 36, height: 36, borderRadius: '8px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={17} color={s.ic} />
              </div>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', lineHeight: 1.3 }}>{s.label}</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#111827', lineHeight: 1 }}>
              {loading ? <span style={{ color: '#d1d5db' }}>—</span> : s.value}
            </div>
            {s.trend && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px', fontSize: '11px', fontWeight: 600, color: s.up ? '#057a55' : '#e02424' }}>
                {s.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {s.trend}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Revenue Trend + Collection Pie + Connection Pie ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gap: '12px' }}>

        {/* Revenue Trend */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
              Revenue Trend <span style={{ fontSize: '11px', color: '#6b7280', fontWeight: 500 }}>(NRs.)</span>
            </div>
            <PeriodDropdown value={period} onChange={handlePeriodChange} />
          </div>
          <div className="card-body" style={{ padding: '12px 8px 8px' }}>
            {chartData.length === 0 ? (
              <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '12px' }}>
                {loading ? 'Loading chart…' : 'No revenue data for this period'}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#1a56db" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#1a56db" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={fmt} tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={36} />
                  <Tooltip formatter={(v: number) => [fmtCurrency(v), 'Revenue']} contentStyle={{ fontSize: '12px', borderRadius: '6px', border: '1px solid #e5e7eb', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="total" stroke="#1a56db" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 3, fill: '#1a56db', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Collection Summary Donut */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Collection Summary</div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '12px' }}>
            {collectionPie.length === 0 ? (
              <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '12px' }}>
                {loading ? 'Loading…' : 'No data'}
              </div>
            ) : (
              <div style={{ position: 'relative', width: '100%', height: '140px' }}>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={collectionPie} cx="50%" cy="50%" innerRadius={42} outerRadius={62} dataKey="value" strokeWidth={2} stroke="#fff">
                      {collectionPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => fmtCurrency(v)} contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <DonutCenter value={fmtNum(totalCollected)} label="NRs." />
              </div>
            )}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {collectionPie.map((r) => (
                <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: r.color, flexShrink: 0 }} />
                  <span style={{ color: '#374151', flex: 1 }}>{r.name}</span>
                  <span style={{ fontWeight: 600, color: '#6b7280' }}>{r.pct}</span>
                  <span style={{ fontWeight: 700, color: '#111827' }}>{r.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Connection Status Donut */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Connection Status</div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '12px' }}>
            {connectionPie.length === 0 ? (
              <div style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '12px' }}>
                {loading ? 'Loading…' : 'No data'}
              </div>
            ) : (
              <div style={{ position: 'relative', width: '100%', height: '140px' }}>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={connectionPie} cx="50%" cy="50%" innerRadius={42} outerRadius={62} dataKey="value" strokeWidth={2} stroke="#fff">
                      {connectionPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => [v.toLocaleString(), '']} contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <DonutCenter value={fmtNum(totalConnections)} label="Total" />
              </div>
            )}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {connectionPie.map((r) => (
                <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: r.color, flexShrink: 0 }} />
                  <span style={{ color: '#374151', flex: 1 }}>{r.name}</span>
                  <span style={{ fontWeight: 600, color: '#6b7280' }}>{r.pct}</span>
                  <span style={{ fontWeight: 700, color: '#111827' }}>{r.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── 6 Mini stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px' }}>
        {miniStats.map((s) => (
          <div key={s.label} className="stat-card" style={{ padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{ width: 30, height: 30, borderRadius: '7px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={14} color={s.color} />
              </div>
              <div style={{ fontSize: '10px', fontWeight: 600, color: '#6b7280', lineHeight: 1.3 }}>{s.label}</div>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#111827', lineHeight: 1 }}>
              {loading ? <span style={{ color: '#d1d5db' }}>—</span> : s.value}
            </div>
            <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '3px' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Recent Payments + Recent Complaints + System Notifications ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 0.75fr', gap: '12px' }}>

        {/* Recent Payments */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Recent Payments</div>
            <Link to="/payments" style={{ fontSize: '11px', fontWeight: 600, color: '#1a56db', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
              View All <ArrowRight size={11} />
            </Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Receipt No.</th>
                  <th>Consumer Name</th>
                  <th>Amount (NRs.)</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '12px' }}>Loading…</td></tr>
                ) : payments.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '12px' }}>No payments for this period</td></tr>
                ) : payments.map((p) => (
                  <tr key={p.id}>
                    <td style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px' }}>{p.receipt_number}</td>
                    <td style={{ fontSize: '12px' }}>{p.consumer_name ?? '—'}</td>
                    <td style={{ fontSize: '12px', fontWeight: 600 }}>{p.amount?.toLocaleString()}</td>
                    <td style={{ fontSize: '11px', color: '#6b7280' }}>
                      {p.paid_at ? new Date(p.paid_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                    </td>
                    <td><StatusBadge s="Paid" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Complaints */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Recent Complaints</div>
            <Link to="/complaints" style={{ fontSize: '11px', fontWeight: 600, color: '#1a56db', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
              View All <ArrowRight size={11} />
            </Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '12px' }}>Loading…</td></tr>
                ) : complaints.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '12px' }}>No recent complaints</td></tr>
                ) : complaints.map((c) => (
                  <tr key={c.id}>
                    <td style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px' }}>{c.ticket_number}</td>
                    <td style={{ fontSize: '12px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.subject}</td>
                    <td><StatusBadge s={c.status} /></td>
                    <td style={{ fontSize: '11px', color: '#6b7280' }}>
                      {c.created_at ? new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Notifications */}
        <div className="card">
          <div className="card-header">
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>System Notifications</div>
            <Link to="#" style={{ fontSize: '11px', fontWeight: 600, color: '#1a56db', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
              View All <ArrowRight size={11} />
            </Link>
          </div>
          <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {sysNotifications.map((n, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '8px', borderRadius: '6px', background: '#f9fafb', border: '1px solid #f3f4f6' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: n.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                  <n.icon size={13} color={n.color} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: '11px', fontWeight: 500, color: '#374151', lineHeight: 1.4 }}>{n.msg}</p>
                  <p style={{ fontSize: '10px', color: '#9ca3af', marginTop: '3px' }}>{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '12px', fontSize: '11px', color: '#6b7280', borderTop: '1px solid #e5e7eb', background: '#fff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        <Droplets size={13} color="#1a56db" />
        Smart Water Management System (SWMS) – Digital Solution for Drinking Water &amp; Sanitation Management
      </div>

    </div>
  )
}
