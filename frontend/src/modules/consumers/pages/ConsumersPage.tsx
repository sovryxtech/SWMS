import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardCheck, Plus, RefreshCw, UserCheck, UserPlus, UserX, Users } from 'lucide-react'
import {
  FilterSelect,
  MetricCard,
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  TableFooter,
  Toolbar,
} from '@/components/admin/AdminPrimitives'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { Consumer } from '@/types'

type ConsumerRow = Consumer & {
  last_payment: string
}

const dummyConsumers: ConsumerRow[] = [
  { id: 1, consumer_code: 'CON-2081-1345', name: 'Ram Kumar Shrestha', citizenship_number: '12-01-001', phone: '9841234567', email: 'ram@example.com', address: 'Ward 7, Kathmandu', ward_number: '7', municipality: 'Kathmandu Metro', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'active', connection_date: '2026-01-10', latitude: 27.7172, longitude: 85.324, bills_count: 6, total_billed: 8200, total_paid: 7800, created_at: '2026-01-10', last_payment: 'May 20, 2024' },
  { id: 2, consumer_code: 'CON-2081-1344', name: 'Sita Devi Adhikari', citizenship_number: '12-01-002', phone: '9852345678', email: 'sita@example.com', address: 'Ward 3, Lalitpur', ward_number: '3', municipality: 'Lalitpur Metro', district: 'Lalitpur', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'active', connection_date: '2026-02-18', latitude: 27.672, longitude: 85.32, bills_count: 4, total_billed: 11250, total_paid: 6500, created_at: '2026-02-18', last_payment: 'May 18, 2024' },
  { id: 3, consumer_code: 'CON-2081-1343', name: 'Mohan Bahadur Khadka', citizenship_number: '12-01-003', phone: '9801234567', email: 'mohan@example.com', address: 'Ward 1, Bhaktapur', ward_number: '1', municipality: 'Bhaktapur Metro', district: 'Bhaktapur', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'active', connection_date: '2025-11-20', latitude: 27.671, longitude: 85.429, bills_count: 8, total_billed: 15600, total_paid: 11000, created_at: '2025-11-20', last_payment: 'May 21, 2024' },
  { id: 4, consumer_code: 'CON-2081-1342', name: 'Laxmi Kumari Thapa', citizenship_number: '12-01-004', phone: '9823456789', email: 'laxmi@example.com', address: 'Ward 5, Kathmandu', ward_number: '5', municipality: 'Kathmandu Metro', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'pending', connection_date: '2026-03-04', latitude: 27.7, longitude: 85.31, bills_count: 2, total_billed: 3100, total_paid: 1200, created_at: '2026-03-04', last_payment: 'Apr 25, 2024' },
  { id: 5, consumer_code: 'CON-2081-1341', name: 'Gopal Prasad Paudel', citizenship_number: '12-01-005', phone: '9845678901', email: 'gopal@example.com', address: 'Ward 8, Kathmandu', ward_number: '8', municipality: 'Kathmandu Metro', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Commercial', connection_status: 'active', connection_date: '2025-08-14', latitude: 27.72, longitude: 85.33, bills_count: 10, total_billed: 24600, total_paid: 22400, created_at: '2025-08-14', last_payment: 'May 22, 2024' },
  { id: 6, consumer_code: 'CON-2081-1340', name: 'Sunita Maharjan', citizenship_number: '12-01-006', phone: '9867890123', email: 'sunita@example.com', address: 'Ward 2, Lalitpur', ward_number: '2', municipality: 'Lalitpur Metro', district: 'Lalitpur', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'inactive', connection_date: '2024-12-01', latitude: 27.68, longitude: 85.32, bills_count: 12, total_billed: 18200, total_paid: 16100, created_at: '2024-12-01', last_payment: 'May 10, 2024' },
  { id: 7, consumer_code: 'CON-2081-1339', name: 'Bikash Tamang', citizenship_number: '12-01-007', phone: '9812345678', email: 'bikash@example.com', address: 'Ward 6, Kathmandu', ward_number: '6', municipality: 'Kathmandu Metro', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Commercial', connection_status: 'active', connection_date: '2025-05-18', latitude: 27.71, longitude: 85.35, bills_count: 9, total_billed: 19600, total_paid: 18300, created_at: '2025-05-18', last_payment: 'May 19, 2024' },
  { id: 8, consumer_code: 'CON-2081-1338', name: 'Rupa Oli', citizenship_number: '12-01-008', phone: '9843456789', email: 'rupa@example.com', address: 'Ward 4, Kathmandu', ward_number: '4', municipality: 'Kathmandu Metro', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'pending', connection_date: '2026-04-02', latitude: 27.73, longitude: 85.34, bills_count: 1, total_billed: 900, total_paid: 0, created_at: '2026-04-02', last_payment: 'Apr 30, 2024' },
]

export default function ConsumersPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [type, setType] = useState('All Connection Type')
  const [area, setArea] = useState('All Area')

  const filtered = dummyConsumers.filter((consumer) => {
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
          <Button variant="primary" size="sm" onClick={() => navigate('/add-consumer')}>
            <Plus className="h-4 w-4" /> Add Consumer
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <MetricCard label="Total Consumers" value="12,458" helper="All registered accounts" icon={Users} tone="blue" />
        <MetricCard label="Active Connections" value="11,932" helper="95.8% of accounts" icon={UserCheck} tone="emerald" />
        <MetricCard label="Inactive Connections" value="526" helper="Requires follow-up" icon={UserX} tone="rose" />
        <MetricCard label="New This Month" value="248" helper="+18 from last month" icon={UserPlus} tone="violet" />
        <MetricCard label="Pending Verification" value="42" helper="Documents pending" icon={ClipboardCheck} tone="amber" />
        <MetricCard label="Defaulters" value="156" helper="Past due accounts" icon={UserX} tone="rose" />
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
              render: (row) => <RowActions label={`View ${row.name}`} />,
            },
          ]}
        />
      </Panel>
    </div>
  )
}
