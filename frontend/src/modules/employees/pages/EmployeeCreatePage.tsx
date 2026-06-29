import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, X, Camera, Loader2, UserPlus } from 'lucide-react'

import { createEmployee } from '../services/employeeService'
import { useT, type TranslationKeys } from '@/i18n'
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
  { value: 'admin', labelKey: 'roleAdmin' },
  { value: 'billing_staff', labelKey: 'roleBillingStaff' },
  { value: 'meter_reader', labelKey: 'roleMeterReader' },
  { value: 'technician', labelKey: 'roleTechnician' },
  { value: 'accountant', labelKey: 'roleAccountant' },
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
  const t = useT()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    employee_id: '', name: '', email: '', phone: '', role: 'billing_staff', password: '',
    designation: '', department: '', address: '',
    province_id: null as number | null, district_id: null as number | null,
    palika_id: null as number | null, ward_id: null as number | null,
    work_ward_no: null as number | null,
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
      setForm((prev) => ({ ...prev, work_ward_no: null }))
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
      alert(t('selectDocTypeFirst'))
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
      province_id: null, district_id: null, palika_id: null, ward_id: null, work_ward_no: null,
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
      alert(t('completeAllRequiredFields'))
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
        work_ward_no: form.work_ward_no,
        date_of_joining: form.date_of_joining,
        salary_grade: form.salary_grade.trim() || undefined,
        employment_status: form.employment_status,
        attendance_record: form.attendance_record,
        remarks: form.remarks.trim() || undefined,
      }, photoFile ?? undefined, documents.length > 0 ? documents.map(d => ({ file: d.file, type: d.type })) : undefined)
    } catch (apiError) {
      console.error('Employee creation failed:', apiError)
      alert(t('failedCreateEmployee'))
      setIsSubmitting(false)
      return
    }

    setShowSuccess(true)
    setIsSubmitting(false)
    setTimeout(() => navigate('/employees'), 1400)
  }

  return (
    <FormPageLayout
      title={t('registerEmployee')}
      description={t('completeRegistrationForm')}
      backTo="/employees"
      maxWidth="6xl"
      success={{ show: showSuccess, message: t('employeeCreated'), tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow={t('personalDetails')} title={t('employeeInformation')} accent="blue">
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
                      <span className="text-[11px] text-slate-500 font-medium">{t('addPhoto')}</span>
                    </div>
                  )}
                </button>
                {photoPreview && (
                  <button type="button" onClick={removePhoto} className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                    <X size={14} /> {t('remove')}
                  </button>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-500 mb-2">{t('profilePhoto')}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t('profilePhotoInfo')}
                </p>
              </div>
            </div>
            <div>
              <label className={formLbl}>{t('employeeId')}</label>
              <input value={form.employee_id} onChange={set('employee_id')} placeholder={t('placeholderEmployeeId')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('fullName')}{req}</label>
              <input required value={form.name} onChange={set('name')} placeholder={t('placeholderFullName')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('emailAddress')}{req}</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder={t('placeholderEmail')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('contactNumber')}{req}</label>
              <input required value={form.phone} onChange={set('phone')} placeholder={t('placeholderPhone')} className={formInp} />
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>{t('homeAddress')}</label>
              <input value={form.address} onChange={set('address')} placeholder={t('placeholderAddress')} className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow={t('employment')} title={t('jobDetails')} accent="amber">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>{t('designation')}{req}</label>
              <select required value={form.designation} onChange={set('designation')} className={`${formInp} cursor-pointer`}>
                <option value="">{t('selectDesignation')}</option>
                {designations.map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>{t('department')}{req}</label>
              <select required value={form.department} onChange={set('department')} className={`${formInp} cursor-pointer`}>
                <option value="">{t('selectDepartment')}</option>
                {departments.map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>{t('dateOfJoining')}</label>
              <input type="date" value={form.date_of_joining} onChange={set('date_of_joining')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('systemRole')}{req}</label>
              <select required value={form.role} onChange={set('role')} className={`${formInp} cursor-pointer`}>
                {roleOptions.map((r) => (<option key={r.value} value={r.value}>{t(r.labelKey as TranslationKeys)}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>{t('salaryPayGrade')}</label>
              <input value={form.salary_grade} onChange={set('salary_grade')} placeholder={t('placeholderSalaryGrade')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('employmentStatus')}</label>
              <select value={form.employment_status} onChange={set('employment_status')} className={`${formInp} cursor-pointer`}>
                {employmentStatuses.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow={t('credentials')} title={t('accountAccess')} accent="violet">
          <p className="text-xs text-slate-500 mb-3">{t('setTempPassword')}</p>
          <div className="max-w-md">
            <label className={formLbl}>{t('temporaryPassword')}{req}</label>
            <input type="password" required value={form.password} onChange={set('password')} placeholder={t('placeholderMinPassword')} className={formInp} />
          </div>
        </FormSection>

        <FormSection eyebrow={t('location')} title={t('permanentAddress')} accent="emerald">
          <LocationFields
            provinceId={form.province_id}
            districtId={form.district_id}
            palikaId={form.palika_id}
            wardId={form.ward_id}
            onChange={handleLocationChange}
          />
          <div className="mt-4 max-w-xs">
            <label className={formLbl}>{t('workWard')}</label>
            <select
              value={form.work_ward_no ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, work_ward_no: e.target.value ? Number(e.target.value) : null }))}
              className={`${formInp} cursor-pointer`}
              disabled={!form.palika_id}
            >
              <option value="">{t('selectWorkWard')}</option>
              {workWards.map((w) => (
                <option key={w.id} value={w.id}>Ward {w.ward_number} - {w.name}</option>
              ))}
            </select>
          </div>
        </FormSection>

        <FormSection eyebrow={t('hrDetails')} title={t('additionalInformation')} accent="rose">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>{t('attendanceRecord')}</label>
              <select value={form.attendance_record} onChange={set('attendance_record')} className={`${formInp} cursor-pointer`}>
                {attendanceRecords.map((a) => (<option key={a} value={a}>{a}</option>))}
              </select>
            </div>
            <div>
              <label className={formLbl}>{t('remarks')}</label>
              <input value={form.remarks} onChange={set('remarks')} placeholder={t('placeholderRemarks')} className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow={t('uploadDocuments')} title={t('requiredAttachments')} accent="blue">
          <div className="mb-4">
            <label className={formLbl}>{t('addNewDocument')}</label>
            <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className={`${formInp} cursor-pointer`}>
              <option value="">{t('selectDocumentType')}</option>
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
                <p className="text-sm font-semibold text-slate-900">{t('clickToUpload')}</p>
                <p className="text-xs text-slate-500 mt-0.5">{t('documentFormats')}</p>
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
                      <X size={14} /> {t('remove')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </button>
        </FormSection>

        <FormActions>
          <button type="button" onClick={handleReset} className={formBtnSecondary}>
            {t('clearForm')}
          </button>
          <div className="flex gap-2.5 flex-wrap">
            <button type="button" onClick={() => navigate('/employees')} className={formBtnSecondary}>
              {t('cancel')}
            </button>
            <button type="submit" disabled={isSubmitting} className={formBtnPrimary}>
              {isSubmitting ? <Loader2 className="inline h-4 w-4 animate-spin mr-1" /> : null}
              {t('saveEmployee')}
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
