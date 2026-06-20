import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Upload, X, FileText, UserPlus, Info, ClipboardList, ChevronRight, Check, Lock } from 'lucide-react'

import { createEmployee } from '../services/employeeService'
import {
  FormPageLayout,
  formBtnPrimary,
  formBtnSecondary,
  formInp,
  formLbl,
} from '@/components/admin'
import { LocationFields } from '@/components/shared'
import { getWards } from '@/helpers/locationData'
import type { Ward } from '@/types/location'

const req = <span className="text-rose-500"> *</span>

const roleOptions = [
  { value: 'admin', label: 'System Administrator' },
  { value: 'billing_staff', label: 'Billing Staff' },
  { value: 'meter_reader', label: 'Meter Reader' },
  { value: 'technician', label: 'Technician' },
  { value: 'accountant', label: 'Accountant' },
]

const departments = [
  'Administration',
  'Billing',
  'Finance',
  'Maintenance',
  'Field Reading',
  'Field Operations'
]

const designations = [
  'System Administrator',
  'Billing Officer',
  'Billing Clerk',
  'Accountant',
  'Meter Reader',
  'Field Technician',
  'HR Manager',
  'Operations Supervisor',
  'Maintenance Engineer'
]

const employmentStatuses = ['Permanent', 'Contract', 'Probation', 'Temporary']

const attendanceRecords = [
  'No Record (New Joiner)',
  'Exemplary (95%+ Attendance)',
  'Good (85-95% Attendance)',
  'Needs Improvement (<85% Attendance)'
]

// ── Permission definitions ────────────────────────────────────────────────────

type PermAction = 'view' | 'edit' | 'delete'

interface PermModule {
  module: string
  category: 'Admin Panel' | 'Meter Reader Portal'
  actions: PermAction[]
}

const PERMISSION_MODULES: PermModule[] = [
  // Admin Panel
  { module: 'Dashboard',       category: 'Admin Panel',        actions: ['view'] },
  { module: 'Consumers',       category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Meter Management',category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Payments',        category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Billing',         category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Complaints',      category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Inventory',       category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Employees',       category: 'Admin Panel',        actions: ['view', 'edit', 'delete'] },
  { module: 'Reports',         category: 'Admin Panel',        actions: ['view'] },
  { module: 'Settings',        category: 'Admin Panel',        actions: ['view', 'edit'] },
  // Meter Reader Portal
  { module: 'Take Reading',    category: 'Meter Reader Portal', actions: ['view', 'edit'] },
  { module: 'Consumer List',   category: 'Meter Reader Portal', actions: ['view'] },
  { module: 'Reading History', category: 'Meter Reader Portal', actions: ['view', 'delete'] },
  { module: 'Payments',        category: 'Meter Reader Portal', actions: ['view', 'edit'] },
  { module: 'Complaints',      category: 'Meter Reader Portal', actions: ['view', 'edit', 'delete'] },
  { module: 'Sync Data',       category: 'Meter Reader Portal', actions: ['view', 'edit'] },
  { module: 'Settings',        category: 'Meter Reader Portal', actions: ['view', 'edit'] },
]

const ROLE_PRESETS: Record<string, Record<string, PermAction[]>> = {
  admin: Object.fromEntries(PERMISSION_MODULES.map(m => [`${m.category}::${m.module}`, m.actions])),
  billing_staff: Object.fromEntries(PERMISSION_MODULES.map(m => {
    if (['Payments','Billing','Consumers','Dashboard','Reports'].includes(m.module) && m.category === 'Admin Panel')
      return [`${m.category}::${m.module}`, m.actions]
    return [`${m.category}::${m.module}`, []]
  })),
  meter_reader: Object.fromEntries(PERMISSION_MODULES.map(m => {
    if (m.category === 'Meter Reader Portal') return [`${m.category}::${m.module}`, m.actions]
    if (['Dashboard'].includes(m.module) && m.category === 'Admin Panel') return [`${m.category}::${m.module}`, ['view' as PermAction]]
    return [`${m.category}::${m.module}`, []]
  })),
  accountant: Object.fromEntries(PERMISSION_MODULES.map(m => {
    if (['Payments','Billing','Reports','Dashboard'].includes(m.module) && m.category === 'Admin Panel')
      return [`${m.category}::${m.module}`, m.actions]
    return [`${m.category}::${m.module}`, []]
  })),
  technician: Object.fromEntries(PERMISSION_MODULES.map(m => {
    if (['Complaints','Inventory','Dashboard'].includes(m.module) && m.category === 'Admin Panel')
      return [`${m.category}::${m.module}`, m.actions]
    return [`${m.category}::${m.module}`, []]
  })),
}

type FileItem = { name: string; size: string }

export default function EmployeeCreatePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  
  const [currentStep, setCurrentStep] = useState(0)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  
  const [form, setForm] = useState({
    employee_id: '',
    name: '',
    email: '',
    phone: '',
    role: 'billing_staff',
    password: '',
    designation: '',
    department: '',
    address: '',
    province_id: null as number | null,
    district_id: null as number | null,
    palika_id: null as number | null,
    ward_id: null as number | null,
    work_ward_id: null as number | null,
    date_of_joining: new Date().toISOString().split('T')[0],
    salary_grade: '',
    employment_status: 'Permanent',
    attendance_record: 'No Record (New Joiner)',
    remarks: '',
  })

  const [documents, setDocuments] = useState<FileItem[]>([])
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [workWards, setWorkWards] = useState<Ward[]>([])

  useEffect(() => {
    if (form.palika_id) {
      setWorkWards(getWards(form.palika_id))
      setForm((prev) => ({ ...prev, work_ward_id: null }))
    } else {
      setWorkWards([])
    }
  }, [form.palika_id])

  const steps = [
    { title: 'Personal Info', icon: UserPlus },
    { title: 'Employment', icon: ClipboardList },
    { title: 'Credentials', icon: Shield },
    { title: 'Additional Info', icon: FileText },
    { title: 'Documents', icon: Upload },
    { title: 'Permissions', icon: Lock },
  ]

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    // Clear error for this field
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleLocationChange = (vals: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }) => {
    setForm((prev) => ({ ...prev, ...vals }))
  }

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {}

    if (step === 0) {
      // Personal Info validation
      if (!form.name.trim()) errors.name = 'Full name is required'
      if (!form.email.trim()) errors.email = 'Email is required'
      else if (!form.email.includes('@')) errors.email = 'Valid email is required'
      if (!form.phone.trim()) errors.phone = 'Contact number is required'
    } else if (step === 1) {
      // Employment validation
      if (!form.designation) errors.designation = 'Designation is required'
      if (!form.department) errors.department = 'Department is required'
    } else if (step === 2) {
      // Credentials validation
      if (!form.password.trim()) errors.password = 'Password is required'
      if (form.password.length < 6) errors.password = 'Password must be at least 6 characters'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1)
      }
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).map((f) => {
      const sizeMB = (f.size / (1024 * 1024)).toFixed(2)
      return { name: f.name, size: `${sizeMB} MB` }
    })
    setDocuments((prev) => [...prev, ...files])
    e.target.value = ''
  }

  const removeDoc = (idx: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== idx))
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  const handleReset = () => {
    setForm({
      employee_id: '',
      name: '',
      email: '',
      phone: '',
      role: 'billing_staff',
      password: '',
      designation: '',
      department: '',
      address: '',
      province_id: null,
      district_id: null,
      palika_id: null,
      ward_id: null,
      work_ward_id: null,
      date_of_joining: new Date().toISOString().split('T')[0],
      salary_grade: '',
      employment_status: 'Permanent',
      attendance_record: 'No Record (New Joiner)',
      remarks: '',
    })
    setDocuments([])
    setCurrentStep(0)
    setFormErrors({})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.email || !form.phone || !form.designation || !form.department || !form.password) {
      alert('Please complete all required fields.')
      return
    }

    setIsSubmitting(true)

    // Generate unique employee ID if left empty
    const finalEmployeeId = form.employee_id.trim() || `EMP-${Math.floor(1000 + Math.random() * 9000)}`

    const newEmployee = {
      id: Date.now(),
      employee_id: finalEmployeeId,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role,
      designation: form.designation,
      department: form.department,
      address: form.address.trim() || undefined,
      province_id: form.province_id,
      district_id: form.district_id,
      palika_id: form.palika_id,
      ward_id: form.ward_id,
      work_ward_id: form.work_ward_id,
      date_of_joining: form.date_of_joining,
      salary_grade: form.salary_grade.trim() || undefined,
      employment_status: form.employment_status,
      attendance_record: form.attendance_record,
      remarks: form.remarks.trim() || undefined,
      is_active: true,
      last_active: 'Never active',
      created_at: new Date().toISOString().split('T')[0],
      documents_count: documents.length,
    }

    try {
      await createEmployee({
        name: newEmployee.name,
        email: newEmployee.email,
        phone: newEmployee.phone,
        role: newEmployee.role,
        password: form.password,
        designation: newEmployee.designation,
        department: newEmployee.department,
        address: newEmployee.address,
        province_id: newEmployee.province_id,
        district_id: newEmployee.district_id,
        palika_id: newEmployee.palika_id,
        ward_id: newEmployee.ward_id,
        work_ward_id: newEmployee.work_ward_id,
        date_of_joining: newEmployee.date_of_joining,
        salary_grade: newEmployee.salary_grade,
        employment_status: newEmployee.employment_status,
        attendance_record: newEmployee.attendance_record,
        remarks: newEmployee.remarks,
      }, photoFile ?? undefined)
    } catch (apiError) {
      console.error('Employee creation failed:', apiError)
      alert('Failed to create employee via API. Please try again.')
      setIsSubmitting(false)
      return
    }

    setShowSuccess(true)
    setIsSubmitting(false)
    setTimeout(() => {
      navigate('/employees')
    }, 1400)
  }

  return (
    <FormPageLayout
      title="Add Employee"
      description="Add new staff members, set designations, and configure role credentials."
      backTo="/employees"
      success={{ show: showSuccess, message: 'Employee created successfully', tone: 'emerald' }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {steps.map((step, idx) => {
              const StepIcon = step.icon
              const isActive = idx === currentStep
              const isCompleted = idx < currentStep
              
              return (
                <div key={idx} className="flex-1">
                  <div className="flex items-center gap-3">
                    {/* Step Circle */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition ${
                        isActive
                          ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                          : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5" /> : idx + 1}
                    </div>

                    {/* Step Label */}
                    <div className="hidden sm:block flex-1">
                      <p
                        className={`text-xs font-semibold ${
                          isActive
                            ? 'text-blue-600'
                            : isCompleted
                            ? 'text-emerald-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.title}
                      </p>
                    </div>

                    {/* Connector Line */}
                    {idx < steps.length - 1 && (
                      <div
                        className={`h-0.5 flex-1 transition ${
                          isCompleted ? 'bg-emerald-600' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          
          {/* Step 0: Personal Information */}
          {currentStep === 0 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Personal Information</h3>
                <p className="text-sm text-slate-500">Basic employee identity and contact details</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={formLbl}>Employee ID</label>
                  <input
                    value={form.employee_id}
                    onChange={(e) => handleChange('employee_id', e.target.value)}
                    placeholder="e.g. EMP-1011 (Auto-generated if blank)"
                    className={formInp}
                  />
                </div>

                <div>
                  <label className={formLbl}>Full Name <span className="text-rose-500">*</span></label>
                  <input
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="e.g. Ram Bahadur"
                    className={`${formInp} ${formErrors.name ? 'border-rose-300 bg-rose-50' : ''}`}
                  />
                  {formErrors.name && <p className="text-xs text-rose-600 mt-1">{formErrors.name}</p>}
                </div>

                <div>
                  <label className={formLbl}>Email Address <span className="text-rose-500">*</span></label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="e.g. employee@swms.com"
                    className={`${formInp} ${formErrors.email ? 'border-rose-300 bg-rose-50' : ''}`}
                  />
                  {formErrors.email && <p className="text-xs text-rose-600 mt-1">{formErrors.email}</p>}
                </div>

                <div>
                  <label className={formLbl}>Contact Number <span className="text-rose-500">*</span></label>
                  <input
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="e.g. 9851234567"
                    className={`${formInp} ${formErrors.phone ? 'border-rose-300 bg-rose-50' : ''}`}
                  />
                  {formErrors.phone && <p className="text-xs text-rose-600 mt-1">{formErrors.phone}</p>}
                </div>

                <div className="md:col-span-2">
                  <label className={formLbl}>Home Address</label>
                  <input
                    value={form.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="e.g. Bishalnagar, Kathmandu, Ward No. 1"
                    className={formInp}
                  />
                </div>

                <div className="md:col-span-2 border-t border-slate-200 pt-4 mt-2">
                  <h4 className="text-md font-semibold text-slate-800 mb-3">Permanent Address</h4>
                  <LocationFields
                    provinceId={form.province_id}
                    districtId={form.district_id}
                    palikaId={form.palika_id}
                    wardId={form.ward_id}
                    onChange={handleLocationChange}
                  />
                </div>

                <div className="md:col-span-2 border-t border-slate-200 pt-4 mt-2">
                  <h4 className="text-md font-semibold text-slate-800 mb-3">Profile Photo</h4>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {photoPreview ? (
                        <img src={photoPreview} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-slate-200" />
                      ) : (
                        <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 ring-2 ring-slate-200">
                          <UserPlus className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div>
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 transition"
                      >
                        {photoPreview ? 'Change Photo' : 'Upload Photo'}
                      </button>
                      {photoPreview && (
                        <button
                          type="button"
                          onClick={() => { setPhotoFile(null); setPhotoPreview(null) }}
                          className="text-sm font-semibold text-rose-600 hover:text-rose-700 px-3 py-1.5 ml-2 rounded-lg border border-rose-200 hover:bg-rose-50 transition"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Employment Details */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Employment Details</h3>
                <p className="text-sm text-slate-500">Designation, department, and joining information</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={formLbl}>Designation <span className="text-rose-500">*</span></label>
                  <select
                    value={form.designation}
                    onChange={(e) => handleChange('designation', e.target.value)}
                    className={`${formInp} ${formErrors.designation ? 'border-rose-300 bg-rose-50' : ''}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="">Select designation</option>
                    {designations.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  {formErrors.designation && <p className="text-xs text-rose-600 mt-1">{formErrors.designation}</p>}
                </div>

                <div>
                  <label className={formLbl}>Department <span className="text-rose-500">*</span></label>
                  <select
                    value={form.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    className={`${formInp} ${formErrors.department ? 'border-rose-300 bg-rose-50' : ''}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  {formErrors.department && <p className="text-xs text-rose-600 mt-1">{formErrors.department}</p>}
                </div>

                <div>
                  <label className={formLbl}>Date of Joining</label>
                  <input
                    type="date"
                    value={form.date_of_joining}
                    onChange={(e) => handleChange('date_of_joining', e.target.value)}
                    className={formInp}
                  />
                </div>

                <div>
                  <label className={formLbl}>Salary / Pay Grade</label>
                  <input
                    value={form.salary_grade}
                    onChange={(e) => handleChange('salary_grade', e.target.value)}
                    placeholder="e.g. Grade V / Rs. 38,000"
                    className={formInp}
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h4 className="text-md font-semibold text-slate-800 mb-3">Work Area</h4>
                <div className="max-w-xs">
                  <label className={formLbl}>Work Ward</label>
                  <select
                    value={form.work_ward_id ?? ''}
                    onChange={(e) => {
                      const val = e.target.value
                      setForm((prev) => ({ ...prev, work_ward_id: val ? Number(val) : null }))
                    }}
                    className={formInp}
                    style={{ cursor: 'pointer' }}
                    disabled={!form.palika_id}
                  >
                    <option value="">Select work ward</option>
                    {workWards.map((w) => (
                      <option key={w.id} value={w.id}>{w.ward_number} - {w.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: System Credentials */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">System Access Credentials</h3>
                <p className="text-sm text-slate-500">Account login role and credentials</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className={formLbl}>System Role <span className="text-rose-500">*</span></label>
                  <select
                    value={form.role}
                    onChange={(e) => handleChange('role', e.target.value)}
                    className={formInp}
                    style={{ cursor: 'pointer' }}
                  >
                    {roleOptions.map((r) => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                  <div className="flex items-start gap-2 bg-blue-50 rounded-lg p-3 mt-2 text-xs text-blue-700 border border-blue-100">
                    <Info size={14} className="shrink-0 mt-0.5" />
                    <p>Assigning a role grants specific access to pages in this application.</p>
                  </div>
                </div>

                <div>
                  <label className={formLbl}>Temporary Password <span className="text-rose-500">*</span></label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    placeholder="Set temporary password (min 6 characters)"
                    className={`${formInp} ${formErrors.password ? 'border-rose-300 bg-rose-50' : ''}`}
                  />
                  {formErrors.password && <p className="text-xs text-rose-600 mt-1">{formErrors.password}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Additional Information */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Additional Information</h3>
                <p className="text-sm text-slate-500">Employment status, attendance, and remarks</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={formLbl}>Employment Status</label>
                  <select
                    value={form.employment_status}
                    onChange={(e) => handleChange('employment_status', e.target.value)}
                    className={formInp}
                    style={{ cursor: 'pointer' }}
                  >
                    {employmentStatuses.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={formLbl}>Attendance Record</label>
                  <select
                    value={form.attendance_record}
                    onChange={(e) => handleChange('attendance_record', e.target.value)}
                    className={formInp}
                    style={{ cursor: 'pointer' }}
                  >
                    {attendanceRecords.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={formLbl}>Remarks</label>
                  <textarea
                    value={form.remarks}
                    onChange={(e) => handleChange('remarks', e.target.value)}
                    placeholder="Write any supplementary HR details or notes regarding this employee..."
                    rows={4}
                    className={`${formInp} resize-none`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Document Upload */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Required Documents</h3>
                <p className="text-sm text-slate-500">Add CIT, citizenship or passport files</p>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 p-8 text-center cursor-pointer hover:bg-slate-50 hover:border-blue-400 transition"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleDocUpload}
                  className="hidden"
                />
                <Upload size={32} className="mx-auto text-slate-400 mb-3" />
                <p className="text-sm font-bold text-slate-800">Click to upload files</p>
                <p className="text-xs text-slate-400 mt-2">PDF, JPG, PNG up to 5MB</p>
              </div>

              {documents.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">Uploaded Files ({documents.length})</p>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {documents.map((doc, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-lg p-3 text-sm"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-semibold text-slate-800 truncate">{doc.name}</p>
                          <p className="text-xs text-slate-400 mt-1">{doc.size}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDoc(index)}
                          className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 w-8 h-8 rounded-md flex items-center justify-center transition border border-transparent hover:border-rose-100"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={handleReset}
              className="text-sm font-semibold text-slate-600 hover:text-slate-700 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
            >
              Clear Form
            </button>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="text-sm font-semibold text-slate-600 hover:text-slate-700 px-6 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              {currentStep < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg flex items-center gap-2 transition"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <Link to="/employees">
                    <button type="button" className={`${formBtnSecondary} text-sm`}>
                      Cancel
                    </button>
                  </Link>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`${formBtnPrimary} text-sm`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Saving...
                      </>
                    ) : (
                      'Save Employee'
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </FormPageLayout>
  )
}
