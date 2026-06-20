import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ClipboardCheck, UserCheck, UserX, Users, FileWarning, FileText,
  Plus, Eye, X, Loader2, CheckCircle2, Ban,
} from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, DataTable, StatCard, StatusBadge } from '@/components/shared'
import {
  fetchConsumers,
  fetchVerificationStats,
  verifyConsumer,
  rejectConsumer,
  type VerificationStats,
} from '../services/consumerService'
import type { Consumer } from '@/types'

// ── State & Reducer ────────────────────────────────────────────────────────

interface FilterState {
  search: string
  status: string
  type: string
  page: number
}

type FilterAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_STATUS'; payload: string }
  | { type: 'SET_TYPE'; payload: string }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'RESET' }

const initialFilter: FilterState = { search: '', status: 'All', type: 'All', page: 1 }

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'SET_SEARCH': return { ...state, search: action.payload, page: 1 }
    case 'SET_STATUS': return { ...state, status: action.payload, page: 1 }
    case 'SET_TYPE':   return { ...state, type: action.payload, page: 1 }
    case 'SET_PAGE':   return { ...state, page: action.payload }
    case 'RESET':      return { ...initialFilter }
    default:           return state
  }
}

// ── Component ──────────────────────────────────────────────────────────────

export default function ConsumerVerificationPage() {
  const navigate = useNavigate()
  const [filter, dispatch] = useReducer(filterReducer, initialFilter)
  const { search, status, type, page } = filter

  const [consumers, setConsumers] = useState<Consumer[]>([])
  const [total, setTotal] = useState(0)
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(0)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(false)

  const [stats, setStats] = useState<VerificationStats | null>(null)
  const [selectedRecord, setSelectedRecord] = useState<Consumer | null>(null)
  const [processingId, setProcessingId] = useState<number | null>(null)

  // ── Fetch list ─────────────────────────────────────────────────────────
  const abortRef = useRef<AbortController | null>(null)

  const loadConsumers = useCallback(async () => {
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    setLoading(true)
    try {
      const params: Record<string, string | number> = { page, per_page: 15 }
      if (search) params.search = search
      if (status !== 'All') params.connection_status = status.toLowerCase()
      if (type !== 'All') params.connection_type = type.toLowerCase()

      const res = await fetchConsumers(params as Parameters<typeof fetchConsumers>[0])
      setConsumers(res.data)
      setTotal(res.total)
      setFrom(res.from)
      setTo(res.to)
      setPages(res.last_page)
    } catch {
      // aborted or network error — ignore
    } finally {
      setLoading(false)
    }
  }, [page, search, status, type])

  const loadStats = useCallback(() => {
    fetchVerificationStats().then(setStats).catch(() => {})
  }, [])

  useEffect(() => { loadConsumers() }, [loadConsumers])
  useEffect(() => { loadStats() }, [loadStats])

  // ── Actions ────────────────────────────────────────────────────────────
  const handleVerify = async (id: number) => {
    setProcessingId(id)
    try {
      const updated = await verifyConsumer(id)
      setConsumers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)))
      setSelectedRecord((prev) => (prev?.id === id ? { ...prev, ...updated } : prev))
      loadStats()
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (id: number) => {
    setProcessingId(id)
    try {
      const updated = await rejectConsumer(id)
      setConsumers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)))
      setSelectedRecord((prev) => (prev?.id === id ? { ...prev, ...updated } : prev))
      loadStats()
    } finally {
      setProcessingId(null)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      <SectionHeader
        title="Consumer Verification"
        description="Review and approve new consumer registrations"
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('/consumers/add')}>
            <Plus className="h-4 w-4" /> Add Consumer
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Pending Verification" value={stats?.pending ?? '—'}  icon={ClipboardCheck} variant="amber"   status="Needs Review" />
        <StatCard label="Approved Consumers"   value={stats?.approved ?? '—'} icon={UserCheck}      variant="emerald" status="Verified"     />
        <StatCard label="Rejected Applications" value={stats?.rejected ?? '—'} icon={UserX}         variant="rose"    status="Declined"     />
        <StatCard label="New Requests Today"   value={stats?.today ?? '—'}    icon={Users}          variant="blue"    status="Today"        />
        <StatCard label="Missing Documents"    value={stats?.missingDocs ?? '—'} icon={FileWarning}  variant="orange"  status="Incomplete"   />
        <StatCard label="Total Applications"   value={stats?.total ?? '—'}    icon={FileText}       variant="purple"  status="All Time"     />
      </div>

      {/* Filters */}
      <FilterPanel
        title="Search Verification"
        searchValue={search}
        onSearchChange={(v) => dispatch({ type: 'SET_SEARCH', payload: v })}
        searchPlaceholder="Search by name, mobile, consumer code..."
        onReset={() => dispatch({ type: 'RESET' })}
        filters={
          <>
            <FilterPanelSelect
              label="Status"
              value={status}
              onChange={(v) => dispatch({ type: 'SET_STATUS', payload: v })}
              options={['All', 'Pending', 'Active', 'Rejected', 'Inactive']}
            />
            <FilterPanelSelect
              label="Connection Type"
              value={type}
              onChange={(v) => dispatch({ type: 'SET_TYPE', payload: v })}
              options={['All', 'Domestic', 'Commercial', 'Institutional', 'Industrial']}
            />
          </>
        }
      />

      {/* Table */}
      <Panel
        title="Consumer Verification Queue"
        description="Review and process new registration requests"
        footer={
          total > 0 && (
            <TableFooter
              from={from}
              to={to}
              total={total}
              page={page}
              pages={pages}
              onPageChange={(p) => dispatch({ type: 'SET_PAGE', payload: p })}
            />
          )
        }
      >
        <DataTable<Consumer>
          loading={loading}
          data={consumers}
          keyField="id"
          columns={[
            { key: 'consumer_code', header: 'Registration ID' },
            {
              key: 'name',
              header: 'Consumer Name',
              render: (row) => (
                <div className="flex items-center gap-3">
                  <Avatar name={row.name} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-[11px] text-slate-400">{row.phone ?? '—'}</p>
                  </div>
                </div>
              ),
            },
            { key: 'phone', header: 'Mobile Number', render: (row) => row.phone ?? '—' },
            {
              key: 'address',
              header: 'Address',
              render: (row) => [row.address, row.palika_name ?? row.municipality].filter(Boolean).join(', ') || '—',
            },
            {
              key: 'connection_type',
              header: 'Connection Type',
              render: (row) => (
                <span className="badge badge-blue capitalize">{row.connection_type}</span>
              ),
            },
            {
              key: 'created_at',
              header: 'Registered Date',
              render: (row) => row.created_at?.slice(0, 10) ?? '—',
            },
            {
              key: 'connection_status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.connection_status} />,
            },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(row)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                  {row.connection_status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleVerify(row.id)}
                        disabled={processingId === row.id}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                      >
                        {processingId === row.id
                          ? <Loader2 className="h-3 w-3 animate-spin" />
                          : <CheckCircle2 className="h-3.5 w-3.5" />}
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(row.id)}
                        disabled={processingId === row.id}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        <Ban className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Panel>

      {/* Detail Drawer */}
      {selectedRecord && (
        <VerificationDrawer
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onVerify={handleVerify}
          onReject={handleReject}
          processing={processingId === selectedRecord.id}
        />
      )}
    </div>
  )
}

// ── Drawer ─────────────────────────────────────────────────────────────────

function VerificationDrawer({
  record,
  onClose,
  onVerify,
  onReject,
  processing,
}: {
  record: Consumer
  onClose: () => void
  onVerify: (id: number) => void
  onReject: (id: number) => void
  processing: boolean
}) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Consumer Verification</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.consumer_code}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">

          {/* Personal Info */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">Personal Information</h3>
            <div className="flex items-center gap-4 mb-4">
              <Avatar name={record.name} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">{record.name}</p>
                <p className="text-xs text-slate-500">{record.consumer_code}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Field label="Mobile"        value={record.phone} />
              <Field label="Email"         value={record.email} />
              <Field label="Citizenship No." value={record.citizenship_number} />
              <Field label="Address"       value={record.address} span />
              <Field label="Province"      value={record.province_name ?? record.province} />
              <Field label="District"      value={record.district_name ?? record.district} />
              <Field label="Palika"        value={record.palika_name} />
              <Field label="Ward"          value={record.ward_name ?? (record.ward_no ? `Ward ${record.ward_no}` : null)} />
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Connection Request */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-600">Connection Request</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Field label="Connection Type" value={<span className="capitalize">{record.connection_type}</span>} />
              <Field label="Status"          value={<StatusBadge status={record.connection_status} />} />
              <Field label="Registered Date" value={record.created_at?.slice(0, 10)} />
              <Field label="Connection Date" value={record.connection_date} />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-5 py-4">
          <div className="flex gap-3">
            {record.connection_status === 'pending' ? (
              <>
                <button
                  type="button"
                  onClick={() => onReject(record.id)}
                  disabled={processing}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
                  Reject Application
                </button>
                <button
                  type="button"
                  onClick={() => onVerify(record.id)}
                  disabled={processing}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  Approve Consumer
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// ── Helper ─────────────────────────────────────────────────────────────────

function Field({
  label,
  value,
  span,
}: {
  label: string
  value: React.ReactNode
  span?: boolean
}) {
  return (
    <div className={span ? 'col-span-2' : ''}>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800">{value ?? '—'}</p>
    </div>
  )
}
