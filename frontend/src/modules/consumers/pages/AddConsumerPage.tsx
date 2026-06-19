import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Download, Upload, X, Camera, Loader2, MapPin } from 'lucide-react'
import {
  FormActions,
  FormPageLayout,
  FormSection,
  formBtnPrimary,
  formBtnSecondary,
  formGrid,
  formInp,
  formLbl,
} from '@/components/admin'
import { LocationFields } from '@/components/shared'
import { createConsumer, updateConsumer, fetchConsumer } from '../services/consumerService'
import LocationPicker from '@/components/map/LocationPicker'
import type { ConsumerDocument } from '@/types'

type DocItem = { type: string; file: File }

const docTypes = ['Citizenship', 'NID', 'Passport', 'Driver License', 'Other']
const req = <span className="text-rose-500"> *</span>

export default function AddConsumerPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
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

  const [form, setForm] = useState({
    name: '',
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

  useEffect(() => {
    if (!id) return
    fetchConsumer(Number(id))
      .then((c) => {
        setForm({
          name: c.name ?? '',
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
          latitude: c.latitude ?? null,
          longitude: c.longitude ?? null,
        })
        if (c.profile_photo) setPhotoPreview(c.profile_photo)
        if (c.documents) setExistingDocs(c.documents)
      })
      .catch(() => navigate('/consumers'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const handleLocationChange = (vals: {
    province_id: number | null
    district_id: number | null
    palika_id: number | null
    ward_id: number | null
    area_name?: string | null
  }) => {
    setForm((prev) => ({ ...prev, ...vals, area_name: vals.area_name ?? '' }))
  }

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedDocType) {
      alert('Please select a document type first')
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

  const handleReset = () => {
    setForm({
      name: '', phone: '', email: '', citizenship_number: '',
      province_id: null, district_id: null, palika_id: null, ward_id: null, area_name: '',
      address: '', connection_type: '', connection_date: '',
      latitude: null, longitude: null,
    })
    setDocuments([])
    setSelectedDocType('')
    setPhotoPreview(null)
    setPhotoFile(null)
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.province_id || !form.district_id || !form.palika_id || !form.ward_id || !form.connection_type || !form.connection_date) {
      alert('Please complete all required fields before submitting.')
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
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to save consumer'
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
      title={isEdit ? 'Edit Consumer' : 'Register New Consumer'}
      description={isEdit ? 'Update consumer information.' : 'Complete the consumer registration in separate sections.'}
      backTo="/consumers"
      maxWidth="6xl"
      success={{ show: showSuccess, message: isEdit ? 'Consumer updated successfully' : 'Consumer registered successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow="Personal details" title="Consumer information" accent="blue">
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
                  Upload a clear profile photo for identification. Accepted formats: JPG, PNG, GIF. Max 5MB.
                </p>
              </div>
            </div>
            <div>
              <label className={formLbl}>Full Name{req}</label>
              <input required value={form.name} onChange={set('name')} placeholder="Enter full name" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Mobile Number{req}</label>
              <input required value={form.phone} onChange={set('phone')} placeholder="Enter mobile number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Email Address</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="Enter email" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Citizenship / ID Number</label>
              <input value={form.citizenship_number} onChange={set('citizenship_number')} placeholder="Enter ID number" className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Address details" title="Permanent address" accent="emerald">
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
            <label className={formLbl}>Street Address{req}</label>
            <input required value={form.address} onChange={set('address')} placeholder="Enter street address" className={formInp} />
          </div>
        </FormSection>

        <FormSection eyebrow="Connection" title="Service information" accent="amber">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Connection Type{req}</label>
              <select required value={form.connection_type} onChange={set('connection_type')} className={`${formInp} cursor-pointer`}>
                <option value="">Select connection type</option>
                <option value="domestic">Domestic</option>
                <option value="commercial">Commercial</option>
                <option value="institutional">Institutional</option>
                <option value="industrial">Industrial</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>Connection Date{req}</label>
              <input type="date" required value={form.connection_date} onChange={set('connection_date')} className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Map location" title="Set consumer location" accent="violet">
          <p className="mb-3 text-xs text-slate-500">Click on the map to set the consumer's location.</p>
          <LocationPicker
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={(lat, lng) => setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))}
          />
          <div className="mt-3 flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-blue-500" />
              Lat: {form.latitude?.toFixed(6) ?? '—'}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-blue-500" />
              Lng: {form.longitude?.toFixed(6) ?? '—'}
            </span>
          </div>
        </FormSection>

        <FormSection eyebrow="Upload documents" title="Required attachments" accent="blue">
          {existingDocs.length > 0 && (
            <div className="mb-5">
              <p className="mb-2 text-xs font-semibold text-slate-500">Existing Documents</p>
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
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
                      View
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
          <div className="mb-4">
            <label className={formLbl}>Add New Document</label>
            <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className={`${formInp} cursor-pointer`}>
              <option value="">Select document type</option>
              {docTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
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
            <button type="button" onClick={() => navigate('/consumers')} className={formBtnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className={formBtnPrimary}>
              {submitting ? <Loader2 className="inline h-4 w-4 animate-spin mr-1" /> : null}
              {isEdit ? 'Update Consumer' : 'Register Consumer'}
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
