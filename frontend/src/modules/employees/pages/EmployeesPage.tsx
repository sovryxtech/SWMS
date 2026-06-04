import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { User } from '@/types'

const dummyEmployees: User[] = [
  { id: 11, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', is_active: true, created_at: '2026-01-10' },
  { id: 12, name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', is_active: true, created_at: '2026-01-11' },
  { id: 13, name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800003003', role: 'technician', is_active: false, created_at: '2026-01-12' },
]

export default function EmployeesPage() {
  const data = dummyEmployees
  const initialLoading = false

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        subtitle="Field staff and office personnel"
        action={
          <Link to="/employees/new">
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Add Employee
            </Button>
          </Link>
        }
      />

      <div className="card overflow-hidden">
        <DataTable<User>
          loading={initialLoading}
          data={data ?? []}
          keyField="id"
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'email', header: 'Email' },
            { key: 'phone', header: 'Phone' },
            {
              key: 'role',
              header: 'Role',
              render: (row) => (
                <span className="badge badge-blue capitalize">{row.role?.replace(/_/g, ' ')}</span>
              ),
            },
            {
              key: 'is_active',
              header: 'Status',
              render: (row) => (
                <StatusBadge status={row.is_active ? 'active' : 'inactive'} />
              ),
            },
          ]}
        />
      </div>
    </div>
  )
}
