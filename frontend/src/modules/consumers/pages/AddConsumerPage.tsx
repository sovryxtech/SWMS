import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Upload, CheckCircle2, X } from 'lucide-react'

type DocItem = { type: string; file: File }

const docTypes = ['Citizenship', 'NID', 'Passport', 'Driver License', 'Other']

const lbl = 'block text-sm font-medium text-slate-700 mb-1.5'
const inp = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition'
const req = <span className="text-rose-500"> *</span>

export default function AddConsumerPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [selectedDocType, setSelectedDocType] = useState('')
  const [photoPreview, setPhotoPreview] = useState('')
  const [documents, setDocuments] = useState<DocItem[]>([])

  const [form, setForm] = useState({
    consumerId: '',
    fullName: '',
    contactNumber: '',
    address: '',
    meterNumber: '',
    connectionType: '',
    citizenshipId: '',
    registrationDate: '',
    wardArea: '',
  })

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }))

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setForm((p) => ({ ...p }))
    if (f.type.startsWith('image/')) setPhotoPreview(URL.createObjectURL(f))
  }

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedDocType) {
      alert('Please select a document type first')
      e.currentTarget.value = ''
      return
    }
    const files = Array.from(e.target.files ?? []).map((f) => ({ type: selectedDocType, file: f }))
    setDocuments((p) => [...p, ...files])
    e.currentTarget.value = ''
  }

  const removeDoc = (i: number) => setDocuments((p) => p.filter((_, idx) => idx !== i))

  const handleReset = () => {
    setForm({ consumerId: '', fullName: '', contactNumber: '', address: '', meterNumber: '', connectionType: '', citizenshipId: '', registrationDate: '', wardArea: '' })
    setDocuments([])
    setSelectedDocType('')
    setPhotoPreview('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!documents.length) { alert('Please upload at least one document'); return }
    setShowSuccess(true)
    setTimeout(() => navigate('/consumers'), 1400)
  }

  return (
    <div style={{ minHeight: '100%', background: '#F8FAFC', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>

      {/* ── Page header ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
        <button
          type="button"
          onClick={() => navigate('/consumers')}
          style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid #E5E7EB', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
        >
          <ChevronLeft size={18} color="#374151" />
        </button>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>Register New Consumer</h1>
          <p style={{ fontSize: 13, color: '#6B7280', margin: '2px 0 0' }}>Fill in the details below to add a new consumer to the system</p>
        </div>
      </div>

      <div style={{ padding: '0 24px 32px' }}>
        <form onSubmit={handleSubmit}>

          {/* ── Main card ── */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #E5E7EB', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', padding: '28px 28px 24px' }}>

            {/* ── Profile Photo + Consumer ID ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, paddingBottom: 24, marginBottom: 24, borderBottom: '1px solid #F3F4F6' }}>

              {/* Profile Photo */}
              <div>
                <label className={lbl}>Profile Photo</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {/* Circle avatar */}
                  <div
                    onClick={() => photoInputRef.current?.click()}
                    style={{ width: 64, height: 64, borderRadius: '50%', border: '1px solid #E5E7EB', background: '#F9FAFB', overflow: 'hidden', flexShrink: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    {photoPreview
                      ? <img src={photoPreview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', lineHeight: 1.3 }}>No<br />photo</span>
                    }
                  </div>
                  <input ref={photoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
                  <label
                    onClick={() => photoInputRef.current?.click()}
                    style={{ fontSize: 13.5, color: '#374151', cursor: 'pointer' }}
                  >
                    Choose file{' '}
                    <span style={{ color: '#9CA3AF' }}>No file chosen</span>
                  </label>
                </div>
              </div>

              {/* Consumer ID */}
              <div>
                <label className={lbl}>Consumer ID</label>
                <input
                  name="consumerId"
                  value={form.consumerId}
                  onChange={set('consumerId')}
                  placeholder="Enter consumer ID"
                  className={inp}
                />
                <p style={{ fontSize: 12, color: '#6B7280', marginTop: 5 }}>Please provide a unique Consumer ID</p>
              </div>
            </div>

            {/* ── Full Name + Contact Number ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <label className={lbl}>Full Name{req}</label>
                <input name="fullName" value={form.fullName} onChange={set('fullName')} required className={inp} />
              </div>
              <div>
                <label className={lbl}>Contact Number{req}</label>
                <input name="contactNumber" value={form.contactNumber} onChange={set('contactNumber')} required className={inp} />
              </div>
            </div>

            {/* ── Address ── */}
            <div style={{ marginBottom: 20 }}>
              <label className={lbl}>Address{req}</label>
              <input name="address" value={form.address} onChange={set('address')} required className={inp} />
            </div>

            {/* ── Meter Number + Connection Type ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <label className={lbl}>Meter Number{req}</label>
                <input name="meterNumber" value={form.meterNumber} onChange={set('meterNumber')} required className={inp} />
              </div>
              <div>
                <label className={lbl}>Connection Type{req}</label>
                <select name="connectionType" value={form.connectionType} onChange={set('connectionType')} required className={inp} style={{ cursor: 'pointer' }}>
                  <option value="">Select type</option>
                  <option value="Domestic">Domestic</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Institutional">Institutional</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
            </div>

            {/* ── Citizenship/ID + Registration Date ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <label className={lbl}>Citizenship/ID Number</label>
                <input name="citizenshipId" value={form.citizenshipId} onChange={set('citizenshipId')} className={inp} />
              </div>
              <div>
                <label className={lbl}>Registration Date{req}</label>
                <input name="registrationDate" type="date" value={form.registrationDate} onChange={set('registrationDate')} required className={inp} />
              </div>
            </div>

            {/* ── Ward/Area ── */}
            <div style={{ marginBottom: 24 }}>
              <label className={lbl}>Ward/Area{req}</label>
              <input name="wardArea" value={form.wardArea} onChange={set('wardArea')} required className={inp} />
            </div>

            {/* ── Document upload ── */}
            <div>
              <label className={lbl}>Document{req}</label>

              {/* Document type select */}
              <div style={{ marginBottom: 10 }}>
                <p style={{ fontSize: 12.5, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Document Type</p>
                <select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value)}
                  className={inp}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">Select document type</option>
                  {docTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed #D1D5DB',
                  borderRadius: 10,
                  background: '#F9FAFB',
                  padding: '20px 16px',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#2563EB')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#D1D5DB')}
              >
                <input ref={fileInputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" style={{ display: 'none' }} onChange={handleDocUpload} />

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Upload size={18} color="#2563EB" />
                  </div>
                  <div>
                    <p style={{ fontSize: 13.5, fontWeight: 600, color: '#374151', margin: 0 }}>Click to upload or drag and drop</p>
                    <p style={{ fontSize: 12, color: '#9CA3AF', margin: '2px 0 0' }}>PDF, JPG, PNG, DOC (Max 5MB each)</p>
                  </div>
                </div>

                {/* Uploaded file list */}
                {documents.length > 0 && (
                  <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }} onClick={(e) => e.stopPropagation()}>
                    {documents.map((d, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 12px' }}>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.file.name}</p>
                          <p style={{ fontSize: 11, color: '#6B7280', margin: '1px 0 0' }}>{d.type}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDoc(i)}
                          style={{ marginLeft: 12, display: 'flex', alignItems: 'center', gap: 4, border: 'none', background: 'none', cursor: 'pointer', color: '#EF4444', fontSize: 12, fontWeight: 600, flexShrink: 0 }}
                        >
                          <X size={13} /> Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Action bar ── */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 }}>
            <button
              type="button"
              onClick={handleReset}
              style={{ height: 40, padding: '0 20px', border: '1px solid #E5E7EB', borderRadius: 8, background: '#fff', fontSize: 13.5, fontWeight: 600, color: '#374151', cursor: 'pointer', fontFamily: 'inherit' }}
            >
              Clear Form
            </button>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                onClick={() => navigate('/consumers')}
                style={{ height: 40, padding: '0 20px', border: '1px solid #E5E7EB', borderRadius: 8, background: '#fff', fontSize: 13.5, fontWeight: 600, color: '#374151', cursor: 'pointer', fontFamily: 'inherit' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ height: 40, padding: '0 20px', border: 'none', borderRadius: 8, background: '#2563EB', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#1D4ED8')}
                onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#2563EB')}
              >
                Register Consumer
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── Success toast ── */}
      {showSuccess && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 50, background: '#fff', border: '1px solid #D1FAE5', borderRadius: 10, padding: '12px 16px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <CheckCircle2 size={18} color="#16A34A" />
          <p style={{ fontSize: 14, fontWeight: 600, color: '#065F46', margin: 0 }}>Consumer registered successfully</p>
        </div>
      )}
    </div>
  )
}
