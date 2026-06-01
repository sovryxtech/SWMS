import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '@/api/client'
import type { Consumer, ApiResponse } from '@/types'
import {
  Users, ArrowLeft, Save, X, User, Phone, Mail,
  MapPin, Droplets, Calendar, Hash, AlertCircle,
  CheckCircle, Loader2,
} from 'lucide-react'

// ── Types ──────────────────────────────────────────────────────────────────
interface FormData {
  name: string
  citizenship_number: string
  phone: string
  email: string
  address: string
  ward_number: string
  municipality: string
  district: string
  province: string
  connection_type: string
  connection_status: string
  connection_date: string
  latitude: string
  longitude: string
}

const initialData: FormData = {
  name: '',
  citizenship_number: '',
  phone: '',
  email: '',
  address: '',
  ward_number: '',
  municipality: '',
  district: '',
  province: '',
  connection_type: 'domestic',
  connection_status: 'active',
  connection_date: '',
  latitude: '',
  longitude: '',
}

// ── Field helpers ──────────────────────────────────────────────────────────
interface FieldProps {
  label: string
  name: keyof FormData
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void
  type?: string
  placeholder?: string
  required?: boolean
  icon?: React.ReactNode
  error?: string
  hint?: string
  readOnly?: boolean
}

function FormField({ label, name, value, onChange, type = 'text', placeholder, required, icon, error, hint, readOnly }: FieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151', display: 'flex', alignItems: 'center', gap: '4px' }}>
        {label}
        {required && <span style={{ color: '#e02424' }}>*</span>}
      </label>
      <div style={{ position: 'relative' }}>
        {icon && (
          <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', display: 'flex' }}>
            {icon}
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          className="form-input"
          style={{
            paddingLeft: icon ? '34px' : '11px',
            borderColor: error ? '#e02424' : undefined,
            background: readOnly ? '#f9fafb' : '#fff',
          }}
        />
      </div>
      {error && (
        <span style={{ fontSize: '11px', color: '#e02424', display: 'flex', alignItems: 'center', gap: '3px' }}>
          <AlertCircle size={11} /> {error}
        </span>
      )}
      {hint && !error && (
        <span style={{ fontSize: '11px', color: '#9ca3af' }}>{hint}</span>
      )}
    </div>
  )
}

interface SelectFieldProps {
  label: string
  name: keyof FormData
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
  required?: boolean
  icon?: React.ReactNode
}

function SelectField({ label, name, value, onChange, options, required, icon }: SelectFieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151', display: 'flex', alignItems: 'center', gap: '4px' }}>
        {label}
        {required && <span style={{ color: '#e02424' }}>*</span>}
      </label>
      <div style={{ position: 'relative' }}>
        {icon && (
          <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none', display: 'flex' }}>
            {icon}
          </div>
        )}
        <select
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className="form-select"
          style={{ paddingLeft: icon ? '34px' : '11px' }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

// ── Section card wrapper ───────────────────────────────────────────────────
function Section({ title, subtitle, icon, children }: {
  title: string; subtitle?: string; icon: React.ReactNode; children: React.ReactNode
}) {
  return (
    <div className="card">
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 34, height: 34, borderRadius: '8px', background: '#e1effe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {icon}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#111827' }}>{title}</div>
            {subtitle && <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '1px' }}>{subtitle}</div>}
          </div>
        </div>
      </div>
      <div style={{ padding: '20px' }}>
        {children}
      </div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────
export default function ConsumerFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = Boolean(id) && id !== 'new'

  const [form, setForm]       = useState<FormData>(initialData)
  const [errors, setErrors]   = useState<Partial<Record<keyof FormData, string>>>({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [consumer, setConsumer] = useState<Consumer | null>(null)

  // Load existing consumer for edit
  useEffect(() => {
    if (!isEdit || !id) return
    setLoading(true)
    api.get<ApiResponse<Consumer>>(`/consumers/${id}`)
      .then((res) => {
        const c = res.data.data
        setConsumer(c)
        setForm({
          name:               c.name ?? '',
          citizenship_number: c.citizenship_number ?? '',
          phone:              c.phone ?? '',
          email:              c.email ?? '',
          address:            c.address ?? '',
          ward_number:        c.ward_number ?? '',
          municipality:       c.municipality ?? '',
          district:           c.district ?? '',
          province:           c.province ?? '',
          connection_type:    c.connection_type ?? 'domestic',
          connection_status:  c.connection_status ?? 'active',
          connection_date:    c.connection_date?.slice(0, 10) ?? '',
          latitude:           c.latitude?.toString() ?? '',
          longitude:          c.longitude?.toString() ?? '',
        })
      })
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {}
    if (!form.name.trim())           errs.name            = 'Full name is required'
    if (!form.connection_type)       errs.connection_type = 'Connection type is required'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address'
    if (form.phone && !/^\d{7,15}$/.test(form.phone.replace(/\s/g, ''))) errs.phone = 'Invalid phone number'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setSaved(false)
    try {
      const payload = {
        ...form,
        latitude:  form.latitude  ? parseFloat(form.latitude)  : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
        connection_date: form.connection_date || null,
      }
      if (isEdit) {
        await api.put(`/consumers/${id}`, payload)
      } else {
        await api.post('/consumers', payload)
      }
      setSaved(true)
      setTimeout(() => navigate('/consumers'), 800)
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { errors?: Record<string, string[]> } } }
      if (axiosErr.response?.data?.errors) {
        const apiErrors: Partial<Record<keyof FormData, string>> = {}
        for (const [key, msgs] of Object.entries(axiosErr.response.data.errors)) {
          apiErrors[key as keyof FormData] = msgs[0]
        }
        setErrors(apiErrors)
      }
    } finally {
      setSaving(false)
    }
  }

  // ── Loading skeleton ───────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ height: '56px', background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb' }} />
        {[1, 2, 3].map((i) => (
          <div key={i} className="card" style={{ padding: '20px' }}>
            <div style={{ height: '16px', width: '160px', background: '#f3f4f6', borderRadius: '4px', marginBottom: '16px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[1, 2, 3, 4].map((j) => (
                <div key={j} style={{ height: '38px', background: '#f3f4f6', borderRadius: '6px' }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: '#e1effe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={17} color="#1a56db" />
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#111827' }}>
              {isEdit ? 'Edit Consumer' : 'Add New Consumer'}
            </h1>
          </div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginLeft: '42px' }}>
            <Link to="/consumers" style={{ color: '#9ca3af', textDecoration: 'none' }}>Dashboard</Link>
            <span style={{ margin: '0 4px', color: '#d1d5db' }}>›</span>
            <Link to="/consumers" style={{ color: '#9ca3af', textDecoration: 'none' }}>Consumers</Link>
            <span style={{ margin: '0 4px', color: '#d1d5db' }}>›</span>
            {isEdit ? `Edit — ${consumer?.consumer_code ?? id}` : 'New Consumer'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={() => navigate('/consumers')} className="btn btn-md btn-secondary">
            <X size={14} /> Cancel
          </button>
          <button type="submit" disabled={saving || saved} className="btn btn-md btn-primary">
            {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
              : saved ? <CheckCircle size={14} />
              : <Save size={14} />}
            {saving ? 'Saving…' : saved ? 'Saved!' : isEdit ? 'Update Consumer' : 'Save Consumer'}
          </button>
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '16px', alignItems: 'start' }}>

        {/* ── Left column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Personal Information */}
          <Section title="Personal Information" subtitle="Basic identity and contact details" icon={<User size={16} color="#1a56db" />}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <FormField label="Full Name" name="name" value={form.name} onChange={handleChange}
                placeholder="e.g. Ram Bahadur Thapa" required icon={<User size={13} />} error={errors.name} />
              <FormField label="Citizenship Number" name="citizenship_number" value={form.citizenship_number} onChange={handleChange}
                placeholder="e.g. 12-34-56-78901" icon={<Hash size={13} />} hint="National ID or citizenship certificate number" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <FormField label="Phone Number" name="phone" value={form.phone} onChange={handleChange}
                  placeholder="e.g. 9851234567" type="tel" icon={<Phone size={13} />} error={errors.phone} />
                <FormField label="Email Address" name="email" value={form.email} onChange={handleChange}
                  placeholder="e.g. ram@example.com" type="email" icon={<Mail size={13} />} error={errors.email} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151' }}>Address</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Full address..."
                  rows={2}
                  className="form-input"
                  style={{ resize: 'vertical', minHeight: '60px' }}
                />
              </div>
            </div>
          </Section>

          {/* Location */}
          <Section title="Location Details" subtitle="Ward, municipality and geographic info" icon={<MapPin size={16} color="#1a56db" />}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <SelectField label="Ward Number" name="ward_number" value={form.ward_number} onChange={handleChange}
                  options={[{ value: '', label: 'Select Ward' }, ...Array.from({ length: 20 }, (_, i) => ({ value: `${i + 1}`, label: `Ward ${i + 1}` }))]}
                  icon={<Hash size={13} />} />
                <FormField label="Municipality" name="municipality" value={form.municipality} onChange={handleChange}
                  placeholder="e.g. Kathmandu" icon={<MapPin size={13} />} />
                <FormField label="District" name="district" value={form.district} onChange={handleChange}
                  placeholder="e.g. Kathmandu" icon={<MapPin size={13} />} />
              </div>
              <FormField label="Province" name="province" value={form.province} onChange={handleChange}
                placeholder="e.g. Bagmati Province" icon={<MapPin size={13} />} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <FormField label="Latitude" name="latitude" value={form.latitude} onChange={handleChange}
                  placeholder="e.g. 27.7172" type="number" hint="Optional GPS coordinate" />
                <FormField label="Longitude" name="longitude" value={form.longitude} onChange={handleChange}
                  placeholder="e.g. 85.3240" type="number" hint="Optional GPS coordinate" />
              </div>
            </div>
          </Section>

        </div>

        {/* ── Right column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Connection Details */}
          <Section title="Connection Details" subtitle="Water connection configuration" icon={<Droplets size={16} color="#1a56db" />}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <SelectField label="Connection Type" name="connection_type" value={form.connection_type} onChange={handleChange}
                required icon={<Droplets size={13} />}
                options={[
                  { value: 'domestic',      label: 'Residential (Domestic)' },
                  { value: 'commercial',    label: 'Commercial' },
                  { value: 'industrial',    label: 'Industrial' },
                  { value: 'institutional', label: 'Government / Institutional' },
                ]} />
              <SelectField label="Connection Status" name="connection_status" value={form.connection_status} onChange={handleChange}
                icon={<CheckCircle size={13} />}
                options={[
                  { value: 'active',       label: 'Active' },
                  { value: 'inactive',     label: 'Inactive' },
                  { value: 'suspended',    label: 'Suspended' },
                  { value: 'disconnected', label: 'Disconnected' },
                ]} />
              <FormField label="Connection Date" name="connection_date" value={form.connection_date} onChange={handleChange}
                type="date" icon={<Calendar size={13} />} hint="Date the connection was established" />
            </div>
          </Section>

          {/* Summary card (edit mode) */}
          {isEdit && consumer && (
            <div className="card" style={{ padding: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
                Consumer Info
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { label: 'Consumer Code', value: consumer.consumer_code },
                  { label: 'Bills Count',   value: consumer.bills_count?.toString() ?? '0' },
                  { label: 'Total Billed',  value: consumer.total_billed ? `Rs. ${consumer.total_billed.toLocaleString()}` : 'Rs. 0' },
                  { label: 'Total Paid',    value: consumer.total_paid   ? `Rs. ${consumer.total_paid.toLocaleString()}`   : 'Rs. 0' },
                  { label: 'Registered',    value: consumer.created_at ? new Date(consumer.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—' },
                ].map((row) => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                    <span style={{ color: '#6b7280' }}>{row.label}</span>
                    <span style={{ fontWeight: 600, color: '#111827' }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Help card */}
          <div style={{ padding: '14px', borderRadius: '8px', background: '#eff6ff', border: '1px solid #dbeafe' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#1a56db', marginBottom: '6px' }}>
              💡 Tips
            </div>
            <ul style={{ fontSize: '11px', color: '#374151', lineHeight: 1.7, paddingLeft: '14px', margin: 0 }}>
              <li>Fields marked with <span style={{ color: '#e02424' }}>*</span> are required</li>
              <li>Connection type determines the billing tariff</li>
              <li>GPS coordinates enable GIS mapping</li>
              <li>Consumer code is auto-generated if left blank</li>
            </ul>
          </div>

        </div>
      </div>

      {/* ── Bottom action bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <button type="button" onClick={() => navigate('/consumers')} className="btn btn-md btn-secondary">
          <ArrowLeft size={14} /> Back to Consumers
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={() => { setForm(initialData); setErrors({}) }} className="btn btn-md btn-outline">
            <X size={14} /> Clear Form
          </button>
          <button type="submit" disabled={saving || saved} className="btn btn-md btn-primary">
            {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
              : saved ? <CheckCircle size={14} />
              : <Save size={14} />}
            {saving ? 'Saving…' : saved ? 'Saved!' : isEdit ? 'Update Consumer' : 'Save Consumer'}
          </button>
        </div>
      </div>

    </form>
  )
}
