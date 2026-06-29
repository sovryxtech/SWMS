import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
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
import { deleteEmployee, fetchEmployees, fetchEmployeeStats } from '../services/employeeService'
import type { Employee, EmployeeStats, PaginatedResponse } from '../services/employeeService'

interface EmployeesPageData {
  employees: PaginatedResponse<Employee>
  stats: EmployeeStats
}

export default function EmployeesPage() {
  const navigate = useNavigate()
  const t = useT()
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
        title={t('employeeDirectory')}
        description={t('manageStaffAccess')}
        actions={
          <Link to="/employees/new">
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" /> {t('addEmployee')}
            </Button>
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label={t('totalEmployees')} value={(stats?.total ?? total).toString()} icon={Users} variant="blue" status={t('registered')} />
        <StatCard label={t('activeStaff')} value={(stats?.active ?? 0).toString()} icon={UserCheck} variant="emerald" status={t('working')} />
        <StatCard label={t('inactiveStaff')} value={(stats?.inactive ?? 0).toString()} icon={UserX} variant="rose" status={t('inactive')} />
        <StatCard label={t('fieldTechnicians')} value={(stats?.technicians ?? 0).toString()} icon={Briefcase} variant="purple" status={t('field')} />
        <StatCard label={t('adminUsers')} value={(stats?.admins ?? 0).toString()} icon={ShieldCheck} variant="amber" status={t('office')} />
      </div>

      <FilterPanel
        title={t('searchEmployees')}
        searchValue={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder={t('searchEmployeesPlaceholder')}
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect
              label={t('role')}
              value={role}
              onChange={handleRoleChange}
              options={[
                { value: 'All Roles', label: t('allRoles') },
                { value: 'System Administrator', label: t('roleAdmin') },
                { value: 'Billing Staff', label: t('roleBillingStaff') },
                { value: 'Accountant', label: t('roleAccountant') },
                { value: 'Technician', label: t('roleTechnician') },
                { value: 'Meter Reader', label: t('roleMeterReader') },
              ]}
            />
            <FilterPanelSelect
              label={t('department')}
              value={dept}
              onChange={handleDeptChange}
              options={[
                { value: 'All Departments', label: t('allDepartments') },
                { value: 'Administration', label: t('administration') },
                { value: 'Billing', label: t('billing') },
                { value: 'Finance', label: t('finance') },
                { value: 'Maintenance', label: t('maintenance') },
                { value: 'Field Reading', label: t('fieldReading') },
                { value: 'Field Operations', label: t('fieldOperations') },
              ]}
            />
            <FilterPanelSelect
              label={t('status')}
              value={status}
              onChange={handleStatusChange}
              options={[
                { value: 'All Status', label: t('allStatus') },
                { value: 'Active', label: t('active') },
                { value: 'Inactive', label: t('inactive') },
              ]}
            />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('location')}</span>
              <LocationFilter value={location} onChange={(val) => { setLocation(val); setPage(1) }} />
            </div>
          </>
        }
      />

      <Panel
        title={t('staffRegister')}
        description={t('searchEmployeesDescription')}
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
              header: t('employeeId'),
              render: (row) => <span className="font-semibold text-slate-800">{row.employee_id || `EMP-${row.id}`}</span>
            },
            {
              key: 'name',
              header: t('employeeName'),
              render: (row) => (
                <div className="flex items-center gap-3">
                  {row.profile_photo ? (
                    <img src={row.profile_photo} alt="" className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200" />
                  ) : (
                    <Avatar name={row.name} size="sm" />
                  )}
                  <div>
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-xs text-slate-500">{row.email}</p>
                  </div>
                  <NewBadge date={row.created_at} />
                </div>
              ),
            },
            { key: 'designation', header: t('designation'), render: (row) => row.designation ?? '-' },
            { key: 'department', header: t('department') },
            {
              key: 'role',
              header: t('role'),
              render: (row) => <span className="badge badge-blue capitalize">{row.role.replace(/_/g, ' ')}</span>,
            },
            { 
              key: 'employment_status', 
              header: t('status'), 
              render: (row) => {
                const statusStr = row.employment_status || (row.is_active ? 'Permanent' : 'Inactive')
                const active = statusStr !== 'Inactive' && statusStr !== 'Terminated'
                return <StatusBadge status={active ? 'active' : 'inactive'} />
              } 
            },
            {
              key: 'documents_count',
              header: t('docs'),
              render: (row) => (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${row.documents_count ? 'bg-sky-50 text-sky-700 border border-sky-100' : 'bg-slate-100 text-slate-500'}`}>
                  {row.documents_count ? `${row.documents_count} ${t('files')}` : t('noFiles')}
                </span>
              )
            },
            {
              key: 'action',
              header: t('action'),
              render: (row) => (
                <RowActions
                  label={row.name}
                  onView={() => navigate(`/employees/${row.id}`)}
                  onEdit={() => navigate(`/employees/${row.id}/edit`)}
                  onDelete={() => {
                    if (window.confirm(t('deactivateEmployeeConfirm').replace('{name}', row.name))) {
                      deleteEmployee(row.id).then(() => window.location.reload())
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
