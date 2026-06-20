import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Camera, Loader2, User } from 'lucide-react'
import {
  FormActions,
  FormPageLayout,
  FormSection,
  formBtnPrimary,
  formBtnSecondary,
  formInp,
  formLbl,
} from '@/components/admin'
import { LocationFields } from '@/components/shared'
import { fetchEmployee, updateEmployee } from '../services/employeeService'
import type { Employee } from '../services/employeeService'

const departments = [
  'Administration', 'Billing', 'Finance', 'Maintenance', 'Field Reading', 'Field Operations'
]

const designations = [
  'System Administrator', 'Billing Officer', 'Billing Clerk', 'Accountant',
  'Meter Reader', 'Field Technician', 'HR Manager', 'Operations Supervisor', 'Maintenance Engineer'
]

const roleOptions = [
  { value: 'admin', label: 'System Administrator' },
  { value: 'billing_staff', label: 'Billing Staff' },
  { value: 'meter_reader', label: 'Meter Reader' },
  { value: 'technician', label: 'Technician' },
  { value: 'accountant', label: 'Accountant' },
]

export default function EmployeeEditPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)

  const [form, setForm] = useState({
    name: '', email: '', phone: '', role: 'billing_staff', is_active: true,
    designation: '', department: '', address: '',
    province_id: null as number | null, district_id: null as number | null,
    palika_id: null as number | null, ward_id: null as number | null,
    work_ward_id: null as number | null,
    date_of_joining: '', salary_grade: '',
    employment_status: '', attendance_record: '', remarks: '',
  })

  useEffect(() => {
    if (!id) return
    fetchEmployee(Number(id))
      .then((emp) => {
        setForm({
          name: emp.name ?? '', email: emp.email ?? '', phone: emp.phone ?? '',
          role: emp.role ?? 'billing_staff', is_active: emp.is_active ?? true,
          designation: emp.designation ?? '', department: emp.department ?? '',
          address: emp.address ?? '',
          province_id: emp.province_id ?? null, district_id: emp.district_id ?? null,
          palika_id: emp.palika_id ?? null, ward_id: emp.ward_id ?? null,
          work_ward_id: emp.work_ward_no ?? null,
          date_of_joining: emp.date_of_joining ? emp.date_of_joining.split('T')[0] : '',
          salary_grade: emp.salary_grade ?? '',
          employment_status: emp.employment_status ?? '',
          attendance_record: emp.attendance_record ?? '',
          remarks: emp.remarks ?? '',
        })
        if (emp.profile_photo) setPhotoPreview(emp.profile_photo)
      })
      .catch(() => navigate('/employees'))
      .finally(() => setLoading(false))
  }, [id])

  const handleChange = (field: string, value: string | number | boolean | null) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleLocationChange = (vals: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }) => {
    setForm((prev) => ({ ...prev, ...vals }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    setSubmitting(true)
    try {
      await updateEmployee(Number(id), {
        name: form.name, email: form.email, phone: form.phone,
        role: form.role, is_active: form.is_active,
        designation: form.designation || undefined,
        department: form.department || undefined,
        province_id: form.province_id, district_id: form.district_id,
        palika_id: form.palika_id, ward_id: form.ward_id,
        date_of_joining: form.date_of_joining || undefined,
        salary_grade: form.salary_grade || undefined,
        employment_status: form.employment_status || undefined,
        attendance_record: form.attendance_record || undefined,
        remarks: form.remarks || undefined,
      }, photoFile ?? undefined)
      setShowSuccess(true)
      setTimeout(() => navigate(`/employees/${id}`), 1200)
    } catch {
      alert('Failed to update employee.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <FormPageLayout title="Edit Employee" description="Loading employee data..." backTo="/employees">
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>
      </FormPageLayout>
    )
  }

  return (
    <FormPageLayout
      title="Edit Employee"
      description="Update staff member details, designation, role, and account settings."
      backTo="/employees"
      success={{ show: showSuccess, message: 'Employee updated successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow="Personal" title="Personal Information" accent="blue">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              {photoPreview ? (
                <img src={photoPreview} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-slate-200" />
              ) : (
                <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 ring-2 ring-slate-200">
                  <User className="h-8 w-8" />
                </div>
              )}
            </div>
            <div>
              <input ref={photoInputRef} type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) { setPhotoFile(file); setPhotoPreview(URL.createObjectURL(file)) }
              }} className="hidden" />
              <button type="button" onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 transition">
                <Camera className="h-4 w-4" /> {photoPreview ? 'Change' : 'Upload'} Photo
              </button>
              {photoPreview && (
                <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                  className="text-sm font-semibold text-rose-600 hover:text-rose-700 px-3 py-1.5 ml-2 rounded-lg border border-rose-200 hover:bg-rose-50 transition">
                  Remove
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={formLbl}>Full Name</label>
              <input value={form.name} onChange={(e) => handleChange('name', e.target.value)} className={formInp} required />
            </div>
            <div>
              <label className={formLbl}>Email Address</label>
              <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={formInp} required />
            </div>
            <div>
              <label className={formLbl}>Phone Number</label>
              <input value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} className={formInp} />
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-slate-700 mb-3">Address</h4>
            <LocationFields
              provinceId={form.province_id}
              districtId={form.district_id}
              palikaId={form.palika_id}
              wardId={form.ward_id}
              onChange={handleLocationChange}
            />
          </div>
        </FormSection>

        <FormSection eyebrow="Employment" title="Employment Details" accent="amber">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={formLbl}>Department</label>
              <select value={form.department} onChange={(e) => handleChange('department', e.target.value)} className={formInp}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className={formLbl}>Designation</label>
              <select value={form.designation} onChange={(e) => handleChange('designation', e.target.value)} className={formInp}>
                <option value="">Select designation</option>
                {designations.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className={formLbl}>Date of Joining</label>
              <input type="date" value={form.date_of_joining} onChange={(e) => handleChange('date_of_joining', e.target.value)} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Salary / Pay Grade</label>
              <input value={form.salary_grade} onChange={(e) => handleChange('salary_grade', e.target.value)} placeholder="e.g. Grade V / Rs. 38,000" className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="System" title="System Access" accent="violet">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={formLbl}>System Role</label>
              <select value={form.role} onChange={(e) => handleChange('role', e.target.value)} className={formInp}>
                {roleOptions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className={formLbl}>Account Status</label>
              <select value={form.is_active ? 'active' : 'inactive'} onChange={(e) => handleChange('is_active', e.target.value === 'active')} className={formInp}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Additional" title="Additional Information" accent="rose">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={formLbl}>Employment Status</label>
              <input value={form.employment_status} onChange={(e) => handleChange('employment_status', e.target.value)} placeholder="Permanent, Contract, etc." className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Attendance Record</label>
              <input value={form.attendance_record} onChange={(e) => handleChange('attendance_record', e.target.value)} placeholder="Exemplary, Good, etc." className={formInp} />
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Remarks</label>
              <textarea value={form.remarks} onChange={(e) => handleChange('remarks', e.target.value)} rows={3} className={`${formInp} resize-none`} />
            </div>
          </div>
        </FormSection>

        <FormActions>
          <button type="button" onClick={() => navigate('/employees')} className={formBtnSecondary}>Cancel</button>
          <button type="submit" disabled={submitting} className={formBtnPrimary}>
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : 'Update Employee'}
          </button>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
