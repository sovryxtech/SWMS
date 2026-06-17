import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Plus, RefreshCw, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react'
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
import type { User } from '@/types'

type EmployeeRow = User & {
  employee_id?: string
  department: string
  designation?: string
  assigned_area?: string
  last_active?: string
  date_of_joining?: string
  salary_grade?: string
  employment_status?: string
  attendance_record?: string
  remarks?: string
  documents_count?: number
}

const staticEmployees: EmployeeRow[] = [
  { id: 11, employee_id: 'EMP-2501', name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', department: 'Billing', designation: 'Billing Officer', assigned_area: 'Central Office', is_active: true, last_active: 'Today, 10:40 AM', created_at: '2026-01-10', date_of_joining: '2026-01-10', salary_grade: 'Grade IV / Rs. 35,000', employment_status: 'Permanent', remarks: 'Excellent performer', documents_count: 2 },
  { id: 12, employee_id: 'EMP-2502', name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', department: 'Finance', designation: 'Accountant', assigned_area: 'Central Office', is_active: true, last_active: 'Today, 09:55 AM', created_at: '2026-01-11', date_of_joining: '2026-01-11', salary_grade: 'Grade VI / Rs. 45,000', employment_status: 'Permanent', remarks: 'Handles tax reports', documents_count: 3 },
  { id: 13, employee_id: 'EMP-2503', name: 'Kiran K.C.', email: 'kiran@example.com', phone: '9800003003', role: 'technician', department: 'Maintenance', designation: 'Field Technician', assigned_area: 'Ward No. 3', is_active: true, last_active: 'Today, 09:30 AM', created_at: '2026-01-12', date_of_joining: '2026-01-12', salary_grade: 'Grade III / Rs. 28,000', employment_status: 'Contract', remarks: 'Field lead for leakage repairs', documents_count: 1 },
  { id: 14, employee_id: 'EMP-2504', name: 'Prakash Bhatta', email: 'prakash@example.com', phone: '9800003004', role: 'technician', department: 'Maintenance', designation: 'Field Technician', assigned_area: 'Ward No. 7', is_active: true, last_active: 'Yesterday, 05:20 PM', created_at: '2026-01-14', date_of_joining: '2026-01-14', salary_grade: 'Grade III / Rs. 28,000', employment_status: 'Contract', remarks: 'Assigned to Ward 7 valves', documents_count: 2 },
  { id: 15, employee_id: 'EMP-2505', name: 'Mina Lama', email: 'mina@example.com', phone: '9800003005', role: 'billing_staff', department: 'Billing', designation: 'Billing Clerk', assigned_area: 'Counter Desk', is_active: true, last_active: 'Yesterday, 04:45 PM', created_at: '2026-01-15', date_of_joining: '2026-01-15', salary_grade: 'Grade II / Rs. 22,000', employment_status: 'Probation', remarks: 'Under training', documents_count: 4 },
  { id: 16, employee_id: 'EMP-2506', name: 'Sujan Shahi', email: 'sujan@example.com', phone: '9800003006', role: 'meter_reader', department: 'Field Reading', designation: 'Meter Reader', assigned_area: 'Ward No. 5', is_active: false, last_active: 'May 18, 2024', created_at: '2026-01-16', date_of_joining: '2026-01-16', salary_grade: 'Grade II / Rs. 24,000', employment_status: 'Temporary', remarks: 'On long leave', documents_count: 2 },
  { id: 17, employee_id: 'EMP-2507', name: 'Rita Karki', email: 'rita@example.com', phone: '9800003007', role: 'meter_reader', department: 'Field Reading', designation: 'Meter Reader', assigned_area: 'Ward No. 2', is_active: true, last_active: 'Today, 08:10 AM', created_at: '2026-01-17', date_of_joining: '2026-01-17', salary_grade: 'Grade II / Rs. 24,000', employment_status: 'Permanent', remarks: 'Handles Ward 2 and 4 readings', documents_count: 3 },
  { id: 18, employee_id: 'EMP-2508', name: 'Admin Officer', email: 'admin@example.com', phone: '9800003008', role: 'system_administrator', department: 'Administration', designation: 'System Administrator', assigned_area: 'All Areas', is_active: true, last_active: 'Today, 11:00 AM', created_at: '2026-01-01', date_of_joining: '2026-01-01', salary_grade: 'Grade VIII / Rs. 65,000', employment_status: 'Permanent', remarks: 'System lead supervisor', documents_count: 5 },
]

export default function EmployeesPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All Roles')
  const [status, setStatus] = useState('All Status')
  const [dept, setDept] = useState('All Departments')

  // Load custom added employees from localStorage
  const [localEmployees] = useState<EmployeeRow[]>(() => {
    try {
      const saved = localStorage.getItem('swms_local_employees')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const allEmployees = [...staticEmployees, ...localEmployees]

  const filtered = allEmployees.filter((employee) => {
    const searchString = [
      employee.name,
      employee.email,
      employee.phone,
      employee.department,
      employee.designation,
      employee.employee_id,
      employee.remarks
    ].filter(Boolean).join(' ').toLowerCase()

    const matchesSearch = searchString.includes(search.toLowerCase())
    const matchesRole = role === 'All Roles' || employee.role === role.toLowerCase().replace(/\s+/g, '_')
    
    // Status mapping for filter
    const matchesStatus = status === 'All Status' || 
      (status === 'Active' ? employee.is_active : !employee.is_active)
      
    const matchesDept = dept === 'All Departments' || employee.department === dept

    return matchesSearch && matchesRole && matchesStatus && matchesDept
  })

  const resetFilters = () => {
    setSearch('')
    setRole('All Roles')
    setStatus('All Status')
    setDept('All Departments')
  }

  // Calculate dynamic KPIs from the merged directory list
  const totalEmployeesCount = allEmployees.length
  const activeStaffCount = allEmployees.filter((emp) => emp.is_active).length
  const inactiveStaffCount = allEmployees.filter((emp) => !emp.is_active).length
  const techniciansCount = allEmployees.filter((emp) => emp.role === 'technician').length
  const adminUsersCount = allEmployees.filter((emp) => emp.role === 'system_administrator').length

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Employee Directory"
        description="Manage staff access, role assignment, and HR records."
        actions={
          <Link to="/employees/new">
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Add Employee
            </Button>
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total Employees" value={totalEmployeesCount.toString()} icon={Users} variant="blue" status="Registered" />
        <StatCard label="Active Staff" value={activeStaffCount.toString()} icon={UserCheck} variant="emerald" status="Working" />
        <StatCard label="Inactive Staff" value={inactiveStaffCount.toString()} icon={UserX} variant="rose" status="Inactive" />
        <StatCard label="Field Technicians" value={techniciansCount.toString()} icon={Briefcase} variant="purple" status="Field" />
        <StatCard label="Admin Users" value={adminUsersCount.toString()} icon={ShieldCheck} variant="amber" status="Office" />
      </div>

      <Panel
        title="Staff Register"
        description="Search employees by ID, name, designation, department, or system role."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={totalEmployeesCount} pages={Math.ceil(totalEmployeesCount / 10)} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by ID, name, department, remarks..." />
          <FilterSelect value={role} onChange={setRole} options={['All Roles', 'System Administrator', 'Billing Staff', 'Accountant', 'Technician', 'Meter Reader']} />
          <FilterSelect value={dept} onChange={setDept} options={['All Departments', 'Administration', 'Billing', 'Finance', 'Maintenance', 'Field Reading', 'Field Operations']} />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Active', 'Inactive']} />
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
              key: 'employee_id',
              header: 'Employee ID',
              render: (row) => <span className="font-semibold text-slate-800">{row.employee_id || `EMP-${row.id}`}</span>
            },
            {
              key: 'name',
              header: 'Employee Name',
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900">{row.name}</p>
                  <p className="text-xs text-slate-500">{row.email}</p>
                </div>
              ),
            },
            { key: 'designation', header: 'Designation', render: (row) => row.designation ?? '-' },
            { key: 'department', header: 'Department' },
            { key: 'phone', header: 'Contact Number' },
            { key: 'date_of_joining', header: 'Date of Joining', render: (row) => row.date_of_joining || '-' },
            { key: 'salary_grade', header: 'Pay Grade', render: (row) => row.salary_grade ?? '-' },
            {
              key: 'role',
              header: 'System Role',
              render: (row) => <span className="badge badge-blue capitalize">{row.role.replace(/_/g, ' ')}</span>,
            },
            { 
              key: 'employment_status', 
              header: 'Status', 
              render: (row) => {
                const statusStr = row.employment_status || (row.is_active ? 'Permanent' : 'Inactive')
                const active = statusStr !== 'Inactive' && statusStr !== 'Terminated'
                return <StatusBadge status={active ? 'active' : 'inactive'} />
              } 
            },
            {
              key: 'documents_count',
              header: 'Documents',
              render: (row) => (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${row.documents_count ? 'bg-sky-50 text-sky-700 border border-sky-100' : 'bg-slate-100 text-slate-500'}`}>
                  {row.documents_count ? `${row.documents_count} Files` : 'No Files'}
                </span>
              )
            },
            { key: 'remarks', header: 'Remarks', render: (row) => row.remarks || '-' },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.name}
                  onView={() => window.alert(`Employee Profile Details:\n\nID: ${row.employee_id || row.id}\nName: ${row.name}\nDesignation: ${row.designation ?? '-'}\nDepartment: ${row.department}\nPhone: ${row.phone}\nEmail: ${row.email}\nDate of Joining: ${row.date_of_joining ?? '-'}\nSalary/Pay Grade: ${row.salary_grade ?? '-'}\nStatus: ${row.employment_status ?? (row.is_active ? 'Active' : 'Inactive')}\nAttendance Rating: ${row.attendance_record ?? 'No Record'}\nRemarks: ${row.remarks ?? '-'}\nDocuments Uploaded: ${row.documents_count ?? 0} Files`)}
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
