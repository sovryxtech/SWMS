import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Download, Upload, X, Camera, Loader2, MapPin, User, Map, Plug, FileText, CheckCircle2, ChevronLeft, ChevronRight, Crosshair } from 'lucide-react'
import {
  FormPageLayout,
  formInp,
  formInpErr,
  formLbl,
} from '@/components/admin'
import { LocationFields } from '@/components/shared'
import { createConsumer, updateConsumer, fetchConsumer } from '../services/consumerService'
import LocationPicker from '@/components/map/LocationPicker'
import { useT } from '@/i18n'
import type { ConsumerDocument } from '@/types'

type DocItem = { type: string; file: File }

const docTypes = ['Citizenship', 'NID', 'Passport', 'Driver License', 'Other']
const req = <span className="text-rose-500"> *</span>

const STEPS = [
  { key: 'personal', label: 'personalDetails', icon: User },
  { key: 'address', label: 'addressDetails', icon: Map },
  { key: 'connection', label: 'connectionDetails', icon: Plug },
  { key: 'documents', label: 'documents', icon: FileText },
] as const

type StepKey = typeof STEPS[number]['key']

export default function AddConsumerPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  const t = useT()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [selectedDocType, setSelectedDocType] = useState('')
  const [documents, setDocuments] = useState<DocItem[]>([])
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [existingDocs, setExistingDocs] = useState<ConsumerDocument[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(isEdit)
  const [step, setStep] = useState<StepKey>('personal')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [detectingLocation, setDetectingLocation] = useState(false)

  const stepIndex = STEPS.findIndex((s) => s.key === step)

  const [form, setForm] = useState({
    name: '',
    father_name: '',
    phone: '',
    email: '',
    citizenship_number: '',
    province_id: null as number | null,
    district_id: null as number | null,
    palika_id: null as number | null,
    ward_id: null as number | null,
    area_name: '',
    address: '',
    connection_type: '',
    connection_date: '',
    latitude: null as number | null,
    longitude: null as number | null,
  })

  const validateField = (key: string, value: any): string => {
    switch (key) {
      case 'name':
        if (!value?.trim()) return 'Full name is required'
        if (value.trim().length < 2) return 'Name must be at least 2 characters'
        return ''
      case 'father_name':
        if (!value?.trim()) return "Father's name is required"
        return ''
      case 'phone':
        if (!value?.trim()) return 'Phone number is required'
        if (!/^[0-9]{10}$/.test(value.replace(/\s/g, ''))) return 'Phone number must be exactly 10 digits'
        return ''
      case 'email':
        if (!value?.trim()) return ''
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
        return ''
      case 'citizenship_number':
        if (!value?.trim()) return ''
        if (!/^[0-9]+$/.test(value)) return 'Citizenship / ID number must contain only digits'
        if (value.length > 50) return 'Citizenship / ID number cannot exceed 50 digits'
        return ''
      case 'address':
        if (!value?.trim()) return 'Address is required'
        return ''
      case 'connection_type':
        if (!value) return 'Connection type is required'
        return ''
      case 'connection_date':
        if (!value) return 'Connection date is required'
        if (new Date(value) > new Date()) return 'Connection date cannot be in the future'
        return ''
      default:
        return ''
    }
  }

  const validateStep = (stepIdx: number): boolean => {
    const errors: Record<string, string> = {}
    if (stepIdx === 0) {
      ;['name', 'father_name', 'phone'].forEach((k) => {
        const err = validateField(k, (form as any)[k])
        if (err) errors[k] = err
      })
    }
    if (stepIdx === 1) {
      if (!form.province_id) errors.province_id = 'Province is required'
      if (!form.district_id) errors.district_id = 'District is required'
      if (!form.palika_id) errors.palika_id = 'Palika is required'
      if (!form.ward_id) errors.ward_id = 'Ward is required'
      if (form.latitude == null) errors.latitude = 'Location is required — pin the map or auto-detect'
      if (!form.area_name?.trim()) errors.area_name = 'Area / Tole is required'
    }
    if (stepIdx === 2) {
      if (!form.connection_type) errors.connection_type = 'Connection type is required'
      if (!form.connection_date) errors.connection_date = 'Connection date is required'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  useEffect(() => {
    if (!id) return
    fetchConsumer(Number(id))
      .then((c) => {
        setForm({
          name: c.name ?? '',
          father_name: c.father_name ?? '',
          phone: c.phone ?? '',
          email: c.email ?? '',
          citizenship_number: c.citizenship_number ?? '',
          province_id: c.province_id ?? null,
          district_id: c.district_id ?? null,
          palika_id: c.palika_id ?? null,
          ward_id: c.ward_id ?? null,
          area_name: c.area_name ?? '',
          address: c.address ?? '',
          connection_type: c.connection_type ?? '',
          connection_date: c.connection_date ?? '',
          latitude: c.latitude != null ? Number(c.latitude) : null,
          longitude: c.longitude != null ? Number(c.longitude) : null,
        })
        if (c.profile_photo) setPhotoPreview(c.profile_photo)
        if (c.documents) setExistingDocs(c.documents)
      })
      .catch(() => navigate('/consumers'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const s = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const val = k === 'citizenship_number'
        ? e.target.value.replace(/\D/g, '').slice(0, 50)
        : e.target.value
      setForm((prev) => ({ ...prev, [k]: val }))
      setTouched((prev) => ({ ...prev, [k]: true }))
      const err = validateField(k, val)
      setFieldErrors((prev) => {
        if (err) return { ...prev, [k]: err }
        const next = { ...prev }
        delete next[k]
        return next
      })
    }

  const handleLocationChange = (vals: {
    province_id: number | null
    district_id: number | null
    palika_id: number | null
    ward_id: number | null
    area_name?: string | null
  }) => {
    setForm((prev) => ({ ...prev, ...vals, area_name: vals.area_name ?? '' }))
    const locationKeys = ['province_id', 'district_id', 'palika_id', 'ward_id', 'area_name']
    setFieldErrors((prev) => {
      const next = { ...prev }
      locationKeys.forEach((k) => delete next[k])
      return next
    })
  }

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) return
    setDetectingLocation(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({ ...prev, latitude: pos.coords.latitude, longitude: pos.coords.longitude }))
        setDetectingLocation(false)
      },
      () => setDetectingLocation(false),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [])

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedDocType) {
      alert(t('selectDocumentType'))
      e.currentTarget.value = ''
      return
    }
    const files = Array.from(e.target.files ?? []).map((f) => ({ type: selectedDocType, file: f }))
    setDocuments((prev) => [...prev, ...files])
    e.currentTarget.value = ''
  }

  const removeDoc = (index: number) => setDocuments((prev) => prev.filter((_, idx) => idx !== index))

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => setPhotoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
    e.currentTarget.value = ''
  }

  const removePhoto = () => {
    setPhotoPreview(null)
    setPhotoFile(null)
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  const hasStepValues = (): boolean => {
    if (step === 'personal') {
      if (!form.name || !form.father_name || !form.phone) return false
      const personalKeys = ['name', 'father_name', 'phone']
      if (personalKeys.some((k) => fieldErrors[k])) return false
      return true
    }
    if (step === 'address') return !!form.province_id && !!form.district_id && !!form.palika_id && !!form.ward_id
    if (step === 'connection') {
      if (!form.connection_type || !form.connection_date) return false
      if (fieldErrors.connection_type || fieldErrors.connection_date) return false
      return true
    }
    return true
  }

  const goNext = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault()
    if (!validateStep(stepIndex)) return
    const nextIndex = stepIndex + 1
    if (nextIndex < STEPS.length) setStep(STEPS[nextIndex].key)
  }

  const goPrev = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault()
    const prevIndex = stepIndex - 1
    if (prevIndex >= 0) setStep(STEPS[prevIndex].key)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Prevent submission if not on the last step
    if (stepIndex < STEPS.length - 1) {
      return
    }
    
    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {
        ...form,
        connection_status: isEdit ? undefined : 'active',
      }
      const hasFiles = photoFile || documents.length > 0
      if (hasFiles) {
        const fd = new FormData()
        for (const [k, v] of Object.entries(payload)) {
          if (v !== null && v !== undefined) fd.append(k, String(v))
        }
        if (photoFile) fd.append('profile_photo', photoFile)
        documents.forEach((doc, idx) => {
          fd.append(`documents[${idx}]`, doc.file)
          fd.append(`document_types[${idx}]`, doc.type)
        })
        if (isEdit && id) {
          await updateConsumer(Number(id), fd)
        } else {
          await createConsumer(fd)
        }
      } else {
        if (isEdit && id) {
          await updateConsumer(Number(id), payload)
        } else {
          await createConsumer(payload)
        }
      }
      setShowSuccess(true)
      setTimeout(() => navigate('/consumers'), 1400)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? t('failedToSave')
      alert(msg)
    }
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <FormPageLayout
      title={isEdit ? `${t('edit')} ${t('consumer')}` : `${t('register')} ${t('newConsumer')}`}
      description={isEdit ? t('consumerDetails') : t('completeRegistration')}
      backTo="/consumers"
      maxWidth="6xl"
      success={{ show: showSuccess, message: isEdit ? t('recordUpdated') : t('recordSaved'), tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit}>
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map(({ key, label, icon: Icon }, idx) => {
            const isActive = key === step
            const isDone = stepIndex > idx
            return (
              <React.Fragment key={key}>
                {idx > 0 && (
                  <div className={`h-px flex-1 ${isDone || stepIndex >= idx ? 'bg-blue-500' : 'bg-slate-200'}`} />
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (idx <= stepIndex + 1) {
                      if (idx > stepIndex) {
                        if (!validateStep(stepIndex)) return
                      }
                      setStep(key)
                    }
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDone
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-slate-100 text-slate-400 cursor-default'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  <span className="hidden sm:inline">{t(label)}</span>
                </button>
              </React.Fragment>
            )
          })}
        </div>

        {/* Personal Details */}
        {step === 'personal' && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('personalDetails')}</h2>
              <p className="text-xs text-slate-500">{t('personalInfo')}</p>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-start gap-4">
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
                      <X size={14} /> {t('delete')}
                    </button>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-500 mb-2">{t('profilePhoto')}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {t('uploadDocumentsDesc')}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={formLbl}>{t('fullName')}{req}</label>
                  <input required value={form.name} onChange={s('name')} onBlur={() => setTouched((prev) => ({ ...prev, name: true }))} placeholder={t('placeholderEnterName')} className={(touched.name && fieldErrors.name) ? formInpErr : formInp} />
                  {touched.name && fieldErrors.name && <p className="text-xs text-rose-500 mt-1">{fieldErrors.name}</p>}
                </div>
                <div>
                  <label className={formLbl}>{t('fatherName') || "Father's Name"}{req}</label>
                  <input required value={form.father_name} onChange={s('father_name')} onBlur={() => setTouched((prev) => ({ ...prev, father_name: true }))} placeholder={"Enter father's name"} className={(touched.father_name && fieldErrors.father_name) ? formInpErr : formInp} />
                  {touched.father_name && fieldErrors.father_name && <p className="text-xs text-rose-500 mt-1">{fieldErrors.father_name}</p>}
                </div>
                <div>
                  <label className={formLbl}>{t('mobileNumber')}{req}</label>
                  <input required value={form.phone} onChange={s('phone')} onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))} placeholder={t('placeholderEnterPhone')} className={(touched.phone && fieldErrors.phone) ? formInpErr : formInp} />
                  {touched.phone && fieldErrors.phone && <p className="text-xs text-rose-500 mt-1">{fieldErrors.phone}</p>}
                </div>
                <div>
                  <label className={formLbl}>{t('emailAddress')}</label>
                  <input type="email" value={form.email} onChange={s('email')} onBlur={() => setTouched((prev) => ({ ...prev, email: true }))} placeholder={t('placeholderEnterEmail')} className={(touched.email && fieldErrors.email) ? formInpErr : formInp} />
                  {touched.email && fieldErrors.email && <p className="text-xs text-rose-500 mt-1">{fieldErrors.email}</p>}
                </div>
                <div>
                  <label className={formLbl}>{t('citizenshipNumber')}</label>
                  <input inputMode="numeric" maxLength={50} value={form.citizenship_number} onChange={s('citizenship_number')} onBlur={() => setTouched((prev) => ({ ...prev, citizenship_number: true }))} placeholder={t('placeholderEnterIdNumber')} className={(touched.citizenship_number && fieldErrors.citizenship_number) ? formInpErr : formInp} />
                  {touched.citizenship_number && fieldErrors.citizenship_number && <p className="text-xs text-rose-500 mt-1">{fieldErrors.citizenship_number}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Address & Location */}
        {step === 'address' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <h2 className="text-sm font-bold text-slate-800">{t('addressDetails')}</h2>
                <p className="text-xs text-slate-500">{t('addressDetails')}</p>
              </div>
              <div className="p-5">
                <LocationFields
                  provinceId={form.province_id}
                  districtId={form.district_id}
                  palikaId={form.palika_id}
                  wardId={form.ward_id}
                  areaName={form.area_name}
                  onChange={handleLocationChange}
                  showArea={true}
                />
                {['province_id','district_id','palika_id','ward_id','area_name'].map((k) =>
                  fieldErrors[k] && (
                    <p key={k} className="text-xs text-rose-500 mt-1">{fieldErrors[k]}</p>
                  )
                )}
                <div className="mt-4">
                  <label className={formLbl}>{t('address')}{req}</label>
                  <input required value={form.address} onChange={s('address')} onBlur={() => setTouched((prev) => ({ ...prev, address: true }))} placeholder={t('placeholderEnterAddress')} className={(touched.address && fieldErrors.address) ? formInpErr : formInp} />
                  {touched.address && fieldErrors.address && <p className="text-xs text-rose-500 mt-1">{fieldErrors.address}</p>}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <h2 className="text-sm font-bold text-slate-800">{t('locationDetails')}</h2>
                <p className="text-xs text-slate-500">{t('locationDetails')}</p>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 text-blue-500" />
                  <span className="text-xs font-semibold text-slate-500">{t('pinLocationOnMap') || 'Pin location on map'}</span>
                  <button
                    type="button"
                    onClick={detectLocation}
                    disabled={detectingLocation}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    {detectingLocation ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crosshair className="h-3.5 w-3.5" />}
                    {t('autoDetect') || 'Auto-detect'}
                  </button>
                </div>
                <div className="h-[400px] w-full rounded-xl overflow-hidden border border-slate-200">
                  <LocationPicker
                    latitude={form.latitude}
                    longitude={form.longitude}
                    onChange={(lat, lng) => setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))}
                  />
                </div>
                {form.latitude == null && fieldErrors.latitude && (
                  <p className="text-xs text-rose-500 mt-2">{fieldErrors.latitude}</p>
                )}
                <div className="mt-3 flex gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                    {t('latitude')}: {form.latitude != null ? Number(form.latitude).toFixed(6) : '—'}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                    {t('longitude')}: {form.longitude != null ? Number(form.longitude).toFixed(6) : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Connection Info */}
        {step === 'connection' && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('connectionDetails')}</h2>
              <p className="text-xs text-slate-500">{t('connectionDetails')}</p>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={formLbl}>{t('connectionType')}{req}</label>
                  <select required value={form.connection_type} onChange={s('connection_type')} className={`${(touched.connection_type && fieldErrors.connection_type) ? formInpErr : formInp} cursor-pointer`}>
                    <option value="">{t('selectOption')}</option>
                    <option value="domestic">{t('domestic')}</option>
                    <option value="commercial">{t('commercial')}</option>
                    <option value="institutional">{t('institutional')}</option>
                    <option value="industrial">{t('industrial')}</option>
                  </select>
                  {touched.connection_type && fieldErrors.connection_type && <p className="text-xs text-rose-500 mt-1">{fieldErrors.connection_type}</p>}
                </div>
                <div>
                  <label className={formLbl}>{t('connectionDate')}{req}</label>
                  <input type="date" required max={new Date().toISOString().split('T')[0]} value={form.connection_date} onChange={s('connection_date')} className={(touched.connection_date && fieldErrors.connection_date) ? formInpErr : formInp} />
                  {touched.connection_date && fieldErrors.connection_date && <p className="text-xs text-rose-500 mt-1">{fieldErrors.connection_date}</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Documents */}
        {step === 'documents' && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">{t('upload')} {t('documents')}</h2>
              <p className="text-xs text-slate-500">{t('verification')}</p>
            </div>
            <div className="p-5 space-y-4">
              {existingDocs.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-500">{t('documents')}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {existingDocs.map((doc) => (
                      <a
                        key={doc.id}
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3 transition hover:bg-slate-100"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Download className="h-4 w-4 shrink-0 text-sky-500" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 capitalize">{doc.document_type}</p>
                            <p className="truncate text-xs text-slate-400">{doc.original_name}</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">{t('view')}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className={formLbl}>{t('addDocument')}</label>
                <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className={`${formInp} cursor-pointer`}>
                  <option value="">{t('selectDocumentType')}</option>
                  {docTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 cursor-pointer hover:border-blue-500 transition"
              >
                <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" onChange={handleDocUpload} />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Upload size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t('clickToUpload')}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{t('uploadDocumentsDesc')}</p>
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
                          <X size={14} /> {t('delete')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <button
            type="button"
            onClick={stepIndex === 0 ? () => navigate('/consumers') : goPrev}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition inline-flex items-center gap-1.5"
          >
            <ChevronLeft className="h-4 w-4" />
            {stepIndex === 0 ? t('cancel') : t('previous')}
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">
              {t('page')} {stepIndex + 1} {t('of')} {STEPS.length}
            </span>
          </div>
          {stepIndex < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                goNext(e)
              }}
              disabled={!hasStepValues()}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-40 inline-flex items-center gap-1.5"
            >
              {t('next')}
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="submit" disabled={submitting} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50 inline-flex items-center gap-2">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isEdit ? `${t('update')} ${t('consumer')}` : `${t('register')} ${t('consumer')}`}
            </button>
          )}
        </div>
      </form>
    </FormPageLayout>
  )
}