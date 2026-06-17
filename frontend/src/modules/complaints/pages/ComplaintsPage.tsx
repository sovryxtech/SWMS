import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, CheckCircle2, Clock3, Plus, RefreshCw, UserCheck } from 'lucide-react'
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
import type { Complaint } from '@/types'

const stats = [
  { label: 'Total Complaints', value: '86', icon: Bell, variant: 'blue' as const, status: 'Registered' },
  { label: 'Open Tickets', value: '24', icon: Clock3, variant: 'amber' as const, status: 'Awaiting' },
  { label: 'Assigned', value: '39', icon: UserCheck, variant: 'purple' as const, status: 'Processing' },
  { label: 'Resolved', value: '63', icon: CheckCircle2, variant: 'emerald' as const, status: 'Closed' },
  { label: 'High Priority', value: '12', icon: AlertTriangle, variant: 'rose' as const, status: 'Critical' },
]

type ComplaintRow = Complaint & {
  area: string
}

const complaints: ComplaintRow[] = [
  { id: 1, ticket_number: 'CMP-2081-9001', consumer_id: 1345, consumer: { id: 1345, name: 'Ram Kumar Shrestha', consumer_code: 'CON-2081-1345', citizenship_number: null, phone: '9841234567', email: null, address: null, ward_number: '7', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Low pressure in morning supply', description: 'Water pressure remains low for 2 hours every morning.', category: 'Supply', priority: 'High', status: 'open', assigned_to: 21, assignedTo: { id: 21, name: 'Prakash Bhatta', email: 'prakash@example.com', phone: '9800002001', role: 'technician', is_active: true, created_at: '2026-01-14' }, assigned_at: 'May 24, 2024', resolved_at: null, resolution_notes: null, created_at: 'May 24, 2024', area: 'Ward No. 7' },
  { id: 2, ticket_number: 'CMP-2081-9002', consumer_id: 1344, consumer: { id: 1344, name: 'Sita Devi Adhikari', consumer_code: 'CON-2081-1344', citizenship_number: null, phone: '9852345678', email: null, address: null, ward_number: '3', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Meter leakage issue', description: 'Leakage noticed near meter box after rain.', category: 'Meter', priority: 'Medium', status: 'assigned', assigned_to: 22, assignedTo: { id: 22, name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800002002', role: 'technician', is_active: true, created_at: '2026-01-15' }, assigned_at: 'May 24, 2024', resolved_at: null, resolution_notes: null, created_at: 'May 23, 2024', area: 'Ward No. 3' },
  { id: 3, ticket_number: 'CMP-2081-9003', consumer_id: 1343, consumer: { id: 1343, name: 'Mohan Bahadur Khadka', consumer_code: 'CON-2081-1343', citizenship_number: null, phone: '9801234567', email: null, address: null, ward_number: '1', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Unexpected high bill', description: 'Customer reports bill is above normal use.', category: 'Billing', priority: 'Low', status: 'in_progress', assigned_to: 23, assignedTo: { id: 23, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', is_active: true, created_at: '2026-01-10' }, assigned_at: 'May 23, 2024', resolved_at: null, resolution_notes: null, created_at: 'May 22, 2024', area: 'Ward No. 1' },
  { id: 4, ticket_number: 'CMP-2081-9004', consumer_id: 1342, consumer: { id: 1342, name: 'Laxmi Kumari Thapa', consumer_code: 'CON-2081-1342', citizenship_number: null, phone: '9823456789', email: null, address: null, ward_number: '5', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'pending', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Pipeline leakage on main road', description: 'Visible leakage near public tap.', category: 'Leakage', priority: 'High', status: 'assigned', assigned_to: 21, assignedTo: { id: 21, name: 'Prakash Bhatta', email: 'prakash@example.com', phone: '9800002001', role: 'technician', is_active: true, created_at: '2026-01-14' }, assigned_at: 'May 22, 2024', resolved_at: null, resolution_notes: null, created_at: 'May 22, 2024', area: 'Ward No. 5' },
  { id: 5, ticket_number: 'CMP-2081-9005', consumer_id: 1341, consumer: { id: 1341, name: 'Gopal Prasad Paudel', consumer_code: 'CON-2081-1341', citizenship_number: null, phone: '9845678901', email: null, address: null, ward_number: '8', municipality: null, district: null, province: null, connection_type: 'Commercial', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'New connection delay', description: 'Connection request has not progressed.', category: 'Connection', priority: 'Medium', status: 'open', assigned_to: null, assigned_at: null, assignedTo: undefined, resolved_at: null, resolution_notes: null, created_at: 'May 21, 2024', area: 'Ward No. 8' },
  { id: 6, ticket_number: 'CMP-2081-9006', consumer_id: 1340, consumer: { id: 1340, name: 'Sunita Maharjan', consumer_code: 'CON-2081-1340', citizenship_number: null, phone: '9867890123', email: null, address: null, ward_number: '2', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'inactive', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'No water supply since Monday', description: 'Household has not received supply for three days.', category: 'Supply', priority: 'High', status: 'in_progress', assigned_to: 22, assignedTo: { id: 22, name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800002002', role: 'technician', is_active: true, created_at: '2026-01-15' }, assigned_at: 'May 20, 2024', resolved_at: null, resolution_notes: null, created_at: 'May 20, 2024', area: 'Ward No. 2' },
  { id: 7, ticket_number: 'CMP-2081-9007', consumer_id: 1339, consumer: { id: 1339, name: 'Bikash Tamang', consumer_code: 'CON-2081-1339', citizenship_number: null, phone: '9812345678', email: null, address: null, ward_number: '6', municipality: null, district: null, province: null, connection_type: 'Commercial', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Meter reading dispute', description: 'Consumer requests reading verification.', category: 'Meter', priority: 'Medium', status: 'resolved', assigned_to: 22, assignedTo: { id: 22, name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800002002', role: 'technician', is_active: true, created_at: '2026-01-15' }, assigned_at: 'May 19, 2024', resolved_at: 'May 21, 2024', resolution_notes: 'Reading verified and corrected.', created_at: 'May 19, 2024', area: 'Ward No. 6' },
  { id: 8, ticket_number: 'CMP-2081-9008', consumer_id: 1338, consumer: { id: 1338, name: 'Rupa Oli', consumer_code: 'CON-2081-1338', citizenship_number: null, phone: '9843456789', email: null, address: null, ward_number: '4', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'pending', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Damaged meter chamber', description: 'Meter chamber lid is broken.', category: 'Meter', priority: 'Low', status: 'resolved', assigned_to: 21, assignedTo: { id: 21, name: 'Prakash Bhatta', email: 'prakash@example.com', phone: '9800002001', role: 'technician', is_active: true, created_at: '2026-01-14' }, assigned_at: 'May 18, 2024', resolved_at: 'May 19, 2024', resolution_notes: 'Chamber lid replaced.', created_at: 'May 18, 2024', area: 'Ward No. 4' },
]

const priorityClass: Record<string, string> = {
  High: 'badge badge-danger',
  Medium: 'badge badge-warning',
  Low: 'badge badge-default',
}

export default function ComplaintsPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [priority, setPriority] = useState('All Priority')
  const [category, setCategory] = useState('All Category')
  const [area, setArea] = useState('All Area')

  const filtered = complaints.filter((complaint) => {
    const matchesSearch = [complaint.ticket_number, complaint.subject, complaint.consumer?.name, complaint.assignedTo?.name].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesStatus = status === 'All Status' || complaint.status === status.toLowerCase().replace(/\s+/g, '_')
    const matchesPriority = priority === 'All Priority' || complaint.priority === priority
    const matchesCategory = category === 'All Category' || complaint.category === category
    const matchesArea = area === 'All Area' || complaint.area === area

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesArea
  })

  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setPriority('All Priority')
    setCategory('All Category')
    setArea('All Area')
  }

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
        title="Complaint Register"
        description="Review service tickets by category, priority, status, and ward."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={86} pages={11} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by ticket, subject, consumer or assignee..." />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Open', 'Assigned', 'In Progress', 'Resolved']} />
          <FilterSelect value={priority} onChange={setPriority} options={['All Priority', 'High', 'Medium', 'Low']} />
          <FilterSelect value={category} onChange={setCategory} options={['All Category', 'Supply', 'Meter', 'Billing', 'Leakage', 'Connection']} />
          <FilterSelect value={area} onChange={setArea} options={['All Area', 'Ward No. 1', 'Ward No. 2', 'Ward No. 3', 'Ward No. 4', 'Ward No. 5', 'Ward No. 6', 'Ward No. 7', 'Ward No. 8']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<ComplaintRow>
          loading={false}
          data={filtered}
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
                  onDelete={() => window.confirm(`Delete complaint ${row.ticket_number}?`) && window.alert('Delete action is not implemented.')}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
