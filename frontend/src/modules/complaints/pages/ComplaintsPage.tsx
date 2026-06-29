import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, CheckCircle2, Clock3, Loader2, Plus, UserCheck, X } from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, StatCard, StatusBadge, LocationFilter } from '@/components/shared'
import { useT } from '@/i18n'
import { usePageData, clearPageCache } from '@/hooks/usePageData'
import {
  fetchComplaints, fetchComplaintStats, deleteComplaint,
  resolveComplaint, closeComplaint,
} from '../services/complaintService'
import type { Complaint } from '@/types'
import type { ComplaintStats } from '../services/complaintService'

interface PageData {
  complaints: Complaint[]
  pagination: { total: number; last_page: number; per_page: number; current_page: number }
  stats: ComplaintStats
}

const priorityColor: Record<string, string> = {
  critical: 'bg-rose-100 text-rose-700',
  high:     'bg-orange-100 text-orange-700',
  medium:   'bg-amber-100 text-amber-700',
  low:      'bg-slate-100 text-slate-600',
}

export default function ComplaintsPage() {
  const t = useT()
  const navigate = useNavigate()
  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('All Status')
  const [priority, setPriority] = useState('All Priority')
  const [category, setCategory] = useState('All Category')
  const [location, setLocation] = useState({ province_id: null as number | null, district_id: null as number | null, palika_id: null as number | null, ward_id: null as number | null })
  const [page, setPage]         = useState(1)
  const [viewRecord, setViewRecord]     = useState<Complaint | null>(null)
  const [resolveNotes, setResolveNotes] = useState('')
  const [resolving, setResolving]       = useState(false)

  const buildParams = () => {
    const params: Record<string, unknown> = { page, per_page: 15 }
    if (search) params.search = search
    if (status   !== 'All Status')   params.status   = status.toLowerCase().replace(/\s+/g, '_')
    if (priority !== 'All Priority') params.priority = priority.toLowerCase()
    if (category !== 'All Category') params.category = category.toLowerCase()
    if (location.province_id) params.province_id = location.province_id
    if (location.district_id) params.district_id = location.district_id
    if (location.palika_id)   params.palika_id   = location.palika_id
    if (location.ward_id)     params.ward_id     = location.ward_id
    return params
  }

  const cacheKey = `complaints:${JSON.stringify(buildParams())}`

  const { data, loading, refresh } = usePageData<PageData>(cacheKey, async () => {
    const params = buildParams()
    const [cRes, sRes] = await Promise.all([
      fetchComplaints(params as Parameters<typeof fetchComplaints>[0]),
      page === 1 ? fetchComplaintStats() : Promise.resolve(null),
    ])
    return {
      complaints: cRes.data,
      pagination: { total: cRes.total, last_page: cRes.last_page, per_page: cRes.per_page, current_page: cRes.current_page },
      stats: sRes ?? { total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 },
    }
  })

  const complaints = data?.complaints ?? []
  const pagination = data?.pagination ?? { total: 0, last_page: 1, per_page: 15, current_page: 1 }
  const stats      = data?.stats      ?? { total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 }

  const from = pagination.total ? (pagination.current_page - 1) * pagination.per_page + 1 : 0
  const to   = Math.min(pagination.current_page * pagination.per_page, pagination.total)

  const invalidate = () => { clearPageCache(cacheKey); refresh() }

  const handleDelete = async (id: number, ticket: string) => {
    if (!window.confirm(`Delete complaint ${ticket}? This cannot be undone.`)) return
    try {
      await deleteComplaint(id)
      invalidate()
    } catch { alert('Failed to delete complaint.') }
  }

  const handleResolve = async () => {
    if (!viewRecord || !resolveNotes.trim()) return
    setResolving(true)
    try {
      await resolveComplaint(viewRecord.id, resolveNotes)
      invalidate()
      setViewRecord(null)
      setResolveNotes('')
    } catch { alert('Failed to resolve complaint.') }
    setResolving(false)
  }

  const handleClose = async (id: number) => {
    if (!window.confirm('Close this complaint?')) return
    try {
      await closeComplaint(id)
      invalidate()
      setViewRecord(null)
    } catch { alert('Failed to close complaint.') }
  }

  const statCards = [
    { label: t('totalComplaints'), value: stats.total,       icon: Bell,         variant: 'blue'    as const, status: t('registered')   },
    { label: t('openTickets'),     value: stats.open,        icon: Clock3,       variant: 'amber'   as const, status: t('awaiting')     },
    { label: t('inProgress'),      value: stats.in_progress, icon: UserCheck,    variant: 'purple'  as const, status: t('processing')   },
    { label: t('resolved'),        value: stats.resolved,    icon: CheckCircle2, variant: 'emerald' as const, status: t('done')         },
    { label: t('closed'),          value: stats.closed,      icon: AlertTriangle,variant: 'rose'    as const, status: t('closed')       },
  ]

  return (
    <div className="space-y-4">
      <SectionHeader
        title={t('complaintTriage')}
        description={t('complaintTriageDescription')}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('/add-complaint')}>
            <Plus className="h-4 w-4" /> {t('newComplaint')}
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {statCards.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value.toLocaleString()} icon={s.icon} variant={s.variant} status={s.status} />
        ))}
      </div>

      <FilterPanel
        title={t('searchComplaints')}
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPage(1) }}
        searchPlaceholder={t('searchByTicketSubjectConsumer')}
        onReset={() => { setSearch(''); setStatus('All Status'); setPriority('All Priority'); setCategory('All Category'); setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null }); setPage(1) }}
        filters={
          <>
            <FilterPanelSelect
              label={t('status')}
              value={status}
              onChange={(v) => { setStatus(v); setPage(1) }}
              options={[
                { value: 'All Status', label: t('allStatus') },
                { value: 'Open', label: t('open') },
                { value: 'Pending', label: t('pending') },
                { value: 'In Progress', label: t('inProgress') },
                { value: 'Resolved', label: t('resolved') },
                { value: 'Closed', label: t('closed') },
              ]}
            />
            <FilterPanelSelect
              label={t('priority')}
              value={priority}
              onChange={(v) => { setPriority(v); setPage(1) }}
              options={[
                { value: 'All Priority', label: t('allPriority') },
                { value: 'Critical', label: t('critical') },
                { value: 'High', label: t('high') },
                { value: 'Medium', label: t('medium') },
                { value: 'Low', label: t('low') },
              ]}
            />
            <FilterPanelSelect
              label={t('category')}
              value={category}
              onChange={(v) => { setCategory(v); setPage(1) }}
              options={[
                { value: 'All Category', label: t('allCategory') },
                { value: 'Supply', label: t('supply') },
                { value: 'Meter', label: t('meter') },
                { value: 'Billing', label: t('billing') },
                { value: 'Leakage', label: t('leakage') },
                { value: 'Connection', label: t('connection') },
                { value: 'Quality', label: t('quality') },
                { value: 'Other', label: t('other') },
              ]}
            />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('location')}</span>
              <LocationFilter value={location} onChange={(v) => { setLocation(v); setPage(1) }} />
            </div>
          </>
        }
      />

      <Panel
        title={t('complaintRegister')}
        description={t('complaintRegisterDesc')}
        footer={
          pagination.total > 0 && (
            <TableFooter from={from} to={to} total={pagination.total} page={pagination.current_page} pages={pagination.last_page} onPageChange={setPage} />
          )
        }
      >
        <DataTable<Complaint>
          loading={loading && !data}
          data={complaints}
          keyField="id"
          columns={[
            { key: 'ticket_number', header: t('ticketNo') },
            {
              key: 'subject', header: t('subject'),
              render: (row) => (
                <div>
                  <p className="font-medium text-slate-900">{row.subject}</p>
                  <p className="text-xs text-slate-500 capitalize">{row.category ?? '-'}</p>
                </div>
              ),
            },
            { key: 'consumer', header: t('consumer'), render: (row) => row.consumer?.name ?? `ID ${row.consumer_id}` },
            {
              key: 'priority', header: t('priority'),
              render: (row) => (
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${priorityColor[row.priority] ?? 'bg-slate-100 text-slate-600'}`}>
                  {row.priority}
                </span>
              ),
            },
            { key: 'assignedTo', header: t('assignedTo'), render: (row) => row.assignedTo?.name ?? <span className="text-slate-400 text-xs">{t('unassigned')}</span> },
            { key: 'status', header: t('status'), render: (row) => <StatusBadge status={row.status} /> },
            { key: 'created_at', header: t('created'), render: (row) => <span className="text-xs text-slate-500">{new Date(row.created_at).toLocaleDateString()}</span> },
            {
              key: 'action', header: t('action'),
              render: (row) => (
                <RowActions
                  label={row.ticket_number}
                  onView={() => setViewRecord(row)}
                  onEdit={() => navigate('/add-complaint', { state: { editComplaint: row } })}
                  onDelete={() => handleDelete(row.id, row.ticket_number)}
                />
              ),
            },
          ]}
        />
        {loading && data && (
          <div className="flex items-center justify-center gap-2 border-t border-slate-100 px-4 py-2 text-xs text-blue-600">
            <Loader2 className="h-3 w-3 animate-spin" /> {t('refreshing')}
          </div>
        )}
      </Panel>

      {/* View / Resolve drawer */}
      {viewRecord && (
        <>
          <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={() => setViewRecord(null)} />
          <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">{t('complaintDetails')}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{viewRecord.ticket_number}</p>
              </div>
              <button type="button" onClick={() => setViewRecord(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: t('status'),   value: <StatusBadge status={viewRecord.status} /> },
                  { label: t('priority'), value: <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${priorityColor[viewRecord.priority] ?? ''}`}>{viewRecord.priority}</span> },
                  { label: t('category'),    value: viewRecord.category ?? '-' },
                  { label: t('consumer'),    value: viewRecord.consumer?.name ?? `ID ${viewRecord.consumer_id}` },
                  { label: t('assignedTo'), value: viewRecord.assignedTo?.name ?? t('unassigned') },
                  { label: t('created'),     value: new Date(viewRecord.created_at).toLocaleString() },
                  ...(viewRecord.resolved_at ? [{ label: t('resolvedAt'), value: new Date(viewRecord.resolved_at).toLocaleString() }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">{label}</p>
                    <div className="font-medium text-slate-800">{value}</div>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">{t('subject')}</p>
                <p className="font-semibold text-slate-900">{viewRecord.subject}</p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">{t('description')}</p>
                <p className="text-slate-700 bg-slate-50 rounded-xl p-3 leading-relaxed">{viewRecord.description}</p>
              </div>

              {viewRecord.resolution_notes && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-500 mb-1">{t('resolutionNotes')}</p>
                  <p className="text-slate-700 bg-emerald-50 rounded-xl p-3 leading-relaxed">{viewRecord.resolution_notes}</p>
                </div>
              )}

              {/* Resolve section — only show if not yet resolved/closed */}
              {!['resolved', 'closed'].includes(viewRecord.status) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-amber-700">{t('resolveComplaint')}</p>
                  <textarea
                    value={resolveNotes}
                    onChange={(e) => setResolveNotes(e.target.value)}
                    placeholder={t('enterResolutionNotes')}
                    rows={3}
                    className="block w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 resize-none"
                  />
                  <button type="button" disabled={resolving || !resolveNotes.trim()} onClick={handleResolve}
                    className="w-full rounded-lg bg-amber-500 py-2 text-sm font-bold text-white transition hover:bg-amber-600 disabled:opacity-50">
                    {resolving ? t('resolving') : t('markAsResolved')}
                  </button>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="border-t border-slate-200 px-5 py-4 flex gap-2">
              <button type="button"
                onClick={() => { navigate('/add-complaint', { state: { editComplaint: viewRecord } }); setViewRecord(null) }}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
                {t('edit')}
              </button>
              {!['closed'].includes(viewRecord.status) && (
                <button type="button" onClick={() => handleClose(viewRecord.id)}
                  className="flex-1 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition">
                  {t('closeTicket')}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
