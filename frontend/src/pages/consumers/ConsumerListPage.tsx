import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '@/api/client'
import { useQuery, invalidateCachePrefix } from '@/hooks'
import type { Consumer, PaginatedResponse } from '@/types'
import {
  Users, Droplets, Home, Building2, UserX, UserPlus,
  TrendingUp, Search, RotateCcw, Download, Plus,
  Eye, Pencil, Trash2, MoreVertical, ChevronLeft, ChevronRight,
  LayoutGrid, List,
} from 'lucide-react'

// ── Types ──────────────────────────────────────────────────────────────────
interface ConsumerStats {
  total: number
  active: number
  inactive: number
  residential: number
  commercial: number
  new_this_month: number
}

// ── Helpers ────────────────────────────────────────────────────────────────
const fmtNum = (n: number) => n?.toLocaleString('en-IN') ?? '0'

const connTypeBadge: Record<string, { bg: string; color: string; label: string }> = {
  domestic:      { bg: '#e1effe', color: '#1e429f', label: 'Residential' },
  residential:   { bg: '#e1effe', color: '#1e429f', label: 'Residential' },
  commercial:    { bg: '#fdf6b2', color: '#723b13', label: 'Commercial' },
  industrial:    { bg: '#edebfe', color: '#5521b5', label: 'Industrial' },
  institutional: { bg: '#def7ec', color: '#03543f', label: 'Government' },
  government:    { bg: '#def7ec', color: '#03543f', label: 'Government' },
}

const statusBadge: Record<string, { bg: string; color: string }> = {
  active:       { bg: '#def7ec', color: '#03543f' },
  inactive:     { bg: '#fde8e8', color: '#9b1c1c' },
  disconnected: { bg: '#fdf6b2', color: '#723b13' },
  suspended:    { bg: '#fdf6b2', color: '#723b13' },
  pending:      { bg: '#e1effe', color: '#1e429f' },
}

const paymentBadge: Record<string, { bg: string; color: string; label: string }> = {
  paid: { bg: '#def7ec', color: '#03543f', label: 'Paid' },
  due:  { bg: '#fde8e8', color: '#9b1c1c', label: 'Due' },
}

function Chip({ label, bg, color }: { label: string; bg: string; color: string }) {
  return (
    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: bg, color, whiteSpace: 'nowrap' }}>
      {label}
    </span>
  )
}

const WARDS = Array.from({ length: 20 }, (_, i) => `${i + 1}`)
const PER_PAGE_OPTIONS = [10, 25, 50, 100]

export default function ConsumerListPage() {
  const navigate = useNavigate()

  // ── State ──────────────────────────────────────────────────────────────
  const [consumers, setConsumers]   = useState<Consumer[]>([])
  const [meta, setMeta]             = useState<PaginatedResponse<Consumer>['meta'] | null>(null)
  const [loading, setLoading]       = useState(true)
  const [deleting, setDeleting]     = useState<number | null>(null)
  const [activeTab, setActiveTab]   = useState<'all' | 'active' | 'inactive' | 'residential' | 'commercial' | 'government'>('all')

  // filters
  const [search, setSearch]               = useState('')
  const [searchInput, setSearchInput]     = useState('')
  const [ward, setWard]                   = useState('')
  const [connectionType, setConnectionType] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [page, setPage]                   = useState(1)
  const [perPage, setPerPage]             = useState(10)

  // ── Fetch stats (cached — no reload flash on revisit) ────────────────
  const { data: stats, loading: statsLoading } = useQuery<ConsumerStats>(
    'consumers/stats',
    () => api.get<{ data: ConsumerStats }>('/consumers/stats').then(r => r.data.data),
    { ttl: 60_000 }
  )

  // ── Fetch list ─────────────────────────────────────────────────────────
  const fetchConsumers = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = { page, per_page: perPage }
      if (search)           params.search            = search
      if (ward)             params.ward              = ward
      if (connectionType)   params.connection_type   = connectionType
      if (connectionStatus) params.connection_status = connectionStatus
      if (paymentStatus)    params.payment_status    = paymentStatus

      const res = await api.get<PaginatedResponse<Consumer>>('/consumers', { params })
      setConsumers(res.data.data)
      setMeta(res.data.meta)
    } finally {
      setLoading(false)
    }
  }, [page, perPage, search, ward, connectionType, connectionStatus, paymentStatus])

  useEffect(() => { fetchConsumers() }, [fetchConsumers])

  // ── Tab → filter mapping ───────────────────────────────────────────────
  const applyTab = (tab: typeof activeTab) => {
    setActiveTab(tab)
    setPage(1)
    setConnectionStatus(tab === 'active' ? 'active' : tab === 'inactive' ? 'inactive' : '')
    setConnectionType(
      tab === 'residential' ? 'domestic'
      : tab === 'commercial' ? 'commercial'
      : tab === 'government' ? 'institutional'
      : ''
    )
  }

  const handleSearch = () => { setPage(1); setSearch(searchInput) }
  const handleReset  = () => {
    setSearchInput(''); setSearch(''); setWard(''); setConnectionType('')
    setConnectionStatus(''); setPaymentStatus(''); setPage(1); setActiveTab('all')
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this consumer?')) return
    setDeleting(id)
    try {
      await api.delete(`/consumers/${id}`)
      invalidateCachePrefix('consumers/')
      fetchConsumers()
    } finally {
      setDeleting(null)
    }
  }

  // ── Pagination helpers ─────────────────────────────────────────────────
  const totalPages = meta?.last_page ?? 1
  const pageNumbers = () => {
    const pages: (number | '...')[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (page > 3) pages.push('...')
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
      if (page < totalPages - 2) pages.push('...')
      pages.push(totalPages)
    }
    return pages
  }

  const statCards = [
    { label: 'Total Consumers',    value: stats?.total,          icon: Users,    bg: '#e1effe', ic: '#1a56db', trend: null },
    { label: 'Active Connections', value: stats?.active,         icon: Droplets, bg: '#def7ec', ic: '#057a55', trend: stats ? `${((stats.active / stats.total) * 100).toFixed(1)}% of total` : null, up: true },
    { label: 'Residential',        value: stats?.residential,    icon: Home,     bg: '#edebfe', ic: '#7e3af2', trend: stats ? `${((stats.residential / stats.total) * 100).toFixed(1)}% of total` : null, up: true },
    { label: 'Commercial',         value: stats?.commercial,     icon: Building2,bg: '#fdf6b2', ic: '#d97706', trend: stats ? `${((stats.commercial / stats.total) * 100).toFixed(1)}% of total` : null, up: true },
    { label: 'Inactive Consumers', value: stats?.inactive,       icon: UserX,    bg: '#fde8e8', ic: '#e02424', trend: null, up: false },
    { label: 'New This Month',     value: stats?.new_this_month, icon: UserPlus, bg: '#def7ec', ic: '#057a55', trend: null, up: true },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#e1effe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={17} color="#1a56db" />
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#111827' }}>Consumers</h1>
          </div>
          <p style={{ fontSize: '12px', color: '#6b7280', marginLeft: '42px' }}>
            <span style={{ color: '#9ca3af' }}>Dashboard</span>
            <span style={{ margin: '0 4px', color: '#d1d5db' }}>›</span>
            Consumers
          </p>
        </div>
        <button onClick={() => navigate('/consumers/new')} className="btn btn-md btn-primary">
          <Plus size={15} /> Add New Consumer
        </button>
      </div>

      {/* ── 6 Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '10px' }}>
        {statCards.map((s) => (
          <div key={s.label} className="stat-card" style={{ padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={15} color={s.ic} />
              </div>
              <span style={{ fontSize: '10px', fontWeight: 600, color: '#6b7280', lineHeight: 1.3 }}>{s.label}</span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#111827', lineHeight: 1 }}>
              {statsLoading ? <span style={{ color: '#d1d5db' }}>—</span> : fmtNum(s.value ?? 0)}
            </div>
            {s.trend && (
              <div style={{ fontSize: '10px', fontWeight: 600, color: s.up ? '#057a55' : '#e02424', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <TrendingUp size={10} /> {s.trend}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Filter bar ── */}
      <div className="card">
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr auto', gap: '10px', alignItems: 'flex-end' }}>

            {/* Search */}
            <div>
              <div className="filter-label">Search</div>
              <div style={{ position: 'relative' }}>
                <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
                <input
                  className="filter-input"
                  style={{ paddingLeft: '30px', width: '100%' }}
                  placeholder="Search by name, consumer ID, phone..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            {/* Ward */}
            <div>
              <div className="filter-label">Ward</div>
              <select className="filter-select" style={{ width: '100%' }} value={ward} onChange={(e) => { setWard(e.target.value); setPage(1) }}>
                <option value="">Select Ward</option>
                {WARDS.map((w) => <option key={w} value={w}>Ward {w}</option>)}
              </select>
            </div>

            {/* Consumer Type */}
            <div>
              <div className="filter-label">Consumer Type</div>
              <select className="filter-select" style={{ width: '100%' }} value={connectionType} onChange={(e) => { setConnectionType(e.target.value); setPage(1) }}>
                <option value="">All Types</option>
                <option value="domestic">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
                <option value="institutional">Government</option>
              </select>
            </div>

            {/* Connection Status */}
            <div>
              <div className="filter-label">Connection Status</div>
              <select className="filter-select" style={{ width: '100%' }} value={connectionStatus} onChange={(e) => { setConnectionStatus(e.target.value); setPage(1) }}>
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="disconnected">Disconnected</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            {/* Payment Status */}
            <div>
              <div className="filter-label">Payment Status</div>
              <select className="filter-select" style={{ width: '100%' }} value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1) }}>
                <option value="">All Status</option>
                <option value="paid">Paid</option>
                <option value="due">Due</option>
              </select>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={handleSearch} className="btn btn-md btn-primary">
                <Search size={13} /> Search
              </button>
              <button onClick={handleReset} className="btn btn-md btn-secondary">
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', borderBottom: '1px solid #f3f4f6' }}>
          <div style={{ display: 'flex', gap: '2px' }}>
            {(['all', 'active', 'inactive', 'residential', 'commercial', 'government'] as const).map((tab) => (
              <button key={tab} onClick={() => applyTab(tab)}
                style={{
                  padding: '10px 14px', fontSize: '12px', fontWeight: activeTab === tab ? 700 : 500,
                  border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
                  color: activeTab === tab ? '#1a56db' : '#6b7280',
                  borderBottom: `2px solid ${activeTab === tab ? '#1a56db' : 'transparent'}`,
                  textTransform: 'capitalize', transition: 'all 0.15s',
                }}>
                {tab === 'all' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-sm btn-secondary" style={{ gap: '5px' }}>
            <Download size={12} /> Export
          </button>
        </div>

        {/* ── Table header row ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>
            Consumer List{' '}
            {meta && <span style={{ fontSize: '12px', fontWeight: 500, color: '#6b7280' }}>({fmtNum(meta.total)} Total)</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Show</span>
            <select className="filter-select" style={{ width: '70px', padding: '4px 8px' }} value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1) }}>
              {PER_PAGE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>entries</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button className="btn btn-sm btn-secondary" style={{ padding: '5px 8px' }}><LayoutGrid size={13} /></button>
              <button className="btn btn-sm btn-secondary" style={{ padding: '5px 8px' }}><List size={13} /></button>
            </div>
          </div>
        </div>

        {/* ── Table ── */}
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '32px', paddingLeft: '16px' }}>
                  <input type="checkbox" style={{ cursor: 'pointer' }} />
                </th>
                <th>Consumer ID</th>
                <th>Consumer Name</th>
                <th>Phone / Email</th>
                <th>Ward</th>
                <th>Connection Type</th>
                <th>Connection No.</th>
                <th>Meter No.</th>
                <th>Status</th>
                <th>Payment Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 11 }).map((_, j) => (
                      <td key={j}><div style={{ height: '14px', background: '#f3f4f6', borderRadius: '4px', width: j === 1 ? '80px' : j === 2 ? '120px' : '60px' }} /></td>
                    ))}
                  </tr>
                ))
              ) : consumers.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', fontSize: '13px' }}>
                    No consumers found. Try adjusting your filters.
                  </td>
                </tr>
              ) : consumers.map((c) => {
                const typeInfo = connTypeBadge[c.connection_type] ?? { bg: '#f3f4f6', color: '#374151', label: c.connection_type }
                const stInfo   = statusBadge[c.connection_status] ?? { bg: '#f3f4f6', color: '#374151' }
                const hasDue   = (c.total_billed ?? 0) > (c.total_paid ?? 0)
                const pmtInfo  = hasDue ? paymentBadge.due : paymentBadge.paid
                const meter    = c.meters?.[0]

                return (
                  <tr key={c.id}>
                    <td style={{ paddingLeft: '16px' }}>
                      <input type="checkbox" style={{ cursor: 'pointer' }} />
                    </td>
                    <td>
                      <Link to={`/consumers/${c.id}`} style={{ color: '#1a56db', fontWeight: 600, fontSize: '12px', textDecoration: 'none' }}>
                        {c.consumer_code}
                      </Link>
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>{c.name}</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '1px' }}>{c.address ?? `${c.municipality ?? ''}, Ward ${c.ward_number ?? ''}`}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '12px', color: '#374151' }}>{c.phone ?? '—'}</div>
                      <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '1px' }}>{c.email ?? ''}</div>
                    </td>
                    <td>
                      {c.ward_number
                        ? <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: '#e1effe', color: '#1e429f' }}>Ward {c.ward_number}</span>
                        : <span style={{ color: '#9ca3af' }}>—</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        {c.connection_type === 'domestic' || c.connection_type === 'residential'
                          ? <Home size={12} color={typeInfo.color} />
                          : c.connection_type === 'commercial'
                          ? <Building2 size={12} color={typeInfo.color} />
                          : <Users size={12} color={typeInfo.color} />}
                        <Chip label={typeInfo.label} bg={typeInfo.bg} color={typeInfo.color} />
                      </div>
                    </td>
                    <td style={{ fontSize: '12px', color: '#374151' }}>
                      {`CONN-${c.consumer_code?.replace('CNS-', '') ?? '—'}`}
                    </td>
                    <td style={{ fontSize: '12px', color: '#374151' }}>
                      {meter ? meter.meter_number : <span style={{ color: '#9ca3af' }}>—</span>}
                    </td>
                    <td>
                      <Chip label={c.connection_status.charAt(0).toUpperCase() + c.connection_status.slice(1)} bg={stInfo.bg} color={stInfo.color} />
                    </td>
                    <td>
                      <Chip label={pmtInfo.label} bg={pmtInfo.bg} color={pmtInfo.color} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Link to={`/consumers/${c.id}`}>
                          <button title="View" style={actionBtn}><Eye size={13} color="#6b7280" /></button>
                        </Link>
                        <Link to={`/consumers/${c.id}/edit`}>
                          <button title="Edit" style={actionBtn}><Pencil size={13} color="#6b7280" /></button>
                        </Link>
                        <button title="Delete" disabled={deleting === c.id} onClick={() => handleDelete(c.id)} style={{ ...actionBtn, opacity: deleting === c.id ? 0.5 : 1 }}>
                          <Trash2 size={13} color="#e02424" />
                        </button>
                        <button title="More" style={actionBtn}><MoreVertical size={13} color="#6b7280" /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {meta && (
          <div className="pagination">
            <span>
              Showing {((page - 1) * perPage) + 1} to {Math.min(page * perPage, meta.total)} of {fmtNum(meta.total)} entries
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} style={pgBtn(false)}>
                <ChevronLeft size={13} />
              </button>
              {pageNumbers().map((p, i) =>
                p === '...'
                  ? <span key={`e${i}`} style={{ padding: '0 4px', color: '#9ca3af', fontSize: '12px' }}>…</span>
                  : <button key={p} onClick={() => setPage(p)} style={pgBtn(p === page)}>{p}</button>
              )}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} style={pgBtn(false)}>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Style helpers ──────────────────────────────────────────────────────────
const actionBtn: React.CSSProperties = {
  width: 28, height: 28, borderRadius: '6px', border: '1px solid #e5e7eb',
  background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', transition: 'all 0.15s', padding: 0,
}

const pgBtn = (active: boolean): React.CSSProperties => ({
  minWidth: 30, height: 30, borderRadius: '6px', border: `1px solid ${active ? '#1a56db' : '#e5e7eb'}`,
  background: active ? '#1a56db' : '#fff', color: active ? '#fff' : '#374151',
  fontSize: '12px', fontWeight: active ? 700 : 500, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px',
  transition: 'all 0.15s',
})
