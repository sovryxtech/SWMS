import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, X, Camera } from 'lucide-react'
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

type DocItem = { type: string; file: File }

const docTypes = ['Citizenship', 'NID', 'Passport', 'Driver License', 'Other']
const req = <span className="text-rose-500"> *</span>

export default function AddConsumerPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [selectedDocType, setSelectedDocType] = useState('')
  const [documents, setDocuments] = useState<DocItem[]>([])
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const [form, setForm] = useState({
    consumerId: '',
    fullName: '',
    fatherName: '',
    grandfatherName: '',
    dob: '',
    gender: '',
    mobile: '',
    email: '',
    citizenshipId: '',
    province: '',
    district: '',
    municipality: '',
    ward: '',
    streetAddress: '',
    houseNumber: '',
    meterNumber: '',
    connectionType: '',
    registrationDate: '',
    wardArea: '',
    propertyType: '',
    landArea: '',
    floors: '',
    expectedUsage: '',
  })

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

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
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
    e.currentTarget.value = ''
  }

  const removePhoto = () => {
    setPhotoPreview(null)
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  const handleReset = () => {
    setForm({
      consumerId: '',
      fullName: '',
      fatherName: '',
      grandfatherName: '',
      dob: '',
      gender: '',
      mobile: '',
      email: '',
      citizenshipId: '',
      province: '',
      district: '',
      municipality: '',
      ward: '',
      streetAddress: '',
      houseNumber: '',
      meterNumber: '',
      connectionType: '',
      registrationDate: '',
      wardArea: '',
      propertyType: '',
      landArea: '',
      floors: '',
      expectedUsage: '',
    })
    setDocuments([])
    setSelectedDocType('')
    setPhotoPreview(null)
    if (photoInputRef.current) photoInputRef.current.value = ''
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.fullName || !form.mobile || !form.province || !form.district || !form.municipality || !form.ward || !form.streetAddress || !form.meterNumber || !form.connectionType || !form.registrationDate || !form.wardArea) {
      alert('Please complete all required fields before submitting.')
      return
    }

    if (!documents.length) {
      alert('Please upload at least one document')
      return
    }

    setShowSuccess(true)
    setTimeout(() => navigate('/consumers'), 1400)
  }

  return (
    <FormPageLayout
      title="Register New Consumer"
      description="Complete the consumer registration in separate sections."
      backTo="/consumers"
      maxWidth="6xl"
      success={{ show: showSuccess, message: 'Consumer registered successfully', tone: 'emerald' }}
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
              <label className={formLbl}>Consumer ID</label>
              <input name="consumerId" value={form.consumerId} onChange={set('consumerId')} placeholder="Enter consumer ID" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Citizenship / ID Number</label>
              <input name="citizenshipId" value={form.citizenshipId} onChange={set('citizenshipId')} placeholder="Enter ID number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Full Name{req}</label>
              <input name="fullName" required value={form.fullName} onChange={set('fullName')} placeholder="Enter full name" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Mobile Number{req}</label>
              <input name="mobile" required value={form.mobile} onChange={set('mobile')} placeholder="Enter mobile number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Email Address</label>
              <input name="email" type="email" value={form.email} onChange={set('email')} placeholder="Enter email" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Date of Birth</label>
              <input name="dob" type="date" value={form.dob} onChange={set('dob')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Father&apos;s Name</label>
              <input name="fatherName" value={form.fatherName} onChange={set('fatherName')} placeholder="Enter father's name" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Grandfather&apos;s Name</label>
              <input name="grandfatherName" value={form.grandfatherName} onChange={set('grandfatherName')} placeholder="Enter grandfather's name" className={formInp} />
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Gender</label>
              <select name="gender" value={form.gender} onChange={set('gender')} className={`${formInp} cursor-pointer`}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Address details" title="Permanent address" accent="emerald">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Province{req}</label>
              <input name="province" required value={form.province} onChange={set('province')} placeholder="Enter province" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>District{req}</label>
              <input name="district" required value={form.district} onChange={set('district')} placeholder="Enter district" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Municipality{req}</label>
              <input name="municipality" required value={form.municipality} onChange={set('municipality')} placeholder="Enter municipality" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Ward No.{req}</label>
              <input name="ward" required value={form.ward} onChange={set('ward')} placeholder="Enter ward number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Street Address{req}</label>
              <input name="streetAddress" required value={form.streetAddress} onChange={set('streetAddress')} placeholder="Enter street address" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>House Number</label>
              <input name="houseNumber" value={form.houseNumber} onChange={set('houseNumber')} placeholder="Enter house number" className={formInp} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Connection & property" title="Service information" accent="amber">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Meter Number{req}</label>
              <input name="meterNumber" required value={form.meterNumber} onChange={set('meterNumber')} placeholder="Enter meter number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Connection Type{req}</label>
              <select name="connectionType" required value={form.connectionType} onChange={set('connectionType')} className={`${formInp} cursor-pointer`}>
                <option value="">Select connection type</option>
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
                <option value="Institutional">Institutional</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>Registration Date{req}</label>
              <input name="registrationDate" type="date" required value={form.registrationDate} onChange={set('registrationDate')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Ward / Area{req}</label>
              <input name="wardArea" required value={form.wardArea} onChange={set('wardArea')} placeholder="Enter ward or area" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Property Type</label>
              <select name="propertyType" value={form.propertyType} onChange={set('propertyType')} className={`${formInp} cursor-pointer`}>
                <option value="">Select property type</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>Land Area</label>
              <input name="landArea" value={form.landArea} onChange={set('landArea')} placeholder="Enter land area" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Number of Floors</label>
              <select name="floors" value={form.floors} onChange={set('floors')} className={`${formInp} cursor-pointer`}>
                <option value="">Select floors</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5+">5+</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Expected Water Usage</label>
              <select name="expectedUsage" value={form.expectedUsage} onChange={set('expectedUsage')} className={`${formInp} cursor-pointer`}>
                <option value="">Select usage estimate</option>
                <option value="Low (< 10 units)">Low (&lt; 10 units)</option>
                <option value="Medium (10–20 units)">Medium (10–20 units)</option>
                <option value="High (> 20 units)">High (&gt; 20 units)</option>
              </select>
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Upload documents" title="Required attachments" accent="blue">
          <div className="mb-4">
            <label className={formLbl}>Document Type</label>
            <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className={`${formInp} cursor-pointer`}>
              <option value="">Select document type</option>
              {docTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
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
                    <button
                      type="button"
                      onClick={() => removeDoc(index)}
                      className="ml-3 flex items-center gap-1 text-xs font-semibold text-rose-500 shrink-0"
                    >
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
            <button type="submit" className={formBtnPrimary}>
              Register Consumer
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
