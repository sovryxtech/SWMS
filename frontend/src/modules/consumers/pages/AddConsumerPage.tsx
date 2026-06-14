import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Upload, CheckCircle2, X } from 'lucide-react'

type DocItem = { type: string; file: File }

type ConsumerForm = {
  consumerId: string
  profilePhoto?: File | null
  fullName: string
  address: string
  contactNumber: string
  meterNumber: string
  connectionType: string
  citizenshipId: string
  registrationDate: string
  wardArea: string
  document: DocItem[]
}

const docTypes = ['Citizenship', 'NID', 'Passport', 'Driver License', 'Other']

export default function AddConsumerPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [selectedDocType, setSelectedDocType] = useState('')

  const [formData, setFormData] = useState<ConsumerForm>({
    consumerId: '',
    profilePhoto: null,
    fullName: '',
    address: '',
    contactNumber: '',
    meterNumber: '',
    connectionType: '',
    citizenshipId: '',
    registrationDate: '',
    wardArea: '',
    document: [],
  })

  const [photoPreview, setPhotoPreview] = useState<string>('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((p) => ({ ...p, [name]: value } as any))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedDocType) {
      alert('Please select a document type before uploading')
      if (e.currentTarget) e.currentTarget.value = ''
      return
    }
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).map((f) => ({ type: selectedDocType, file: f }))
      setFormData((p) => ({ ...p, document: [...p.document, ...files] }))
      if (e.currentTarget) e.currentTarget.value = ''
    }
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0]
      setFormData((p) => ({ ...p, profilePhoto: f } as any))
      if (f.type.startsWith('image/')) {
        const url = URL.createObjectURL(f)
        setPhotoPreview(url)
      } else {
        setPhotoPreview('')
      }
    }
  }

  const removeFile = (idx: number) => {
    setFormData((p) => ({ ...p, document: p.document.filter((_, i) => i !== idx) }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.document || formData.document.length === 0) {
      alert('Please upload at least one document')
      return
    }
    setShowSuccess(true)
    setTimeout(() => navigate('/consumers'), 1200)
  }

  const handleReset = () => {
    setFormData({
      consumerId: '',
      profilePhoto: null,
      fullName: '',
      address: '',
      contactNumber: '',
      meterNumber: '',
      connectionType: '',
      citizenshipId: '',
      registrationDate: '',
      wardArea: '',
      document: [],
    })
    setSelectedDocType('')
    setPhotoPreview('')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-4 px-6 py-4">
          <button
            type="button"
            onClick={() => navigate('/consumers')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Register New Consumer</h1>
            <p className="mt-0.5 text-sm text-slate-500">Fill in the details below to add a new consumer to the system</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="w-full">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="mb-8 pb-8 border-b border-slate-100">
                <div className="grid grid-cols-2 gap-6 items-start">
                  <div className="w-full">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Profile Photo</label>
                    <div className="flex items-center gap-2">
                      <div className="h-16 w-16 overflow-hidden rounded-full border border-slate-200 bg-slate-50">
                        {photoPreview ? (
                          <img src={photoPreview} alt="preview" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">No photo</div>
                        )}
                      </div>
                      <input id="profilePhoto" type="file" accept="image/*" onChange={handlePhotoChange} className="text-sm" />
                    </div>
                  </div>

                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Consumer ID</label>
                    <input name="consumerId" value={formData.consumerId} onChange={handleChange} required placeholder="Enter consumer ID" className="w-full rounded-lg border border-slate-200 bg-white pl-3 pr-4 py-2.5 text-sm text-slate-600 font-medium" />
                    <p className="mt-1.5 text-xs text-slate-500">Please provide a unique Consumer ID</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Full Name <span className="text-rose-500">*</span></label>
                    <input name="fullName" value={formData.fullName} onChange={handleChange} required className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Contact Number <span className="text-rose-500">*</span></label>
                    <input name="contactNumber" value={formData.contactNumber} onChange={handleChange} required className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Address <span className="text-rose-500">*</span></label>
                  <input name="address" value={formData.address} onChange={handleChange} required className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Meter Number <span className="text-rose-500">*</span></label>
                    <input name="meterNumber" value={formData.meterNumber} onChange={handleChange} required className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Connection Type <span className="text-rose-500">*</span></label>
                    <select name="connectionType" value={formData.connectionType} onChange={handleChange} required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                      <option value="">Select type</option>
                      <option value="Domestic">Domestic</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Institutional">Institutional</option>
                      <option value="Industrial">Industrial</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Citizenship/ID Number</label>
                    <input name="citizenshipId" value={formData.citizenshipId} onChange={handleChange} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">Registration Date <span className="text-rose-500">*</span></label>
                    <input name="registrationDate" value={formData.registrationDate} onChange={handleChange} type="date" required className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Ward/Area <span className="text-rose-500">*</span></label>
                  <input name="wardArea" value={formData.wardArea} onChange={handleChange} required className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Document <span className="text-rose-500">*</span></label>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Document Type</label>
                      <select value={selectedDocType} onChange={(e) => setSelectedDocType(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
                        <option value="">Select document type</option>
                        {docTypes.map((dt) => (
                          <option key={dt} value={dt}>{dt}</option>
                        ))}
                      </select>
                    </div>

                    <div className="relative">
                      <input type="file" multiple onChange={handleFileChange} className="absolute inset-0 h-full w-full opacity-0 cursor-pointer" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                      <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4">
                        <div className="flex items-center gap-3">
                          <Upload className="h-5 w-5 text-slate-400" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-700">{formData.document.length > 0 ? `${formData.document.length} file(s) selected` : 'Click to upload or drag and drop'}</p>
                            <p className="text-xs text-slate-500">PDF, JPG, PNG, DOC (Max 5MB each)</p>
                          </div>
                        </div>

                        {formData.document.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {formData.document.map((d, idx) => (
                              <div key={idx} className="flex items-center justify-between rounded-md bg-white px-3 py-2 shadow-sm">
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-medium text-slate-800">{d.file.name}</div>
                                  <div className="text-[11px] text-slate-500">{d.type}</div>
                                </div>
                                <button type="button" onClick={() => removeFile(idx)} className="ml-3 inline-flex items-center gap-2 rounded px-2 py-1 text-xs text-rose-600 hover:bg-rose-50">
                                  <X className="h-3 w-3" /> Remove
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={handleReset} className="rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700">Clear Form</button>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => navigate('/consumers')} className="rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-700">Cancel</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white">Register Consumer</button>
              </div>
            </div>

          </form>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-white px-4 py-3 shadow-lg">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <p className="text-sm font-medium text-emerald-900">Consumer registered successfully</p>
          </div>
        </div>
      )}
    </div>
  )
}
