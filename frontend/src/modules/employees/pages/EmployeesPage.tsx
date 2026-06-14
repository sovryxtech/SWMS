import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Plus, RefreshCw, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react'
import {
  FilterSelect,
  MetricCard,
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  TableFooter,
  Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import type { User } from '@/types'

type EmployeeRow = User & {
  department: string
  assigned_area: string
  last_active: string
}

const employees: EmployeeRow[] = [
  { id: 11, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', department: 'Billing', assigned_area: 'Central Office', is_active: true, last_active: 'Today, 10:40 AM', created_at: '2026-01-10' },
  { id: 12, name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', department: 'Finance', assigned_area: 'Central Office', is_active: true, last_active: 'Today, 09:55 AM', created_at: '2026-01-11' },
  { id: 13, name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800003003', role: 'technician', department: 'Maintenance', assigned_area: 'Ward No. 3', is_active: true, last_active: 'Today, 09:30 AM', created_at: '2026-01-12' },
  { id: 14, name: 'Prakash Bhatta', email: 'prakash@example.com', phone: '9800003004', role: 'technician', department: 'Maintenance', assigned_area: 'Ward No. 7', is_active: true, last_active: 'Yesterday, 05:20 PM', created_at: '2026-01-14' },
  { id: 15, name: 'Mina Lama', email: 'mina@example.com', phone: '9800003005', role: 'billing_staff', department: 'Billing', assigned_area: 'Counter Desk', is_active: true, last_active: 'Yesterday, 04:45 PM', created_at: '2026-01-15' },
  { id: 16, name: 'Sujan Shahi', email: 'sujan@example.com', phone: '9800003006', role: 'meter_reader', department: 'Field Reading', assigned_area: 'Ward No. 5', is_active: false, last_active: 'May 18, 2024', created_at: '2026-01-16' },
  { id: 17, name: 'Rita Karki', email: 'rita@example.com', phone: '9800003007', role: 'meter_reader', department: 'Field Reading', assigned_area: 'Ward No. 2', is_active: true, last_active: 'Today, 08:10 AM', created_at: '2026-01-17' },
  { id: 18, name: 'Admin Officer', email: 'admin@example.com', phone: '9800003008', role: 'system_administrator', department: 'Administration', assigned_area: 'All Areas', is_active: true, last_active: 'Today, 11:00 AM', created_at: '2026-01-01' },
]

export default function EmployeesPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All Roles')
  const [status, setStatus] = useState('All Status')
  const [area, setArea] = useState('All Area')

  const filtered = employees.filter((employee) => {
    const matchesSearch = [employee.name, employee.email, employee.phone, employee.department, employee.assigned_area].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesRole = role === 'All Roles' || employee.role === role.toLowerCase().replace(/\s+/g, '_')
    const matchesStatus = status === 'All Status' || (status === 'Active' ? employee.is_active : !employee.is_active)
    const matchesArea = area === 'All Area' || employee.assigned_area === area

    return matchesSearch && matchesRole && matchesStatus && matchesArea
  })

  const resetFilters = () => {
    setSearch('')
    setRole('All Roles')
    setStatus('All Status')
    setArea('All Area')
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Employee Directory"
        description="Manage staff access, role assignment, and field area coverage."
        actions={
          <Link to="/employees/new">
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Add Employee
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total Employees" value="42" icon={Users} tone="blue" />
        <MetricCard label="Active Staff" value="38" icon={UserCheck} tone="emerald" />
        <MetricCard label="Inactive Staff" value="4" icon={UserX} tone="rose" />
        <MetricCard label="Field Technicians" value="12" icon={Briefcase} tone="violet" />
        <MetricCard label="Admin Users" value="5" icon={ShieldCheck} tone="amber" />
      </div>

      <Panel
        title="Staff Register"
        description="Search users by name, role, department, or assigned service area."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={42} pages={6} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by employee, email, phone or department..." />
          <FilterSelect value={role} onChange={setRole} options={['All Roles', 'System Administrator', 'Billing Staff', 'Accountant', 'Technician', 'Meter Reader']} />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Active', 'Inactive']} />
          <FilterSelect value={area} onChange={setArea} options={['All Area', 'Central Office', 'Counter Desk', 'Ward No. 2', 'Ward No. 3', 'Ward No. 5', 'Ward No. 7', 'All Areas']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<EmployeeRow>
          loading={false}
          data={filtered}
          keyField="id"
          columns={[
            {
              key: 'name',
              header: 'Employee',
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900">{row.name}</p>
                  <p className="text-xs text-slate-500">{row.email}</p>
                </div>
              ),
            },
            { key: 'phone', header: 'Phone' },
            { key: 'department', header: 'Department' },
            {
              key: 'role',
              header: 'Role',
              render: (row) => <span className="badge badge-blue capitalize">{row.role.replace(/_/g, ' ')}</span>,
            },
            { key: 'assigned_area', header: 'Assigned Area' },
            { key: 'is_active', header: 'Status', render: (row) => <StatusBadge status={row.is_active ? 'active' : 'inactive'} /> },
            { key: 'last_active', header: 'Last Active' },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.name}
                  onView={() => window.alert(`View employee ${row.name}`)}
                  onEdit={() => window.alert(`Edit employee ${row.name}`)}
                  onDelete={() => window.confirm(`Delete employee ${row.name}?`) && window.alert('Delete action is not implemented.')}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
