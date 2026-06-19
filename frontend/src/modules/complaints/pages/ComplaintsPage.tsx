import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, CheckCircle2, Clock3, Loader2, Plus, UserCheck } from 'lucide-react'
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
import { usePageData, clearPageCache } from '@/hooks/usePageData'
import { fetchComplaints, fetchComplaintStats, deleteComplaint } from '../services/complaintService'
import type { Complaint } from '@/types'
import type { ComplaintStats } from '../services/complaintService'

type ComplaintRow = Complaint & {
  area: string
}

interface PageData {
  complaints: Complaint[]
  pagination: { total: number; last_page: number; per_page: number; current_page: number }
  stats: ComplaintStats
}

const priorityClass: Record<string, string> = {
  High: 'badge badge-danger',
  Medium: 'badge badge-warning',
  Low: 'badge badge-default',
}

function getAreaLabel(ward: string | null | undefined): string {
  return ward ? `Ward No. ${ward}` : '-'
}

export default function ComplaintsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [priority, setPriority] = useState('All Priority')
  const [category, setCategory] = useState('All Category')
  const [location, setLocation] = useState({ province_id: null as number | null, district_id: null as number | null, palika_id: null as number | null, ward_id: null as number | null })
  const [page, setPage] = useState(1)

  const buildParams = () => {
    const params: Record<string, unknown> = { page, per_page: 15 }
    if (search) params.search = search
    if (status !== 'All Status') params.status = status.toLowerCase().replace(/\s+/g, '_')
    if (priority !== 'All Priority') params.priority = priority
    if (category !== 'All Category') params.category = category
    if (location.province_id) params.province_id = location.province_id
    if (location.district_id) params.district_id = location.district_id
    if (location.palika_id) params.palika_id = location.palika_id
    if (location.ward_id) params.ward_id = location.ward_id
    return params
  }

  const cacheKey = `complaints:${JSON.stringify(buildParams())}`
  const { data, loading, refresh } = usePageData<PageData>(cacheKey, async () => {
    const params = buildParams()
    const [cRes, sRes] = await Promise.all([
      fetchComplaints(params as any),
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
  const stats = data?.stats ?? { total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 }

  const rows: ComplaintRow[] = complaints.map((c) => ({
    ...c,
    area: getAreaLabel(c.consumer?.ward_number),
  }))

  const from = pagination.total ? (pagination.current_page - 1) * pagination.per_page + 1 : 0
  const to = Math.min(pagination.current_page * pagination.per_page, pagination.total)

  const onSearchChange = (v: string) => { setSearch(v); setPage(1) }
  const onStatusChange = (v: string) => { setStatus(v); setPage(1) }
  const onPriorityChange = (v: string) => { setPriority(v); setPage(1) }
  const onCategoryChange = (v: string) => { setCategory(v); setPage(1) }

  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setPriority('All Priority')
    setCategory('All Category')
    setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null })
    setPage(1)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm(`Delete complaint #${id}? This action cannot be undone.`)) return
    try {
      await deleteComplaint(id)
      clearPageCache(cacheKey)
      refresh()
    } catch { /* ignore */ }
  }

  const statCards = [
    { label: 'Total Complaints', value: stats.total.toLocaleString('en-IN'), icon: Bell, variant: 'blue' as const, status: 'Registered' },
    { label: 'Open Tickets', value: stats.open.toLocaleString('en-IN'), icon: Clock3, variant: 'amber' as const, status: 'Awaiting' },
    { label: 'In Progress', value: stats.in_progress.toLocaleString('en-IN'), icon: UserCheck, variant: 'purple' as const, status: 'Processing' },
    { label: 'Resolved', value: stats.resolved.toLocaleString('en-IN'), icon: CheckCircle2, variant: 'emerald' as const, status: 'Closed' },
    { label: 'Closed', value: stats.closed.toLocaleString('en-IN'), icon: AlertTriangle, variant: 'rose' as const, status: 'Critical' },
  ]

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Complaint Triage"
        description="Prioritize service requests, assign field teams, and track resolution status."
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('/add-complaint')}>
            <Plus className="h-4 w-4" /> New Complaint
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            variant={stat.variant}
            status={stat.status}
          />
        ))}
      </div>

      <FilterPanel
        title="Search Complaints"
        searchValue={search}
        onSearchChange={onSearchChange}
        searchPlaceholder="Search by ticket, subject, consumer or assignee..."
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect value={status}   onChange={onStatusChange}   options={['All Status', 'Open', 'Assigned', 'In Progress', 'Resolved']}                         label="Status"   />
            <FilterPanelSelect value={priority} onChange={onPriorityChange} options={['All Priority', 'High', 'Medium', 'Low']}                                              label="Priority" />
            <FilterPanelSelect value={category} onChange={onCategoryChange} options={['All Category', 'Supply', 'Meter', 'Billing', 'Leakage', 'Connection']}               label="Category" />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Location</span>
              <LocationFilter value={location} onChange={(v) => { setLocation(v); setPage(1) }} />
            </div>
          </>
        }
      />

      <Panel
        title="Complaint Register"
        description="Review service tickets by category, priority, status, and ward."
        footer={
          pagination.total > 0 && (
            <TableFooter
              from={from}
              to={to}
              total={pagination.total}
              page={pagination.current_page}
              pages={pagination.last_page}
              onPageChange={setPage}
            />
          )
        }
      >

        <DataTable<ComplaintRow>
          loading={loading && !data}
          data={rows}
          keyField="id"
          columns={[
            { key: 'ticket_number', header: 'Ticket No.' },
            {
              key: 'subject',
              header: 'Subject',
              render: (row) => (
                <div>
                  <p className="font-medium text-slate-900">{row.subject}</p>
                  <p className="text-xs text-slate-500">{row.category}</p>
                </div>
              ),
            },
            { key: 'consumer', header: 'Consumer', render: (row) => row.consumer?.name ?? `ID ${row.consumer_id}` },
            { key: 'area', header: 'Area' },
            { key: 'priority', header: 'Priority', render: (row) => <span className={priorityClass[row.priority] ?? 'badge badge-default'}>{row.priority}</span> },
            { key: 'assignedTo', header: 'Assigned To', render: (row) => row.assignedTo?.name ?? 'Unassigned' },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'created_at', header: 'Created' },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.ticket_number}
                  onView={() => window.alert(`View complaint ${row.ticket_number}`)}
                  onEdit={() => window.alert(`Edit complaint ${row.ticket_number}`)}
                  onDelete={() => handleDelete(row.id)}
                />
              ),
            },
          ]}
        />

        {loading && data && (
          <div className="flex items-center justify-center gap-2 border-t border-slate-100 px-4 py-2 text-xs text-blue-600">
            <Loader2 className="h-3 w-3 animate-spin" />
            Refreshing…
          </div>
        )}
      </Panel>
    </div>
  )
}
