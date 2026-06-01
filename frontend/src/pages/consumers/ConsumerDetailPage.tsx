import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '@/api/client'
import type { Consumer, Bill, Payment, Complaint, Meter } from '@/types'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import {
  Users, ArrowLeft, Pencil, MoreVertical, Phone, Mail, MapPin,
  Droplets, FileText, Receipt, AlertTriangle, CheckCircle,
  TrendingDown, TrendingUp, CreditCard, Eye, Download,
  Gauge, Calendar, Hash, Home, Building2, Wifi, WifiOff,
  ChevronRight, RefreshCw,
} from 'lucide-react'

// ── Extended consumer type with detail fields ──────────────────────────────
interface ConsumerDetail extends Consumer {
  payments?: Payment[]
  complaints?: Complaint[]
  consumption_summary?: { month: string; consumption: number }[]
  bills?: Bill[]
}

// ── Helpers ────────────────────────────────────────────────────────────────
const fmtNum  = (n: number | null | undefined) => (n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })
const fmtDate = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

const connTypeLabel: Record<string, string> = {
  domestic: 'Residential', residential: 'Residential',
  commercial: 'Commercial', industrial: 'Industrial',
  institutional: 'Government',
}

const statusColors: Record<string, { bg: string; color: string }> = {
  active:       { bg: '#def7ec', color: '#03543f' },
  inactive:     { bg: '#fde8e8', color: '#9b1c1c' },
  disconnected: { bg: '#fdf6b2', color: '#723b13' },
  suspended:    { bg: '#fdf6b2', color: '#723b13' },
  paid:         { bg: '#def7ec', color: '#03543f' },
  unpaid:       { bg: '#fde8e8', color: '#9b1c1c' },
  partial:      { bg: '#fdf6b2', color: '#723b13' },
  overdue:      { bg: '#fde8e8', color: '#9b1c1c' },
  pending:      { bg: '#fde8e8', color: '#9b1c1c' },
  in_progress:  { bg: '#fdf6b2', color: '#723b13' },
  resolved:     { bg: '#def7ec', color: '#03543f' },
  closed:       { bg: '#f3f4f6', color: '#374151' },
}

function Chip({ label, bg, color }: { label: string; bg: string; color: string }) {
  return (
    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '4px', background: bg, color, whiteSpace: 'nowrap' }}>
      {label}
    </span>
  )
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '7px 0', borderBottom: '1px solid #f3f4f6', gap: '12px' }}>
      <span style={{ fontSize: '12px', color: '#6b7280', flexShrink: 0, minWidth: '130px' }}>{label}</span>
      <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827', textAlign: 'right' }}>{value}</span>
    </div>
  )
}

type TabId = 'overview' | 'connections' | 'billing' | 'payments' | 'complaints'
const TABS: { id: TabId; label: string }[] = [
  { id: 'overview',     label: 'Overview' },
  { id: 'connections',  label: 'Connections' },
  { id: 'billing',      label: 'Billing History' },
  { id: 'payments',     label: 'Payment History' },
  { id: 'complaints',   label: 'Complaints' },
]

export default function ConsumerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [consumer, setConsumer] = useState<ConsumerDetail | null>(null)
  const [loading, setLoading]   = useState(true)
  const [tab, setTab]           = useState<TabId>('overview')

  const load = () => {
    if (!id) return
    setLoading(true)
    api.get<{ data: ConsumerDetail }>(`/consumers/${id}`)
      .then((r) => setConsumer(r.data.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  // ── Derived ──────────────────────────────────────────────────────────────
  const meter      = consumer?.meters?.[0] as Meter | undefined
  const bills      = consumer?.bills ?? []
  const payments   = consumer?.payments ?? []
  const complaints = consumer?.complaints ?? []
  const consumption = consumer?.consumption_summary ?? []

  const totalDue       = (consumer?.total_billed ?? 0) - (consumer?.total_paid ?? 0)
  const lastPayment    = payments[0]
  const lastBill       = bills[0]
  const isOverdue      = totalDue > 0 && lastBill && new Date(lastBill.due_date) < new Date()
  const avgConsumption = consumption.length
    ? Math.round(consumption.reduce((s, c) => s + c.consumption, 0) / consumption.length)
    : 0
  const thisMonthConsumption = consumption[consumption.length - 1]?.consumption ?? 0
  const prevMonthConsumption = consumption[consumption.length - 2]?.consumption ?? 0
  const consumptionChange    = prevMonthConsumption
    ? (((thisMonthConsumption - prevMonthConsumption) / prevMonthConsumption) * 100).toFixed(1)
    : null

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ height: '40px', background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '16px' }}>
          <div style={{ height: '200px', background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
          <div style={{ height: '200px', background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
        </div>
      </div>
    )
  }

  if (!consumer) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
        <Users size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
        <p style={{ fontSize: '14px' }}>Consumer not found.</p>
        <button onClick={() => navigate('/consumers')} className="btn btn-md btn-primary" style={{ marginTop: '16px' }}>
          Back to Consumers
        </button>
      </div>
    )
  }

  const stColor = statusColors[consumer.connection_status] ?? { bg: '#f3f4f6', color: '#374151' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── Breadcrumb + actions ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#e1effe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={17} color="#1a56db" />
            </div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#111827' }}>Consumer Details</h1>
          </div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginLeft: '42px' }}>
            <Link to="/consumers" style={{ color: '#9ca3af', textDecoration: 'none' }}>Dashboard</Link>
            <span style={{ margin: '0 4px', color: '#d1d5db' }}>›</span>
            <Link to="/consumers" style={{ color: '#9ca3af', textDecoration: 'none' }}>Consumers</Link>
            <span style={{ margin: '0 4px', color: '#d1d5db' }}>›</span>
            Consumer Details
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => navigate('/consumers')} className="btn btn-md btn-secondary">
            <ArrowLeft size={14} /> Back
          </button>
          <Link to={`/consumers/${id}/edit`} className="btn btn-md btn-primary">
            <Pencil size={14} /> Edit Consumer
          </Link>
          <button className="btn btn-md btn-secondary" style={{ padding: '8px 10px' }}>
            <MoreVertical size={14} />
          </button>
        </div>
      </div>

      {/* ── Main layout: left wide + right sidebar ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '16px', alignItems: 'start' }}>

        {/* ══ LEFT COLUMN ══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* ── Profile card ── */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>

              {/* Avatar */}
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '3px solid #e0f2fe' }}>
                <Users size={32} color="#1a56db" />
              </div>

              {/* Name + code + contacts */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#111827' }}>{consumer.name}</h2>
                  <Chip label={`${consumer.connection_status.charAt(0).toUpperCase() + consumer.connection_status.slice(1)} Consumer`} bg={stColor.bg} color={stColor.color} />
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#1a56db', marginBottom: '10px' }}>{consumer.consumer_code}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  {consumer.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#374151' }}>
                      <Phone size={13} color="#6b7280" /> {consumer.phone}
                    </div>
                  )}
                  {consumer.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#374151' }}>
                      <Mail size={13} color="#6b7280" /> {consumer.email}
                    </div>
                  )}
                  {(consumer.address || consumer.municipality) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#374151' }}>
                      <MapPin size={13} color="#6b7280" />
                      {consumer.address ?? `${consumer.municipality ?? ''}, Ward ${consumer.ward_number ?? ''}`}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#9ca3af' }}>
                    <Calendar size={13} /> Registered On: {fmtDate(consumer.created_at)}
                  </div>
                </div>
              </div>

              {/* Right meta grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px', flexShrink: 0 }}>
                {[
                  { label: 'Consumer Type',    value: connTypeLabel[consumer.connection_type] ?? consumer.connection_type },
                  { label: 'Citizenship No.',  value: consumer.citizenship_number ?? '—' },
                  { label: 'Consumer Category',value: 'General' },
                  { label: 'Pan No.',          value: '—' },
                  { label: 'Occupation',       value: '—' },
                  { label: 'Gender',           value: '—' },
                  { label: 'Family Members',   value: '—' },
                  { label: 'Contact Address',  value: consumer.address ?? `${consumer.municipality ?? ''}, Ward ${consumer.ward_number ?? ''}` },
                ].map((r) => (
                  <div key={r.label}>
                    <div style={{ fontSize: '10px', color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>{r.label}</div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>{r.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div className="card">
            <div style={{ display: 'flex', borderBottom: '1px solid #f3f4f6', padding: '0 4px' }}>
              {TABS.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  style={{
                    padding: '11px 16px', fontSize: '13px', fontWeight: tab === t.id ? 700 : 500,
                    border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
                    color: tab === t.id ? '#1a56db' : '#6b7280',
                    borderBottom: `2px solid ${tab === t.id ? '#1a56db' : 'transparent'}`,
                    transition: 'all 0.15s', whiteSpace: 'nowrap',
                  }}>
                  {t.label}
                </button>
              ))}
            </div>

            <div style={{ padding: '20px' }}>
              {tab === 'overview'    && <OverviewTab consumer={consumer} meter={meter} bills={bills} consumption={consumption} avgConsumption={avgConsumption} thisMonthConsumption={thisMonthConsumption} consumptionChange={consumptionChange} />}
              {tab === 'connections' && <ConnectionsTab consumer={consumer} meter={meter} />}
              {tab === 'billing'     && <BillingTab bills={bills} />}
              {tab === 'payments'    && <PaymentsTab payments={payments} />}
              {tab === 'complaints'  && <ComplaintsTab complaints={complaints} />}
            </div>
          </div>

        </div>

        {/* ══ RIGHT SIDEBAR ══ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Account Summary */}
          <div className="card">
            <div style={{ padding: '14px 16px', background: '#1a56db', borderRadius: '8px 8px 0 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={16} color="#fff" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>Account Summary</span>
              </div>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>Total Due (NRs.)</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '24px', fontWeight: 800, color: totalDue > 0 ? '#e02424' : '#057a55' }}>
                    {fmtNum(totalDue)}
                  </span>
                  {isOverdue && <Chip label="Overdue" bg="#fde8e8" color="#9b1c1c" />}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ padding: '10px', background: '#f9fafb', borderRadius: '6px', border: '1px solid #f3f4f6' }}>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '3px' }}>Last Payment (NRs.)</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>{lastPayment ? fmtNum(lastPayment.amount) : '—'}</div>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '2px' }}>Date: {fmtDate(lastPayment?.payment_date)}</div>
                </div>
                <div style={{ padding: '10px', background: '#f9fafb', borderRadius: '6px', border: '1px solid #f3f4f6' }}>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '3px' }}>Last Bill Amount (NRs.)</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>{lastBill ? fmtNum(lastBill.total_amount) : '—'}</div>
                  <div style={{ fontSize: '10px', color: '#9ca3af', marginTop: '2px' }}>Date: {fmtDate(lastBill?.created_at)}</div>
                </div>
              </div>
              <button className="btn btn-md btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <CreditCard size={14} /> Make Payment
              </button>
            </div>
          </div>

          {/* Contact Information */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={14} color="#1a56db" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Contact Information</span>
              </div>
            </div>
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '0' }}>
              <InfoRow label="Mobile Number"    value={consumer.phone ?? '—'} />
              <InfoRow label="Alternate Number" value="—" />
              <InfoRow label="Email Address"    value={consumer.email ?? '—'} />
            </div>
          </div>

          {/* Additional Information */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Hash size={14} color="#1a56db" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Additional Information</span>
              </div>
            </div>
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '0' }}>
              <InfoRow label="Landmark"         value="—" />
              <InfoRow label="Water Source"     value="—" />
              <InfoRow label="Ward"             value={consumer.ward_number ? `Ward ${consumer.ward_number}` : '—'} />
              <InfoRow label="Latitude / Longitude" value={consumer.latitude ? `${consumer.latitude}, ${consumer.longitude}` : '—'} />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RefreshCw size={14} color="#1a56db" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Quick Actions</span>
              </div>
            </div>
            <div style={{ padding: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { icon: MapPin,    label: 'View on Map',            color: '#1a56db', bg: '#e1effe' },
                { icon: Download,  label: 'Download Receipt',       color: '#057a55', bg: '#def7ec' },
                { icon: FileText,  label: 'Generate Statement',     color: '#d97706', bg: '#fdf6b2' },
                { icon: Users,     label: 'Transfer Ownership',     color: '#7e3af2', bg: '#edebfe' },
              ].map((a) => (
                <button key={a.label} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                  padding: '10px 8px', borderRadius: '8px', border: `1px solid ${a.bg}`,
                  background: a.bg, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                }}>
                  <a.icon size={16} color={a.color} />
                  <span style={{ fontSize: '10px', fontWeight: 600, color: a.color, textAlign: 'center', lineHeight: 1.3 }}>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

// ── Tab: Overview ──────────────────────────────────────────────────────────
function OverviewTab({ consumer, meter, bills, consumption, avgConsumption, thisMonthConsumption, consumptionChange }: {
  consumer: ConsumerDetail; meter?: Meter; bills: Bill[]
  consumption: { month: string; consumption: number }[]
  avgConsumption: number; thisMonthConsumption: number; consumptionChange: string | null
}) {
  const stColor = statusColors[meter?.status ?? 'inactive'] ?? { bg: '#f3f4f6', color: '#374151' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Connection Information */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Droplets size={15} color="#1a56db" />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Connection Information</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
          {[
            { label: 'Connection No.',    value: `CONN-${consumer.consumer_code?.replace('CNS-', '') ?? '—'}` },
            { label: 'Connection Type',   value: connTypeLabel[consumer.connection_type] ?? consumer.connection_type },
            { label: 'Meter No.',         value: meter?.meter_number ?? '—' },
            { label: 'Installation Date', value: fmtDate(meter?.installation_date) },
            { label: 'Connection Status', value: <Chip label={consumer.connection_status.charAt(0).toUpperCase() + consumer.connection_status.slice(1)} bg={statusColors[consumer.connection_status]?.bg ?? '#f3f4f6'} color={statusColors[consumer.connection_status]?.color ?? '#374151'} /> },
            { label: 'Connection Address',value: consumer.address ?? `${consumer.municipality ?? ''}, Ward ${consumer.ward_number ?? ''}` },
            { label: 'GPS Location',      value: consumer.latitude ? `${consumer.latitude}, ${consumer.longitude}` : '—' },
            { label: 'Tariff Type',       value: connTypeLabel[consumer.connection_type] ?? '—' },
            { label: 'Security Deposit',  value: '—' },
            { label: 'Remarks',           value: '—' },
          ].map((r) => (
            <div key={r.label} style={{ display: 'flex', gap: '12px', padding: '7px 0', borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', minWidth: '140px', flexShrink: 0 }}>{r.label}</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Bills */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={15} color="#d97706" />
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Recent Bills</span>
          </div>
          <Link to={`/billing?consumer_id=${consumer.id}`} style={{ fontSize: '11px', fontWeight: 600, color: '#1a56db', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '3px' }}>
            View All Bills <ChevronRight size={11} />
          </Link>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Bill No.</th>
              <th>Bill Month</th>
              <th>Bill Date</th>
              <th>Amount (NRs.)</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '12px' }}>No bills found</td></tr>
            ) : bills.slice(0, 5).map((b) => {
              const bs = statusColors[b.status] ?? { bg: '#f3f4f6', color: '#374151' }
              return (
                <tr key={b.id}>
                  <td style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px' }}>{b.bill_number}</td>
                  <td style={{ fontSize: '12px' }}>{b.billing_period_start ? new Date(b.billing_period_start).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}</td>
                  <td style={{ fontSize: '12px', color: '#6b7280' }}>{fmtDate(b.created_at)}</td>
                  <td style={{ fontSize: '12px', fontWeight: 600 }}>{fmtNum(b.total_amount)}</td>
                  <td style={{ fontSize: '12px', color: '#6b7280' }}>{fmtDate(b.due_date)}</td>
                  <td><Chip label={b.status.charAt(0).toUpperCase() + b.status.slice(1)} bg={bs.bg} color={bs.color} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Consumption Summary */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Gauge size={15} color="#057a55" />
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Consumption Summary</span>
          </div>
          <span style={{ fontSize: '11px', color: '#9ca3af' }}>(In Liters)</span>
        </div>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            <div>
              <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>Average Monthly Consumption</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#1a56db' }}>{fmtNum(avgConsumption)} <span style={{ fontSize: '12px', fontWeight: 500, color: '#6b7280' }}>Ltr.</span></div>
            </div>
            <div>
              <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '2px' }}>This Month Consumption</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#111827' }}>{fmtNum(thisMonthConsumption)} <span style={{ fontSize: '12px', fontWeight: 500, color: '#6b7280' }}>Ltr.</span></div>
              {consumptionChange && (
                <div style={{ fontSize: '11px', fontWeight: 600, color: parseFloat(consumptionChange) >= 0 ? '#e02424' : '#057a55', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                  {parseFloat(consumptionChange) >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {Math.abs(parseFloat(consumptionChange))}%
                </div>
              )}
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {consumption.length > 0 ? (
              <ResponsiveContainer width="100%" height={100}>
                <BarChart data={consumption} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip formatter={(v: number) => [`${v.toLocaleString()} L`, 'Consumption']} contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
                  <Bar dataKey="consumption" fill="#1a56db" radius={[3, 3, 0, 0]}
                    label={false}
                    // last bar green
                    {...{} as object}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '12px' }}>No consumption data</div>
            )}
          </div>
        </div>
      </div>

      {/* Notes */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <FileText size={15} color="#6b7280" />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Notes</span>
        </div>
        <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '6px', border: '1px solid #f3f4f6', fontSize: '12px', color: '#9ca3af' }}>
          No notes available for this consumer.
        </div>
      </div>

    </div>
  )
}

// ── Tab: Connections ───────────────────────────────────────────────────────
function ConnectionsTab({ consumer, meter }: { consumer: ConsumerDetail; meter?: Meter }) {
  const stColor = statusColors[meter?.status ?? 'inactive'] ?? { bg: '#f3f4f6', color: '#374151' }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Wifi size={15} color="#1a56db" />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Meter Information</span>
        </div>
        {meter ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
            {[
              { label: 'Meter Number',      value: meter.meter_number },
              { label: 'Meter Type',        value: meter.meter_type },
              { label: 'Initial Reading',   value: `${meter.initial_reading} units` },
              { label: 'Current Reading',   value: `${meter.current_reading} units` },
              { label: 'Installation Date', value: fmtDate(meter.installation_date) },
              { label: 'Last Reading Date', value: fmtDate(meter.last_reading_date) },
              { label: 'Status',            value: <Chip label={meter.status.charAt(0).toUpperCase() + meter.status.slice(1)} bg={stColor.bg} color={stColor.color} /> },
            ].map((r) => (
              <div key={r.label} style={{ display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                <span style={{ fontSize: '12px', color: '#6b7280', minWidth: '150px', flexShrink: 0 }}>{r.label}</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>{r.value}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af', fontSize: '12px', background: '#f9fafb', borderRadius: '6px' }}>
            <WifiOff size={24} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
            No meter assigned to this consumer.
          </div>
        )}
      </div>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Droplets size={15} color="#1a56db" />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>Connection Details</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
          {[
            { label: 'Connection Type',   value: connTypeLabel[consumer.connection_type] ?? consumer.connection_type },
            { label: 'Connection Status', value: <Chip label={consumer.connection_status.charAt(0).toUpperCase() + consumer.connection_status.slice(1)} bg={statusColors[consumer.connection_status]?.bg ?? '#f3f4f6'} color={statusColors[consumer.connection_status]?.color ?? '#374151'} /> },
            { label: 'Connection Date',   value: fmtDate(consumer.connection_date) },
            { label: 'Ward',              value: consumer.ward_number ? `Ward ${consumer.ward_number}` : '—' },
            { label: 'Municipality',      value: consumer.municipality ?? '—' },
            { label: 'District',          value: consumer.district ?? '—' },
            { label: 'Province',          value: consumer.province ?? '—' },
          ].map((r) => (
            <div key={r.label} style={{ display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', minWidth: '150px', flexShrink: 0 }}>{r.label}</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Tab: Billing History ───────────────────────────────────────────────────
function BillingTab({ bills }: { bills: Bill[] }) {
  return (
    <div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Bill No.</th>
            <th>Period</th>
            <th>Consumption</th>
            <th>Total (NRs.)</th>
            <th>Paid (NRs.)</th>
            <th>Due (NRs.)</th>
            <th>Due Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {bills.length === 0 ? (
            <tr><td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: '#9ca3af', fontSize: '12px' }}>No billing history</td></tr>
          ) : bills.map((b) => {
            const bs = statusColors[b.status] ?? { bg: '#f3f4f6', color: '#374151' }
            return (
              <tr key={b.id}>
                <td style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px' }}>{b.bill_number}</td>
                <td style={{ fontSize: '12px' }}>
                  {b.billing_period_start ? new Date(b.billing_period_start).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—'}
                </td>
                <td style={{ fontSize: '12px' }}>{fmtNum(b.consumption)} L</td>
                <td style={{ fontSize: '12px', fontWeight: 600 }}>{fmtNum(b.total_amount)}</td>
                <td style={{ fontSize: '12px', color: '#057a55', fontWeight: 600 }}>{fmtNum(b.paid_amount)}</td>
                <td style={{ fontSize: '12px', color: b.due_amount > 0 ? '#e02424' : '#374151', fontWeight: 600 }}>{fmtNum(b.due_amount)}</td>
                <td style={{ fontSize: '12px', color: '#6b7280' }}>{fmtDate(b.due_date)}</td>
                <td><Chip label={b.status.charAt(0).toUpperCase() + b.status.slice(1)} bg={bs.bg} color={bs.color} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ── Tab: Payment History ───────────────────────────────────────────────────
function PaymentsTab({ payments }: { payments: Payment[] }) {
  return (
    <div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Receipt No.</th>
            <th>Amount (NRs.)</th>
            <th>Method</th>
            <th>Transaction ID</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {payments.length === 0 ? (
            <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#9ca3af', fontSize: '12px' }}>No payment history</td></tr>
          ) : payments.map((p) => (
            <tr key={p.id}>
              <td style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px' }}>{p.receipt_number}</td>
              <td style={{ fontSize: '12px', fontWeight: 600, color: '#057a55' }}>{fmtNum(p.amount)}</td>
              <td style={{ fontSize: '12px', textTransform: 'capitalize' }}>{p.payment_method.replace('_', ' ')}</td>
              <td style={{ fontSize: '12px', color: '#6b7280' }}>{p.transaction_id ?? '—'}</td>
              <td style={{ fontSize: '12px', color: '#6b7280' }}>{fmtDate(p.payment_date)}</td>
              <td><Chip label="Paid" bg="#def7ec" color="#03543f" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Tab: Complaints ────────────────────────────────────────────────────────
function ComplaintsTab({ complaints }: { complaints: Complaint[] }) {
  return (
    <div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Ticket No.</th>
            <th>Subject</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {complaints.length === 0 ? (
            <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#9ca3af', fontSize: '12px' }}>No complaints found</td></tr>
          ) : complaints.map((c) => {
            const cs = statusColors[c.status] ?? { bg: '#f3f4f6', color: '#374151' }
            const ps: Record<string, { bg: string; color: string }> = {
              low:      { bg: '#def7ec', color: '#03543f' },
              medium:   { bg: '#fdf6b2', color: '#723b13' },
              high:     { bg: '#fde8e8', color: '#9b1c1c' },
              critical: { bg: '#fde8e8', color: '#7f1d1d' },
            }
            const pc = ps[c.priority] ?? { bg: '#f3f4f6', color: '#374151' }
            return (
              <tr key={c.id}>
                <td style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px' }}>{c.ticket_number}</td>
                <td style={{ fontSize: '12px', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.subject}</td>
                <td style={{ fontSize: '12px', color: '#6b7280' }}>{c.category ?? '—'}</td>
                <td><Chip label={c.priority.charAt(0).toUpperCase() + c.priority.slice(1)} bg={pc.bg} color={pc.color} /></td>
                <td><Chip label={c.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())} bg={cs.bg} color={cs.color} /></td>
                <td style={{ fontSize: '12px', color: '#6b7280' }}>{fmtDate(c.created_at)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
