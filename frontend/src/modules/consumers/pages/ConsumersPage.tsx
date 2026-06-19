import { useState, useReducer, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardCheck, Loader2, Plus, RefreshCw, UserCheck, UserPlus, UserX, Users } from 'lucide-react'
import {
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  TableFooter,
  Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, DataTable, LocationFilter, NewBadge, StatCard } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import { fetchConsumers, fetchConsumerStats, deleteConsumer } from '../services/consumerService'
import { usePageData, clearPageCache } from '@/hooks/usePageData'
import type { Consumer } from '@/types'

interface FilterState {
  search: string
  status: string
  type: string
  location: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }
  page: number
}

type FilterAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_STATUS'; payload: string }
  | { type: 'SET_TYPE'; payload: string }
  | { type: 'SET_LOCATION'; payload: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null } }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'RESET' }

const INITIAL_LOCATION = { province_id: null, district_id: null, palika_id: null, ward_id: null }

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'SET_SEARCH': return { ...state, search: action.payload, page: 1 }
    case 'SET_STATUS': return { ...state, status: action.payload, page: 1 }
    case 'SET_TYPE':   return { ...state, type: action.payload, page: 1 }
    case 'SET_LOCATION': return { ...state, location: action.payload, page: 1 }
    case 'SET_PAGE':   return { ...state, page: action.payload }
    case 'RESET':      return { search: '', status: '', type: '', location: INITIAL_LOCATION, page: 1 }
    default:           return state
  }
}

interface PageData {
  consumers: Consumer[]
  pagination: { total: number; last_page: number; from: number; to: number }
  stats: { total: number; active: number; inactive: number; new_this_month: number }
}

export default function ConsumersPage() {
  const navigate = useNavigate()
  const [filter, dispatch] = useReducer(filterReducer, { search: '', status: '', type: '', location: INITIAL_LOCATION, page: 1 })
  const { search, status, type, location, page } = filter
  const [deleting, setDeleting] = useState<number | null>(null)

  const cacheKey = `consumers_${search}_${status}_${type}_${location.province_id}_${location.district_id}_${location.palika_id}_${location.ward_id}_${page}`
  const fetcher = useCallback(async () => {
    const [cRes, sRes] = await Promise.all([
      fetchConsumers({ page, per_page: 10, search: search || undefined, connection_status: status || undefined, connection_type: type || undefined, province_id: location.province_id ?? undefined, district_id: location.district_id ?? undefined, palika_id: location.palika_id ?? undefined, ward_id: location.ward_id ?? undefined }),
      page === 1 ? fetchConsumerStats() : Promise.resolve(null),
    ])
    return {
      consumers: cRes.data,
      pagination: { total: cRes.total, last_page: cRes.last_page, from: cRes.from, to: cRes.to },
      stats: sRes ?? { total: 0, active: 0, inactive: 0, new_this_month: 0 },
    }
  }, [page, search, status, type, location])

  const { data, loading, refresh } = usePageData<PageData>(cacheKey, fetcher)

  const consumers = data?.consumers ?? []
  const pagination = data?.pagination ?? { total: 0, last_page: 1, from: 0, to: 0 }
  const stats = data?.stats ?? { total: 0, active: 0, inactive: 0, new_this_month: 0 }

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete consumer "${name}"? This action cannot be undone.`)) return
    setDeleting(id)
    try {
      await deleteConsumer(id)
      clearPageCache(cacheKey)
      refresh()
    } catch { /* ignore */ }
    setDeleting(null)
  }

  const statCards = [
    { label: 'Total Consumers', value: stats.total.toLocaleString('en-IN'), icon: Users, variant: 'blue' as const, status: 'Registered' },
    { label: 'Active Connections', value: stats.active.toLocaleString('en-IN'), icon: UserCheck, variant: 'emerald' as const, status: 'Connected' },
    { label: 'Inactive Connections', value: stats.inactive.toLocaleString('en-IN'), icon: UserX, variant: 'rose' as const, status: 'Disconnected' },
    { label: 'New This Month', value: stats.new_this_month.toLocaleString('en-IN'), icon: UserPlus, variant: 'cyan' as const, status: 'Added' },
    { label: 'Pending Verification', value: '—', icon: ClipboardCheck, variant: 'amber' as const, status: 'Needs Action' },
    { label: 'Defaulters', value: '—', icon: UserX, variant: 'purple' as const, status: 'Critical' },
  ]

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Overview"
        description="Connection growth, verification workload, and recent account activity."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => navigate('/add-consumer')}>
              <Plus className="h-4 w-4" /> Add Consumer
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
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

      <Panel
        title="Consumer Directory"
        description="Search, filter, and review water connection profiles."
        footer={
          pagination.total > 0 && (
            <TableFooter
              from={pagination.from}
              to={pagination.to}
              total={pagination.total}
              page={page}
              pages={pagination.last_page}
              onPageChange={(p) => dispatch({ type: 'SET_PAGE', payload: p })}
            />
          )
        }
      >
        <Toolbar>
          <SearchBox value={search} onChange={(v) => dispatch({ type: 'SET_SEARCH', payload: v })} placeholder="Search by name, ID or mobile..." />
          <select
            value={status}
            onChange={(e) => dispatch({ type: 'SET_STATUS', payload: e.target.value })}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
            <option value="disconnected">Disconnected</option>
          </select>
          <select
            value={type}
            onChange={(e) => dispatch({ type: 'SET_TYPE', payload: e.target.value })}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
          >
            <option value="">All Connection Type</option>
            <option value="domestic">Domestic</option>
            <option value="commercial">Commercial</option>
            <option value="industrial">Industrial</option>
            <option value="institutional">Institutional</option>
          </select>
          <LocationFilter
            value={location}
            onChange={(v) => dispatch({ type: 'SET_LOCATION', payload: v })}
          />
          <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'RESET' })}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<Consumer>
          loading={loading && !data}
          data={consumers}
          keyField="id"
          columns={[
            { key: 'consumer_code', header: 'Consumer ID' },
            {
              key: 'name',
              header: 'Consumer Name',
              render: (row) => (
                <div className="flex items-center gap-3">
                  {row.profile_photo ? (
                    <img src={row.profile_photo} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                  ) : (
                    <Avatar name={row.name} size="sm" />
                  )}
                  <span className="font-semibold text-slate-900">{row.name}</span>
                  <NewBadge date={row.created_at} />
                </div>
              ),
            },
            { key: 'phone', header: 'Mobile Number', render: (row) => row.phone ?? '—' },
            { key: 'ward_number', header: 'Area', render: (row) => row.ward_number ? `Ward No. ${row.ward_number}` : '—' },
            {
              key: 'connection_type',
              header: 'Connection Type',
              render: (row) => <span className="badge badge-blue capitalize">{row.connection_type}</span>,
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
                <div className="flex items-center gap-2">
                  <RowActions
                    label={row.name}
                    onView={() => navigate(`/consumers/${row.id}`)}
                    onEdit={() => navigate(`/consumers/${row.id}/edit`)}
                    onDelete={() => handleDelete(row.id, row.name)}
                  />
                  {deleting === row.id && <Loader2 className="h-4 w-4 animate-spin text-rose-500" />}
                </div>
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
