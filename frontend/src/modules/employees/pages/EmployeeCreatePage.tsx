import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, X, Camera, Loader2, UserPlus } from 'lucide-react'

import { createEmployee } from '../services/employeeService'
import {
  FormPageLayout,
  FormSection,
  FormActions,
  formBtnPrimary,
  formBtnSecondary,
  formInp,
  formLbl,
  formGrid,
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
  'Administration', 'Billing', 'Finance', 'Maintenance', 'Field Reading', 'Field Operations',
]

const designations = [
  'System Administrator', 'Billing Officer', 'Billing Clerk', 'Accountant',
  'Meter Reader', 'Field Technician', 'HR Manager', 'Operations Supervisor', 'Maintenance Engineer',
]

const employmentStatuses = ['Permanent', 'Contract', 'Probation', 'Temporary']

const attendanceRecords = [
  'No Record (New Joiner)', 'Exemplary (95%+ Attendance)', 'Good (85-95% Attendance)', 'Needs Improvement (<85% Attendance)',
]

const docTypes = ['Citizenship', 'Passport', 'Certificate', 'License', 'Contract', 'Other']

type FileItem = { type: string; file: File }

export default function EmployeeCreatePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    employee_id: '', name: '', email: '', phone: '', role: 'billing_staff', password: '',
    designation: '', department: '', address: '',
    province_id: null as number | null, district_id: null as number | null,
    palika_id: null as number | null, ward_id: null as number | null,
    work_ward_id: null as number | null,
    date_of_joining: new Date().toISOString().split('T')[0],
    salary_grade: '', employment_status: 'Permanent',
    attendance_record: 'No Record (New Joiner)', remarks: '',
  })

  const [documents, setDocuments] = useState<FileItem[]>([])
  const [selectedDocType, setSelectedDocType] = useState('')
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

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const handleLocationChange = (vals: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }) => {
    setForm((prev) => ({ ...prev, ...vals }))
  }

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedDocType) {
      alert('Please select a document type first')
      e.target.value = ''
      return
    }
    const files = Array.from(e.target.files ?? []).map((f) => ({ type: selectedDocType, file: f }))
    setDocuments((prev) => [...prev, ...files])
    setSelectedDocType('')
    e.target.value = ''
  }

  const removeDoc = (idx: number) => setDocuments((prev) => prev.filter((_, i) => i !== idx))

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => setPhotoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
    e.target.value = ''
  }

  const removePhoto = () => {
    setPhotoPreview(null)
    setPhotoFile(null)
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  const handleReset = () => {
    setForm({
      employee_id: '', name: '', email: '', phone: '', role: 'billing_staff', password: '',
      designation: '', department: '', address: '',
      province_id: null, district_id: null, palika_id: null, ward_id: null, work_ward_id: null,
      date_of_joining: new Date().toISOString().split('T')[0],
      salary_grade: '', employment_status: 'Permanent',
      attendance_record: 'No Record (New Joiner)', remarks: '',
    })
    setDocuments([])
    setSelectedDocType('')
    setPhotoPreview(null)
    setPhotoFile(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.name || !form.email || !form.phone || !form.designation || !form.department || !form.password) {
      alert('Please complete all required fields.')
      return
    }

    setIsSubmitting(true)

    const finalEmployeeId = form.employee_id.trim() || `EMP-${Math.floor(1000 + Math.random() * 9000)}`

    try {
      await createEmployee({
        employee_id: finalEmployeeId,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        password: form.password,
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
      }, photoFile ?? undefined, documents.length > 0 ? documents.map(d => ({ file: d.file, type: d.type })) : undefined)
    } catch (apiError) {
      console.error('Employee creation failed:', apiError)
      alert('Failed to create employee. Please try again.')
      setIsSubmitting(false)
      return
    }

    setShowSuccess(true)
    setIsSubmitting(false)
    setTimeout(() => navigate('/employees'), 1400)
  }

  return (
    <FormPageLayout
      title="Register Employee"
      description="Complete the employee registration form in the sections below."
      backTo="/employees"
      maxWidth="6xl"
      success={{ show: showSuccess, message: 'Employee created successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow="Personal details" title="Employee information" accent="blue">
          <div className={formGrid}>
            <div className="md:col-span-2 flex flex-col sm:flex-row items-start gap-4">
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-28 h-28 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden hover:border-blue-500 transition"
                >
                  <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  {photoPreview ? (
                    <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5">
                      <Camera size={24} className="text-slate-400" />
                      <span className="text-[11px] text-slate-500 font-medium">Add Photo</span>
                    </div>
                  )}
                </button>
                {photoPreview && (
                  <button type="button" onClick={removePhoto} className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                    <X size={14} /> Remove
                  </button>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-500 mb-2">Profile Photo</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Upload a clear profile photo for identification. Accepted formats: JPG, PNG. Max 5MB.
                </p>
              </div>
            </div>
            <div>
              <label className={formLbl}>Employee ID</label>
              <input value={form.employee_id} onChange={set('employee_id')} placeholder="e.g. EMP-1011 (auto-generated if blank)" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Full Name{req}</label>
              <input required value={form.name} onChange={set('name')} placeholder="Enter full name" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Email Address{req}</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder="e.g. employee@swms.com" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Contact Number{req}</label>
              <input required value={form.phone} onChange={set('phone')} placeholder="e.g. 9851234567" className={formInp} />
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Home Address</label>
              <input value={form.address} onChange={set('address')} placeholder="e.g. Bishalnagar, Kathmandu" className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Employment" title="Job details" accent="amber">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Designation{req}</label>
              <select required value={form.designation} onChange={set('designation')} className={`${formInp} cursor-pointer`}>
                <option value="">Select designation</option>
                {designations.map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>Department{req}</label>
              <select required value={form.department} onChange={set('department')} className={`${formInp} cursor-pointer`}>
                <option value="">Select department</option>
                {departments.map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>Date of Joining</label>
              <input type="date" value={form.date_of_joining} onChange={set('date_of_joining')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>System Role{req}</label>
              <select required value={form.role} onChange={set('role')} className={`${formInp} cursor-pointer`}>
                {roleOptions.map((r) => (<option key={r.value} value={r.value}>{r.label}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>Salary / Pay Grade</label>
              <input value={form.salary_grade} onChange={set('salary_grade')} placeholder="e.g. Grade V" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Employment Status</label>
              <select value={form.employment_status} onChange={set('employment_status')} className={`${formInp} cursor-pointer`}>
                {employmentStatuses.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Credentials" title="Account access" accent="violet">
          <p className="text-xs text-slate-500 mb-3">Set a temporary password for the new employee account.</p>
          <div className="max-w-md">
            <label className={formLbl}>Temporary Password{req}</label>
            <input type="password" required value={form.password} onChange={set('password')} placeholder="Min 6 characters" className={formInp} />
          </div>
        </FormSection>

        <FormSection eyebrow="Location" title="Permanent address" accent="emerald">
          <LocationFields
            provinceId={form.province_id}
            districtId={form.district_id}
            palikaId={form.palika_id}
            wardId={form.ward_id}
            onChange={handleLocationChange}
          />
          <div className="mt-4 max-w-xs">
            <label className={formLbl}>Work Ward</label>
            <select
              value={form.work_ward_id ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, work_ward_id: e.target.value ? Number(e.target.value) : null }))}
              className={`${formInp} cursor-pointer`}
              disabled={!form.palika_id}
            >
              <option value="">Select work ward</option>
              {workWards.map((w) => (
                <option key={w.id} value={w.id}>Ward {w.ward_number} - {w.name}</option>
              ))}
            </select>
          </div>
        </FormSection>

        <FormSection eyebrow="HR details" title="Additional information" accent="rose">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Attendance Record</label>
              <select value={form.attendance_record} onChange={set('attendance_record')} className={`${formInp} cursor-pointer`}>
                {attendanceRecords.map((a) => (<option key={a} value={a}>{a}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>Remarks</label>
              <input value={form.remarks} onChange={set('remarks')} placeholder="HR notes" className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Upload documents" title="Required attachments" accent="blue">
          <div className="mb-4">
            <label className={formLbl}>Add New Document</label>
            <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className={`${formInp} cursor-pointer`}>
              <option value="">Select document type</option>
              {docTypes.map((type) => (<option key={type} value={type}>{type}</option>))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 cursor-pointer hover:border-blue-500 transition text-left"
          >
            <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" onChange={handleDocUpload} />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Upload size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Click to upload or drag files here</p>
                <p className="text-xs text-slate-500 mt-0.5">PDF, JPG, PNG, DOC. Max 5MB per file.</p>
              </div>
            </div>
            {documents.length > 0 && (
              <div className="mt-4 flex flex-col gap-2.5" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                {documents.map((document, index) => (
                  <div key={index} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{document.file.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{document.type}</p>
                    </div>
                    <button type="button" onClick={() => removeDoc(index)} className="ml-3 flex items-center gap-1 text-xs font-semibold text-rose-500 shrink-0">
                      <X size={14} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </button>
        </FormSection>

        <FormActions>
          <button type="button" onClick={handleReset} className={formBtnSecondary}>
            Clear Form
          </button>
          <div className="flex gap-2.5 flex-wrap">
            <button type="button" onClick={() => navigate('/employees')} className={formBtnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className={formBtnPrimary}>
              {isSubmitting ? <Loader2 className="inline h-4 w-4 animate-spin mr-1" /> : null}
              Save Employee
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
