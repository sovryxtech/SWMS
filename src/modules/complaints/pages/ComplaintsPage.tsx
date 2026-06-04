import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { Complaint } from '@/types'

const dummyComplaints: Complaint[] = [
  { id: 1, ticket_number: 'CMP-9001', consumer_id: 101, consumer: { id: 101, name: 'Sita Rai', consumer_code: 'C-1001', citizenship_number: null, phone: '9800001001', email: null, address: null, ward_number: '3', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Low pressure in morning supply', description: 'Water pressure remains low for 2 hours every morning.', category: 'Supply', priority: 'High', status: 'open', assigned_to: 21, assignedTo: { id: 21, name: 'Prakash Bhatta', email: 'prakash@example.com', phone: '9800002001', role: 'technician', is_active: true, created_at: '2026-01-14' }, assigned_at: '2026-06-02', resolved_at: null, resolution_notes: null, created_at: '2026-06-01' },
  { id: 2, ticket_number: 'CMP-9002', consumer_id: 102, consumer: { id: 102, name: 'Ramesh Gurung', consumer_code: 'C-1002', citizenship_number: null, phone: '9800001002', email: null, address: null, ward_number: '4', municipality: null, district: null, province: null, connection_type: 'Commercial', connection_status: 'pending', connection_date: null, latitude: null, longitude: null, created_at: '' }, subject: 'Meter leakage issue', description: 'Leakage noticed near meter box after rain.', category: 'Meter', priority: 'Medium', status: 'assigned', assigned_to: 22, assignedTo: { id: 22, name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800002002', role: 'technician', is_active: true, created_at: '2026-01-15' }, assigned_at: '2026-06-03', resolved_at: null, resolution_notes: null, created_at: '2026-06-02' },
]

export default function ComplaintsPage() {
  const data = dummyComplaints
  const initialLoading = false

  return (
    <div className="space-y-6">
      <PageHeader title="Complaints" subtitle="Intake, assignment, and resolution workflow" />

      <div className="card overflow-hidden">
        <DataTable<Complaint>
          loading={initialLoading}
          data={data ?? []}
          keyField="id"
          columns={[
            { key: 'ticket_number', header: 'Ticket' },
            { key: 'subject', header: 'Subject' },
            {
              key: 'consumer',
              header: 'Consumer',
              render: (row) => row.consumer?.name ?? `ID ${row.consumer_id}`,
            },
            { key: 'priority', header: 'Priority' },
            {
              key: 'status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.status} />,
            },
            { key: 'created_at', header: 'Created' },
          ]}
        />
      </div>
    </div>
  )
}
