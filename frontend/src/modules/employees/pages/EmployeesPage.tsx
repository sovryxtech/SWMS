import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Plus, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, DataTable, LocationFilter, NewBadge, StatCard } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import { usePageData } from '@/hooks/usePageData'
import { fetchEmployees, fetchEmployeeStats } from '../services/employeeService'
import type { Employee, EmployeeStats, PaginatedResponse } from '../services/employeeService'

interface EmployeesPageData {
  employees: PaginatedResponse<Employee>
  stats: EmployeeStats
}

export default function EmployeesPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All Roles')
  const [status, setStatus] = useState('All Status')
  const [dept, setDept] = useState('All Departments')
  const [page, setPage] = useState(1)
  const [location, setLocation] = useState({ province_id: null as number | null, district_id: null as number | null, palika_id: null as number | null, ward_id: null as number | null })

  const handleSearchChange = (value: string) => { setSearch(value); setPage(1) }
  const handleRoleChange = (value: string) => { setRole(value); setPage(1) }
  const handleDeptChange = (value: string) => { setDept(value); setPage(1) }
  const handleStatusChange = (value: string) => { setStatus(value); setPage(1) }

  const cacheKey = `employees:${page}:${search}:${role}:${status}:${dept}:${location.province_id ?? ''}:${location.district_id ?? ''}:${location.palika_id ?? ''}:${location.ward_id ?? ''}`

  const { data, loading } = usePageData<EmployeesPageData>(cacheKey, async () => {
    const [employees, stats] = await Promise.all([
      fetchEmployees({
        page,
        per_page: 10,
        search: search || undefined,
        department: dept !== 'All Departments' ? dept : undefined,
        role: role !== 'All Roles' ? role.toLowerCase().replace(/\s+/g, '_') : undefined,
        status: status !== 'All Status' ? status.toLowerCase() : undefined,
        province_id: location.province_id ?? undefined,
        district_id: location.district_id ?? undefined,
        palika_id: location.palika_id ?? undefined,
        ward_id: location.ward_id ?? undefined,
      }),
      fetchEmployeeStats(),
    ])
    return { employees, stats }
  })

  const resetFilters = () => {
    setSearch('')
    setRole('All Roles')
    setStatus('All Status')
    setDept('All Departments')
    setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null })
    setPage(1)
  }

  const empData = data?.employees
  const stats = data?.stats
  const employees = empData?.data ?? []
  const total = empData?.total ?? 0
  const from = empData?.from ?? 0
  const to = empData?.to ?? 0
  const lastPage = empData?.last_page ?? 1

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
        <StatCard label="Total Employees" value={(stats?.total ?? total).toString()} icon={Users} variant="blue" status="Registered" />
        <StatCard label="Active Staff" value={(stats?.active ?? 0).toString()} icon={UserCheck} variant="emerald" status="Working" />
        <StatCard label="Inactive Staff" value={(stats?.inactive ?? 0).toString()} icon={UserX} variant="rose" status="Inactive" />
        <StatCard label="Field Technicians" value={(stats?.technicians ?? 0).toString()} icon={Briefcase} variant="purple" status="Field" />
        <StatCard label="Admin Users" value={(stats?.admins ?? 0).toString()} icon={ShieldCheck} variant="amber" status="Office" />
      </div>

      <FilterPanel
        title="Search Employees"
        searchValue={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by ID, name, department, remarks..."
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect value={role}   onChange={handleRoleChange}   options={['All Roles', 'System Administrator', 'Billing Staff', 'Accountant', 'Technician', 'Meter Reader']}                    label="Role"       />
            <FilterPanelSelect value={dept}   onChange={handleDeptChange}   options={['All Departments', 'Administration', 'Billing', 'Finance', 'Maintenance', 'Field Reading', 'Field Operations']}  label="Department" />
            <FilterPanelSelect value={status} onChange={handleStatusChange} options={['All Status', 'Active', 'Inactive']}                                                                                label="Status"     />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Location</span>
              <LocationFilter value={location} onChange={(val) => { setLocation(val); setPage(1) }} />
            </div>
          </>
        }
      />

      <Panel
        title="Staff Register"
        description="Search employees by ID, name, designation, department, or system role."
        footer={
          total > 0 && (
            <TableFooter
              from={from}
              to={to}
              total={total}
              page={page}
              pages={lastPage}
              onPageChange={setPage}
            />
          )
        }
      >

        <DataTable<Employee>
          loading={loading && !data}
          data={employees}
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
                <div className="flex items-center gap-3">
                  <Avatar name={row.name} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-xs text-slate-500">{row.email}</p>
                  </div>
                  <NewBadge date={row.created_at} />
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
