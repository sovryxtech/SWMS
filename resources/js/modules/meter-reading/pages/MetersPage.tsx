import { useCallback, useEffect, useReducer, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import { CalendarClock, Gauge, Plus, Repeat2, Wrench, XCircle, CheckCircle2 } from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, LocationFilter, NewBadge, StatCard } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import { usePageData } from '@/hooks/usePageData'
import { fetchMeters, fetchMeterStats, deleteMeter } from '../services/meterService'
import type { Meter } from '@/types'
import type { MeterListParams, MeterStats } from '../services/meterService'

interface MeterRow {
  id: string
  serial: string
  consumer: string
  type: string
  location: string
  installation_date: string
  installation_year: string
  status: 'active' | 'inactive' | 'under_maintenance'
  last_reading: string
  created_at: string
}

const meterToRow = (m: Meter): MeterRow => ({
  id: `MTR-${String(m.id).padStart(5, '0')}`,
  serial: m.meter_number,
  consumer: m.consumer?.name ?? `Consumer #${m.consumer_id}`,
  type: m.meter_type,
  location: m.location_description ?? '-',
  installation_date: m.installation_date?.slice(0, 10) ?? '-',
  installation_year: m.installation_date?.slice(0, 4) ?? '-',
  status: m.status as 'active' | 'inactive' | 'under_maintenance',
  last_reading: m.current_reading != null ? `${Number(m.current_reading).toLocaleString()} KL` : '-',
  created_at: m.created_at,
})

interface PageData {
  rows: MeterRow[]
  total: number
  from: number
  to: number
  pages: number
}

interface FilterState {
  search: string
  status: string
  type: string
  location: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }
  year: string
  page: number
}

type FilterAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_STATUS'; payload: string }
  | { type: 'SET_TYPE'; payload: string }
  | { type: 'SET_LOCATION'; payload: FilterState['location'] }
  | { type: 'SET_YEAR'; payload: string }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'RESET' }

const initialFilter: FilterState = {
  search: '',
  status: 'All Status',
  type: 'All Type',
  location: { province_id: null, district_id: null, palika_id: null, ward_id: null },
  year: 'All Installation Year',
  page: 1,
}

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'SET_SEARCH': return { ...state, search: action.payload, page: 1 }
    case 'SET_STATUS': return { ...state, status: action.payload, page: 1 }
    case 'SET_TYPE':   return { ...state, type: action.payload, page: 1 }
    case 'SET_LOCATION': return { ...state, location: action.payload, page: 1 }
    case 'SET_YEAR':   return { ...state, year: action.payload, page: 1 }
    case 'SET_PAGE':   return { ...state, page: action.payload }
    case 'RESET':      return { ...initialFilter }
    default:           return state
  }
}

export default function MetersPage() {
  const navigate = useNavigate()
  const t = useT()
  const [filter, dispatch] = useReducer(filterReducer, initialFilter)
  const [meterStats, setMeterStats] = useState<MeterStats | null>(null)

  useEffect(() => {
    fetchMeterStats()
      .then(setMeterStats)
      .catch(() => setMeterStats(null))
  }, [])

  const stats = [
    { label: t('totalMeters'),      value: meterStats ? meterStats.total.toLocaleString()             : '—', icon: Gauge,        variant: 'blue'    as const, status: t('registered') },
    { label: t('activeMeters'),     value: meterStats ? meterStats.active.toLocaleString()            : '—', icon: CheckCircle2, variant: 'emerald' as const, status: t('operating')  },
    { label: t('inactiveMeters'),   value: meterStats ? meterStats.inactive.toLocaleString()          : '—', icon: XCircle,      variant: 'rose'    as const, status: t('offline')    },
    { label: t('underMaintenance'), value: meterStats ? meterStats.under_maintenance.toLocaleString() : '—', icon: Wrench,       variant: 'purple'  as const, status: t('servicing')  },
    { label: t('calibrationsDue'),  value: '—',                                                               icon: CalendarClock, variant: 'amber'  as const, status: t('pending')    },
    { label: t('replacementsDue'),  value: '—',                                                               icon: Repeat2,      variant: 'cyan'    as const, status: t('required')   },
  ]
  const { search, status, type, location, year, page } = filter
  const { province_id, district_id, palika_id, ward_id } = location

  const cacheKey = `meters:${search}:${status}:${type}:${province_id}:${district_id}:${palika_id}:${ward_id}:${year}:${page}`

  const fetcher = useCallback(async () => {
    const params: MeterListParams = { page, per_page: 15 }
    if (search) params.search = search
    if (status !== 'All Status') params.status = status.toLowerCase().replace(/\s+/g, '_')
    if (type !== 'All Type') params.meter_type = type
    if (province_id) params.province_id = province_id
    if (district_id) params.district_id = district_id
    if (palika_id) params.palika_id = palika_id
    if (ward_id) params.ward_id = ward_id
    if (year !== 'All Installation Year') params.year = year

    const res = await fetchMeters(params)
    const rows = (res.data || []).map(meterToRow)
    return { rows, total: res.total, from: res.from, to: res.to, pages: res.last_page }
  }, [page, search, status, type, province_id, district_id, palika_id, ward_id, year])

  const { data, loading } = usePageData<PageData>(cacheKey, fetcher)

  const rows = data?.rows ?? []
  const total = data?.total ?? 0
  const from = data?.from ?? 0
  const to = data?.to ?? 0
  const pages = data?.pages ?? 0

  const resetFilters = () => dispatch({ type: 'RESET' })

  return (
    <div className="space-y-4">
      <SectionHeader
        title={t('meterFleet')}
        description={t('meterFleetDesc')}
        actions={
          <>
            <Button variant="primary" size="sm" onClick={() => navigate('/meter-reading/add')}>
              <Plus className="h-4 w-4" /> {t('addMeter')}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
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
        title={t('searchMetersTitle')}
        searchValue={search}
        onSearchChange={(v) => dispatch({ type: 'SET_SEARCH', payload: v })}
        searchPlaceholder={t('searchMetersPlaceholder')}
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect
              label={t('status')}
              value={status}
              onChange={(v) => dispatch({ type: 'SET_STATUS', payload: v })}
              options={[
                { value: 'All Status', label: t('allStatus') },
                { value: 'active', label: t('active') },
                { value: 'inactive', label: t('inactive') },
                { value: 'under_maintenance', label: t('underMaintenance') },
              ]}
            />
            <FilterPanelSelect
              label={t('type')}
              value={type}
              onChange={(v) => dispatch({ type: 'SET_TYPE', payload: v })}
              options={[
                { value: 'All Type', label: t('allType') },
                { value: 'analog', label: t('analog') },
                { value: 'digital', label: t('digital') },
              ]}
            />
            <FilterPanelSelect
              label={t('installYear')}
              value={year}
              onChange={(v) => dispatch({ type: 'SET_YEAR', payload: v })}
              options={[
                { value: 'All Installation Year', label: t('allInstallationYear') },
                { value: '2020', label: '2020' },
                { value: '2021', label: '2021' },
                { value: '2022', label: '2022' },
                { value: '2023', label: '2023' },
                { value: '2024', label: '2024' },
                { value: '2025', label: '2025' },
                { value: '2026', label: '2026' },
              ]}
            />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('location')}</span>
              <LocationFilter value={location} onChange={(v) => dispatch({ type: 'SET_LOCATION', payload: v })} />
            </div>
          </>
        }
      />

      <Panel
        title={t('meterRegistry')}
        description={t('meterRegistryDesc')}
        footer={
          total > 0 && (
            <TableFooter
              from={rows.length ? from : 0}
              to={to}
              total={total}
              page={page}
              pages={pages}
              onPageChange={(p) => dispatch({ type: 'SET_PAGE', payload: p })}
            />
          )
        }
      >

        <DataTable<MeterRow>
          loading={loading && !data}
          data={rows}
          keyField="id"
          columns={[
            { key: 'id', header: t('meterId') },
            {
              key: 'serial',
              header: t('serialNumber'),
              render: (row) => (
                <span>
                  {row.serial}
                  <NewBadge date={row.created_at} />
                </span>
              ),
            },
            { key: 'consumer', header: t('consumerName') },
            { key: 'type', header: t('type') },
            { key: 'location', header: t('location') },
            { key: 'installation_date', header: t('installationDate') },
            { key: 'status', header: t('status'), render: (row) => <StatusBadge status={row.status} /> },
            {
              key: 'last_reading',
              header: t('lastReading'),
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900">{row.last_reading}</p>
                  {row.last_reading !== '-' && <p className="text-xs text-slate-500">May 24, 2024</p>}
                </div>
              ),
            },
            {
              key: 'action',
              header: t('action'),
              render: (row) => (
                <RowActions
                  label={`${t('meter')} ${row.id}`}
                  onView={() => navigate(`/meter-reading/${row.id.replace('MTR-', '')}`)}
                  onEdit={() => navigate(`/meter-reading/${row.id.replace('MTR-', '')}/edit`)}
                  onDelete={async () => {
                    if (!window.confirm(t('deleteMeterConfirm', { serial: row.serial }))) return
                    try {
                      await deleteMeter(Number(row.id.replace('MTR-', '')))
                      window.location.reload()
                    } catch {
                      window.alert(t('failedToDeleteMeter'))
                    }
                  }}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
