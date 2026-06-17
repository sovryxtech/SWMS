import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardCheck, Plus, RefreshCw, UserCheck, UserPlus, UserX, Users } from 'lucide-react'
import {
  FilterSelect,
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  TableFooter,
  Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, StatCard, Copyright } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import { consumers } from '@/modules/consumers/data'
import type { Consumer } from '@/types'

type ConsumerRow = Consumer & {
  last_payment: string
}

const stats = [
  {
    label: 'Total Consumers',
    value: '12,458',
    icon: Users,
    variant: 'blue' as const,
    status: 'Active',
  },
  {
    label: 'Active Connections',
    value: '11,932',
    icon: UserCheck,
    variant: 'emerald' as const,
    status: 'Connected',
  },
  {
    label: 'Inactive Connections',
    value: '526',
    icon: UserX,
    variant: 'rose' as const,
    status: 'Disconnected',
  },
  {
    label: 'New This Month',
    value: '248',
    icon: UserPlus,
    variant: 'cyan' as const,
    status: 'Added',
  },
  {
    label: 'Pending Verification',
    value: '42',
    icon: ClipboardCheck,
    variant: 'amber' as const,
    status: 'Needs Action',
  },
  {
    label: 'Defaulters',
    value: '156',
    icon: UserX,
    variant: 'purple' as const,
    status: 'Critical',
  },
]

export default function ConsumersPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [type, setType] = useState('All Connection Type')
  const [area, setArea] = useState('All Area')

  const filtered = consumers.filter((consumer) => {
    const matchesSearch = [
      consumer.name,
      consumer.consumer_code,
      consumer.phone,
      consumer.ward_number,
      consumer.connection_type,
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
    const matchesStatus = status === 'All Status' || consumer.connection_status.toLowerCase() === status.toLowerCase()
    const matchesType = type === 'All Connection Type' || consumer.connection_type === type
    const matchesArea = area === 'All Area' || `Ward ${consumer.ward_number}` === area

    return matchesSearch && matchesStatus && matchesType && matchesArea
  })

  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setType('All Connection Type')
    setArea('All Area')
  }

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

      <Panel
        title="Consumer Directory"
        description="Search, filter, and review water connection profiles."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={12458} pages={1246} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by name, ID or mobile..." />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Active', 'Pending', 'Inactive']} />
          <FilterSelect value={type} onChange={setType} options={['All Connection Type', 'Domestic', 'Commercial']} />
          <FilterSelect value={area} onChange={setArea} options={['All Area', 'Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6', 'Ward 7', 'Ward 8']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<ConsumerRow>
          loading={false}
          data={filtered}
          keyField="id"
          columns={[
            { key: 'consumer_code', header: 'Consumer ID' },
            { key: 'name', header: 'Consumer Name' },
            { key: 'phone', header: 'Mobile Number' },
            { key: 'ward_number', header: 'Area', render: (row) => `Ward No. ${row.ward_number}` },
            {
              key: 'connection_type',
              header: 'Connection Type',
              render: (row) => <span className="badge badge-blue">{row.connection_type}</span>,
            },
            {
              key: 'connection_status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.connection_status} />,
            },
            { key: 'last_payment', header: 'Last Payment' },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.name}
                  onView={() => navigate(`/consumers/${row.id}`)}
                  onEdit={() => navigate(`/consumers/${row.id}/edit`)}
                  onDelete={() => {
                    if (window.confirm(`Delete ${row.name}?`)) {
                      window.alert('Delete action is not implemented in this demo.')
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
