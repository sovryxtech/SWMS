import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, User, MapPin, Plug, FileText, CheckCircle2, ChevronRight, Loader2, Droplets, Camera, Download, Upload, X, Crosshair } from 'lucide-react'
import { LocationFields } from '@/components/shared'
import LocationPicker from '@/components/map/LocationPicker'
import api from '@/api/client'
import { endpoints } from '@/services/endpoints'
import type { ConsumerDocument } from '@/types'
import { useT } from '@/i18n'

type DocItem = { type: string; file: File }

export default function ConsumerRegisterFormPage() {
  const t = useT() as any;
  const navigate = useNavigate()
  const photoInputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const docTypes = [
    t('citizenship') || 'Citizenship',
    t('nid') || 'NID',
    t('passport') || 'Passport',
    t('driverLicense') || 'Driver License',
    t('other') || 'Other'
  ]
  
  const STEPS = [
    { label: t('personalDetails') || 'Personal Details', icon: User },
    { label: t('addressLocation') || 'Address & Location', icon: MapPin },
    { label: t('connectionInfo') || 'Connection Info', icon: Plug },
    { label: t('documents') || 'Documents', icon: FileText },
  ]

  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [selectedDocType, setSelectedDocType] = useState('')
  const [documents, setDocuments] = useState<DocItem[]>([])
  const [existingDocs] = useState<ConsumerDocument[]>([])
  const [detectingLocation, setDetectingLocation] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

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
        if (!value?.trim()) return 'Email is required'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
        return ''
      case 'citizenship_number':
        if (!value?.trim()) return 'Citizenship / ID number is required'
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
      ;['name', 'father_name', 'phone', 'email', 'citizenship_number'].forEach((k) => {
        const err = validateField(k, (form as any)[k])
        if (err) errors[k] = err
      })
      if (!photoFile) errors.photo = 'Profile photo is required'
    }
    if (stepIdx === 1) {
      ;['address'].forEach((k) => {
        const err = validateField(k, (form as any)[k])
        if (err) errors[k] = err
      })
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
    if (stepIdx === 3 && !documents.some((document) => document.type === 'Citizenship')) {
      errors.documents = 'Citizenship document is required'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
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

  const s = (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const val = key === 'citizenship_number'
        ? e.target.value.replace(/\D/g, '').slice(0, 50)
        : e.target.value
      setForm((prev) => ({ ...prev, [key]: val }))
      setTouched((prev) => ({ ...prev, [key]: true }))
      const err = validateField(key, val)
      setFieldErrors((prev) => {
        if (err) return { ...prev, [key]: err }
        const next = { ...prev }
        delete next[key]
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
  }

  const handleSubmit = async () => {
    setSubmitError('')
    if (!photoFile || !documents.some((document) => document.type === 'Citizenship')) {
      setSubmitError('Profile photo and citizenship document are required.')
      return
    }
    setSubmitting(true)
    try {
      const consumerData = form
      const payload: Record<string, unknown> = {
        ...consumerData,
        connection_status: 'pending',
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
        await api.post(endpoints.registerConsumer, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      } else {
        await api.post(endpoints.registerConsumer, payload)
      }
      setSubmitted(true)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? t('registrationFailed') ?? 'Registration failed. Please try again.'
      setSubmitError(msg)
    }
    setSubmitting(false)
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      setTouched((p) => ({ ...p, photo: true }))
      setFieldErrors((p) => { const n = { ...p }; delete n.photo; return n })
      const reader = new FileReader()
      reader.onloadend = () => setPhotoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
    e.currentTarget.value = ''
  }

  const removePhoto = () => {
    setPhotoPreview(null)
    setPhotoFile(null)
    setTouched((p) => ({ ...p, photo: true }))
    setFieldErrors((p) => ({ ...p, photo: 'Profile photo is required' }))
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedDocType) {
      alert(t('selectDocFirst') ?? 'Please select a document type first')
      e.currentTarget.value = ''
      return
    }
    const files = Array.from(e.target.files ?? []).map((f) => ({ type: selectedDocType, file: f }))
    setDocuments((prev) => [...prev, ...files])
    e.currentTarget.value = ''
  }

  const removeDoc = (index: number) => setDocuments((prev) => prev.filter((_, idx) => idx !== index))

  const canNext = () => {
    const stepErrors = (() => {
      if (step === 0) return !!(form.name && form.father_name && form.phone && form.email && form.citizenship_number && photoFile)
      if (step === 1) return !!(form.province_id && form.district_id && form.palika_id && form.ward_id && form.address && form.latitude != null && form.longitude != null && form.area_name?.trim())
      if (step === 2) return !!(form.connection_type && form.connection_date)
      return documents.some((document) => document.type === 'Citizenship')
    })()
    const hasErrors = ['name', 'father_name', 'phone', 'email', 'citizenship_number', 'photo', 'address', 'area_name', 'connection_type', 'connection_date']
      .some((k) => fieldErrors[k]) || !!fieldErrors.documents
    return stepErrors && !hasErrors
  }

  const inpClass = "w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none bg-white font-inherit box-border focus:border-blue-500 transition-colors"
  const inpErrClass = "w-full px-3.5 py-2.5 rounded-xl border border-rose-300 text-sm outline-none bg-rose-50 font-inherit box-border focus:border-rose-500 transition-colors"
  const lblClass = "text-xs font-semibold text-slate-700 block mb-1"
  const req = <span className="text-rose-500"> *</span>
  const err = (key: string) => touched[key] && fieldErrors[key] ? <p className="text-[11px] text-rose-500 mt-1 font-medium">{fieldErrors[key]}</p> : null

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <div className="w-full h-14 bg-blue-600 flex-shrink-0 flex items-center justify-between px-4 sm:px-6">
        <button
          onClick={() => navigate('/consumer/register')}
          className="flex items-center gap-2 bg-none border-none text-white text-sm font-semibold cursor-pointer font-inherit"
        >
          <ArrowLeft size={16} />
          {t('registration') || 'Registration'}
        </button>
        <div className="flex items-center gap-2.5">
          <div className="w-px h-7 bg-white/25" />
          <div className="w-8 h-8 rounded-xl bg-white/18 flex items-center justify-center">
            <Droplets size={18} className="text-white" />
          </div>
          <span className="text-white text-xs font-semibold">SWMS</span>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 px-4 pt-6 pb-2 overflow-x-auto">
        {STEPS.map(({ label, icon: Icon }, idx) => {
          const isActive = idx === step
          const isDone = step > idx
          return (
            <div key={label} className="flex items-center gap-2 sm:gap-3 shrink-0">
              {idx > 0 && (
                <div className={`w-6 sm:w-10 h-0.5 rounded-sm ${isDone || step >= idx ? 'bg-blue-600' : 'bg-slate-200'}`} />
              )}
              <div
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDone
                      ? 'bg-blue-50 text-blue-600'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isDone ? <CheckCircle2 size={14} className="shrink-0 sm:hidden" /> : null}
                {isDone ? <CheckCircle2 size={16} className="shrink-0 hidden sm:block" /> : <Icon size={14} className="shrink-0 sm:hidden" />}
                {isDone ? null : <Icon size={16} className="shrink-0 hidden sm:block" />}
                <span className="hidden sm:inline">{label}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Form content */}
      <div className="flex-1 w-full px-4 sm:px-6 py-6 sm:py-8 box-border">
        <form noValidate onKeyDown={(e) => { if (e.key === 'Enter' && step < 3) e.preventDefault(); }} className="flex flex-col gap-5 max-w-2xl mx-auto">
          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {submitError}
            </div>
          )}

          {submitted && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
                <CheckCircle2 size={40} className="text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{t('registrationSubmitted') || 'Registration Submitted!'}</h2>
              <p className="text-slate-500 max-w-md mb-8">
                {t('registrationSubmittedDesc') || 'Your registration has been received and is pending admin verification. You will be notified once your account is approved.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/consumer/login')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors cursor-pointer border-none font-inherit"
              >
                {t('goToLogin') || 'Go to Login'}
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          {!submitted && (<>
          {/* Step 1: Personal Details */}
          {step === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
                <p className="text-[11px] font-bold tracking-[0.24em] text-slate-400 uppercase m-0">{t('stepLabel1Of4') || 'Step 1 of 4'}</p>
                <h2 className="text-lg font-bold text-slate-900 mt-1.5">{t('personalDetails') || 'Personal Details'}</h2>
              </div>
              <div className="p-4 sm:p-6 flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  <div className="flex flex-row sm:flex-col items-center gap-3 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-dashed bg-slate-50 flex items-center justify-center cursor-pointer overflow-hidden hover:border-blue-500 transition-colors shrink-0 ${fieldErrors.photo && touched.photo ? 'border-rose-300 bg-rose-50' : 'border-slate-300'}`}
                    >
                      <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                      {photoPreview ? (
                        <img src={photoPreview} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Camera size={22} className="text-slate-400" />
                      )}
                    </button>
                    <span className="text-[11px] font-semibold text-slate-700">{t('photo') || 'Photo'}{req}</span>
                    {photoPreview && (
                      <button type="button" onClick={removePhoto} className="text-xs font-semibold text-rose-500 flex items-center gap-1 bg-none border-none cursor-pointer">
                        <X size={12} /> {t('remove') || 'Remove'}
                      </button>
                    )}
                    {err('photo')}
                  </div>
                  <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={lblClass}>{t('fullName') || 'Full Name'}{req}</label>
                      <input required value={form.name} onChange={s('name')} onBlur={() => setTouched((p) => ({ ...p, name: true }))} placeholder={t('enterFullName') || "Enter full name"} className={fieldErrors.name && touched.name ? inpErrClass : inpClass} />
                      {err('name')}
                    </div>
                    <div className="sm:col-span-2">
                      <label className={lblClass}>{t('fatherName') || "Father's Name"}{req}</label>
                      <input required value={form.father_name} onChange={s('father_name')} onBlur={() => setTouched((p) => ({ ...p, father_name: true }))} placeholder={"Enter father's name"} className={fieldErrors.father_name && touched.father_name ? inpErrClass : inpClass} />
                      {err('father_name')}
                    </div>
                    <div>
                      <label className={lblClass}>{t('phoneNumber') || 'Phone Number'}{req}</label>
                      <input required value={form.phone} onChange={s('phone')} onBlur={() => setTouched((p) => ({ ...p, phone: true }))} placeholder={t('enterPhoneNumber') || "Enter phone number"} className={fieldErrors.phone && touched.phone ? inpErrClass : inpClass} inputMode="numeric" />
                      {err('phone')}
                    </div>
                    <div>
                      <label className={lblClass}>{t('emailAddress') || 'Email Address'}{req}</label>
                      <input required type="email" value={form.email} onChange={s('email')} onBlur={() => setTouched((p) => ({ ...p, email: true }))} placeholder={t('enterEmailAddress') || "Enter email address"} className={fieldErrors.email && touched.email ? inpErrClass : inpClass} />
                      {err('email')}
                    </div>
                    <div>
                      <label className={lblClass}>{t('citizenshipNumber') || 'Citizenship / ID Number'}{req}</label>
                      <input required inputMode="numeric" maxLength={50} value={form.citizenship_number} onChange={s('citizenship_number')} onBlur={() => setTouched((p) => ({ ...p, citizenship_number: true }))} placeholder={"Enter citizenship / ID number"} className={fieldErrors.citizenship_number && touched.citizenship_number ? inpErrClass : inpClass} />
                      {err('citizenship_number')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Address & Location */}
          {step === 1 && (
            <div className="flex flex-col gap-5">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <p className="text-[11px] font-bold tracking-[0.24em] text-slate-400 uppercase m-0">{t('stepLabel2Of4') || 'Step 2 of 4'}</p>
                  <h2 className="text-lg font-bold text-slate-900 mt-1.5">{t('addressDetails') || 'Address Details'}</h2>
                </div>
                <div className="p-4 sm:p-6">
                  <LocationFields
                    provinceId={form.province_id}
                    districtId={form.district_id}
                    palikaId={form.palika_id}
                    wardId={form.ward_id}
                    areaName={form.area_name}
                    onChange={handleLocationChange}
                    showArea={true}
                  />
                  <div className="mt-4">
                    <label className={lblClass}>{t('streetAddress') || 'Street Address'}{req}</label>
                    <input required value={form.address} onChange={s('address')} onBlur={() => setTouched((p) => ({ ...p, address: true }))} placeholder={t('enterStreetAddress') || "Enter street address"} className={fieldErrors.address && touched.address ? inpErrClass : inpClass} />
                    {err('address')}
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <p className="text-[11px] font-bold tracking-[0.24em] text-slate-400 uppercase m-0">{t('mapLocation') || 'Map Location'}</p>
                  <h2 className="text-lg font-bold text-slate-900 mt-1.5">{t('setYourLocation') || 'Set your location'}</h2>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="h-64 sm:h-[350px] rounded-xl overflow-hidden border border-slate-200">
                    <LocationPicker
                      latitude={form.latitude}
                      longitude={form.longitude}
                      onChange={(lat, lng) => setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))}
                    />
                  </div>
                  <button type="button" onClick={detectLocation} disabled={detectingLocation}
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition disabled:opacity-60 cursor-pointer border-none font-inherit">
                    {detectingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />}
                    {detectingLocation ? (t('detectingLocation') || 'Detecting location...') : (t('autoDetectLocation') || 'Auto-detect my location')}
                  </button>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} className="text-blue-500" />
                      Lat: {form.latitude?.toFixed(6) ?? '—'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} className="text-blue-500" />
                      Lng: {form.longitude?.toFixed(6) ?? '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Connection Info */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
                <p className="text-[11px] font-bold tracking-[0.24em] text-slate-400 uppercase m-0">{t('stepLabel3Of4') || 'Step 3 of 4'}</p>
                <h2 className="text-lg font-bold text-slate-900 mt-1.5">{t('connectionDetails') || 'Connection Information'}</h2>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={lblClass}>{t('connectionType') || 'Connection Type'}{req}</label>
                    <select required value={form.connection_type} onChange={s('connection_type')} onBlur={() => setTouched((p) => ({ ...p, connection_type: true }))} className={`${fieldErrors.connection_type && touched.connection_type ? inpErrClass : inpClass} cursor-pointer`}>
                      <option value="">{t('selectConnectionType') || 'Select connection type'}</option>
                      <option value="domestic">{t('domestic') || 'Domestic'}</option>
                      <option value="commercial">{t('commercial') || 'Commercial'}</option>
                      <option value="institutional">{t('institutional') || 'Institutional'}</option>
                      <option value="industrial">{t('industrial') || 'Industrial'}</option>
                    </select>
                    {err('connection_type')}
                  </div>
                  <div>
                    <label className={lblClass}>{t('connectionDate') || 'Connection Date'}{req}</label>
                    <input type="date" required value={form.connection_date} onChange={s('connection_date')} onBlur={() => setTouched((p) => ({ ...p, connection_date: true }))} className={fieldErrors.connection_date && touched.connection_date ? inpErrClass : inpClass} />
                    {err('connection_date')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Documents */}
          {step === 3 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
                <p className="text-[11px] font-bold tracking-[0.24em] text-slate-400 uppercase m-0">{t('stepLabel4Of4') || 'Step 4 of 4'}</p>
                <h2 className="text-lg font-bold text-slate-900 mt-1.5">{t('uploadDocuments') || 'Upload Documents'}</h2>
              </div>
              <div className="p-4 sm:p-6 space-y-4">
                {existingDocs.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-slate-500">{t('existingDocuments') || 'Existing Documents'}</p>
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
                          <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">{t('view') || 'View'}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <label className={lblClass}>{t('addNewDocument') || 'Add New Document'}</label>
                  <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className={`${inpClass} cursor-pointer`}>
                    <option value="">{t('selectDocumentType') || 'Select document type'}</option>
                    <option value="Citizenship">{t('citizenship') || 'Citizenship'}</option>
                    <option value="NID">{t('nid') || 'NID'}</option>
                    <option value="Passport">{t('passport') || 'Passport'}</option>
                    <option value="Driver License">{t('driverLicense') || 'Driver License'}</option>
                    <option value="Other">{t('other') || 'Other'}</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 cursor-pointer hover:border-blue-500 transition-colors text-left"
                >
                  <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" onChange={handleDocUpload} />
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                      <Upload size={18} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t('clickToUpload') || 'Click to upload or drag files here'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{t('pdfJpgPngDoc') || 'PDF, JPG, PNG, DOC. Max 5MB per file.'}</p>
                    </div>
                  </div>
                  {documents.length > 0 && (
                    <div className="mt-4 flex flex-col gap-2.5">
                      {documents.map((document, index) => (
                        <div key={index} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{document.file.name}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{document.type}</p>
                          </div>
                          <button type="button" onClick={() => removeDoc(index)} className="ml-3 flex items-center gap-1 text-xs font-semibold text-rose-500 bg-none border-none cursor-pointer shrink-0">
                            <X size={14} /> {t('remove') || 'Remove'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between py-4">
            <button
              type="button"
              onClick={() => step === 0 ? navigate('/consumer/register') : setStep(step - 1)}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer font-inherit"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">{step === 0 ? t('back') || 'Back' : t('previous') || 'Previous'}</span>
              <span className="sm:hidden">{step === 0 ? t('back') || 'Back' : t('prev') || 'Prev'}</span>
            </button>
            <span className="text-xs text-slate-400 font-medium">
              {t('stepCount', { current: step + 1, total: STEPS.length }) || `Step ${step + 1} of ${STEPS.length}`}
            </span>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  const allTouched: Record<string, boolean> = {}
                  const fields = step === 0 ? ['name', 'father_name', 'phone', 'email', 'citizenship_number', 'photo'] : step === 1 ? ['address', 'area_name'] : ['connection_type', 'connection_date']
                  fields.forEach((k) => { allTouched[k] = true })
                  setTouched((p) => ({ ...p, ...allTouched }))
                  if (validateStep(step)) setStep(step + 1)
                }}
                className={`inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 rounded-xl border-none text-sm font-bold text-white transition-colors font-inherit ${
                  canNext() ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer' : 'bg-slate-300 cursor-default'
                }`}
              >
                <span className="hidden sm:inline">{t('next') || 'Next'}</span>
                <span className="sm:hidden">{t('next') || 'Next'}</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !canNext()}
                className={`inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 rounded-xl border-none text-sm font-bold text-white transition-colors font-inherit ${
                  canNext() ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer' : 'bg-slate-300 cursor-default'
                }`}
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                {t('submitForVerification') || 'Submit for Verification'}
                <ChevronRight size={16} />
              </button>
            )}
          </div>

          <p className="text-center text-sm text-slate-400 m-0">
            {t('alreadyRegisteredQuestion') || 'Already registered?'}{' '}
            <button
              type="button"
              onClick={() => navigate('/consumer/login')}
              className="bg-none border-none text-blue-600 font-semibold cursor-pointer text-sm font-inherit hover:text-blue-700"
            >
              {t('signIn') || 'Sign in'}
            </button>
          </p>
          </>)}
        </form>
      </div>

      <div className="text-center text-[11px] text-slate-300 px-6 py-4 flex-shrink-0">
        &copy; 2026 Sovryxtech Company. All rights reserved.
      </div>
    </div>
  )
}