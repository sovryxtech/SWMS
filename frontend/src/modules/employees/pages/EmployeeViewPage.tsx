import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Briefcase, Calendar, Edit3, Mail, MapPin, Phone, Shield, User } from 'lucide-react'
import { Avatar, Skeleton, StatusBadge } from '@/components/shared'
import { fetchEmployee } from '../services/employeeService'
import { getProvinceName, getDistrictName, getPalikaName } from '@/helpers/locationData'
import type { Employee } from '../services/employeeService'

type Tab = 'personal' | 'employment' | 'credentials' | 'additional'

const tabs: { key: Tab; label: string }[] = [
  { key: 'personal',    label: 'Personal Info' },
  { key: 'employment',  label: 'Employment' },
  { key: 'credentials', label: 'Credentials' },
  { key: 'additional',  label: 'Additional Info' },
]

function DetailRow({ label, value }: { label: string; value: unknown }) {
  const display = typeof value === 'string' || typeof value === 'number' ? String(value) : '—'
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2.5 last:border-b-0">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      <span className="text-right text-sm font-medium text-slate-900">{display}</span>
    </div>
  )
}

function StatBox({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 text-lg font-bold ${accent ?? 'text-slate-900'}`}>{value}</p>
    </div>
  )
}

function SectionHeader({ icon, title, color }: { icon: React.ReactNode; title: string; color: string }) {
  return (
    <h3 className={`text-sm font-bold text-slate-800 flex items-center gap-2 mb-3 ${color}`}>
      {icon} {title}
    </h3>
  )
}

export default function EmployeeViewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('personal')

  useEffect(() => {
    if (!id) return
    fetchEmployee(Number(id))
      .then(setEmployee)
      .catch(() => setEmployee(null))
      .finally(() => setLoading(false))
  }, [id])

  const locationNames = useMemo(() => {
    if (!employee) return { province: '', district: '', palika: '' }
    return {
      province: getProvinceName(employee.province_id ?? null),
      district: getDistrictName(employee.district_id ?? null),
      palika: getPalikaName(employee.palika_id ?? null),
    }
  }, [employee])

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid grid-cols-5 gap-3">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <User className="h-16 w-16 mb-4" />
        <p className="text-lg font-semibold text-slate-600">Employee not found</p>
        <p className="text-sm">The requested employee does not exist or has been removed.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center gap-4">
          <Avatar name={employee.name} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{employee.name}</h1>
              <StatusBadge status={employee.is_active ? 'active' : 'inactive'} />
            </div>
            <p className="text-sm text-slate-500">
              {employee.employee_id || `EMP-${employee.id}`} &middot; {employee.designation ?? 'No Designation'}
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/employees/${id}/edit`)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
        >
          <Edit3 className="h-4 w-4" /> Edit Employee
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatBox label="Employee ID" value={employee.employee_id || `EMP-${employee.id}`} />
        <StatBox label="System Role" value={employee.role.replace(/_/g, ' ')} accent="text-violet-600" />
        <StatBox label="Department" value={employee.department || '—'} />
        <StatBox label="Designation" value={employee.designation ?? '—'} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap transition ${
              activeTab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        {activeTab === 'personal' && (
          <div className="space-y-5">
            <div>
              <SectionHeader icon={<User className="h-4 w-4 text-blue-500" />} title="Personal Information" color="" />
              <div className="space-y-1">
                <DetailRow label="Full Name" value={employee.name} />
                <DetailRow label="Employee ID" value={employee.employee_id || `EMP-${employee.id}`} />
                <DetailRow label="Email Address" value={employee.email} />
                <DetailRow label="Phone Number" value={employee.phone ?? '—'} />
              </div>
            </div>
            <hr className="border-slate-100" />
            <div>
              <SectionHeader icon={<MapPin className="h-4 w-4 text-emerald-500" />} title="Address" color="" />
              <div className="space-y-1">
                <DetailRow label="Province" value={locationNames.province || employee.province_id || '—'} />
                <DetailRow label="District" value={locationNames.district || employee.district_id || '—'} />
                <DetailRow label="Municipality / Palika" value={locationNames.palika || employee.palika_id || '—'} />
                <DetailRow label="Ward No." value={employee.ward_id ?? '—'} />
                <DetailRow label="Street / Address" value={employee.address ?? '—'} />
              </div>
            </div>
            <hr className="border-slate-100" />
            <div>
              <SectionHeader icon={<Calendar className="h-4 w-4 text-slate-500" />} title="Account Timeline" color="" />
              <div className="space-y-1">
                <DetailRow label="Created At" value={employee.created_at ? new Date(employee.created_at).toLocaleString() : '—'} />
                <DetailRow label="Updated At" value={employee.updated_at ? new Date(employee.updated_at).toLocaleString() : '—'} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'employment' && (
          <div className="space-y-5">
            <div>
              <SectionHeader icon={<Briefcase className="h-4 w-4 text-amber-500" />} title="Employment Details" color="" />
              <div className="space-y-1">
                <DetailRow label="Department" value={employee.department || '—'} />
                <DetailRow label="Designation" value={employee.designation ?? '—'} />
                <DetailRow label="Date of Joining" value={employee.date_of_joining ? new Date(employee.date_of_joining).toLocaleDateString() : '—'} />
                <DetailRow label="Salary / Pay Grade" value={employee.salary_grade ?? '—'} />
                <DetailRow label="Work Ward No." value={employee.work_ward_no ?? '—'} />
                <DetailRow label="Assigned Area" value={employee.assigned_area ?? '—'} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'credentials' && (
          <div className="space-y-5">
            <div>
              <SectionHeader icon={<Shield className="h-4 w-4 text-violet-500" />} title="System Access" color="" />
              <div className="space-y-1">
                <DetailRow label="System Role" value={employee.role.replace(/_/g, ' ')} />
                <DetailRow label="Account Status" value={employee.is_active ? 'Active' : 'Inactive'} />
                <DetailRow label="Last Active" value={employee.last_active ?? '—'} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'additional' && (
          <div className="space-y-5">
            <div>
              <SectionHeader icon={<Calendar className="h-4 w-4 text-rose-500" />} title="Additional Information" color="" />
              <div className="space-y-1">
                <DetailRow label="Employment Status" value={employee.employment_status ?? '—'} />
                <DetailRow label="Attendance Record" value={employee.attendance_record ?? '—'} />
                <DetailRow label="Remarks" value={employee.remarks ?? '—'} />
                <DetailRow label="Documents Uploaded" value={employee.documents_count ?? 0} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
