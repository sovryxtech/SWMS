import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  FormActions,
  FormPageLayout,
  FormSection,
  formBtnDanger,
  formBtnSecondary,
  formGrid,
  formInp,
  formLbl,
  formTextarea,
} from '@/components/admin'
import { LocationFields } from '@/components/shared'
import { createComplaint, updateComplaint } from '../services/complaintService'
import { searchConsumers } from '@/modules/consumers/services/consumerService'
import { clearPageCache } from '@/hooks/usePageData'
import type { Consumer, Complaint } from '@/types'

const req = <span className="text-rose-500"> *</span>

const CATEGORIES = ['Supply', 'Meter', 'Billing', 'Leakage', 'Connection', 'Quality', 'Other']
const PRIORITIES = ['low', 'medium', 'high', 'critical']

interface LocationState {
  editComplaint?: Complaint
}

const emptyForm = () => ({
  consumer_id: '' as string | number,
  subject: '',
  description: '',
  category: '',
  priority: 'medium',
  province_id: null as number | null,
  district_id: null as number | null,
  palika_id: null as number | null,
  ward_id: null as number | null,
  ward_no: null as number | null,
})

export default function AddComplaintPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const editComplaint = (location.state as LocationState)?.editComplaint ?? null
  const isEdit = !!editComplaint

  const [form, setForm] = useState(() => {
    if (editComplaint) {
      return {
        consumer_id: editComplaint.consumer_id,
        subject: editComplaint.subject,
        description: editComplaint.description,
        category: editComplaint.category ?? '',
        priority: editComplaint.priority ?? 'medium',
        province_id: editComplaint.province_id,
        district_id: editComplaint.district_id,
        palika_id: editComplaint.palika_id,
        ward_id: editComplaint.ward_id,
        ward_no: editComplaint.ward_no,
      }
    }
    return emptyForm()
  })

  const [consumerSearch, setConsumerSearch] = useState(
    editComplaint?.consumer?.name ?? ''
  )
  const [consumerResults, setConsumerResults] = useState<Consumer[]>([])
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(
    editComplaint?.consumer ?? null
  )
  const [showDropdown, setShowDropdown] = useState(false)
  const [searching, setSearching] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [validationError, setValidationError] = useState('')
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Consumer search with debounce
  useEffect(() => {
    if (!consumerSearch || consumerSearch.length < 2 || selectedConsumer) {
      setConsumerResults([])
      setShowDropdown(false)
      return
    }
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(async () => {
      setSearching(true)
      try {
        const results = await searchConsumers(consumerSearch)
        setConsumerResults(results)
        setShowDropdown(results.length > 0)
      } catch {
        setConsumerResults([])
      }
      setSearching(false)
    }, 300)
    return () => clearTimeout(searchTimer.current)
  }, [consumerSearch, selectedConsumer])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleLocationChange = (vals: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }) => {
    setForm((p) => ({ ...p, ...vals }))
  }

  const selectConsumer = (c: Consumer) => {
    setSelectedConsumer(c)
    setConsumerSearch(c.name)
    setForm((p) => ({ ...p, consumer_id: c.id }))
    setShowDropdown(false)
    setConsumerResults([])
  }

  const clearConsumer = () => {
    setSelectedConsumer(null)
    setConsumerSearch('')
    setForm((p) => ({ ...p, consumer_id: '' }))
  }

  const handleReset = () => {
    setForm(emptyForm())
    clearConsumer()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError('')
    if (!form.consumer_id || !form.subject || !form.description || !form.category || !form.priority) {
      setValidationError('Please complete all required fields.')
      return
    }
    setSubmitting(true)
    try {
      if (isEdit) {
        await updateComplaint(editComplaint.id, {
          subject: form.subject,
          description: form.description,
          category: form.category,
          priority: form.priority,
          province_id: form.province_id,
          district_id: form.district_id,
          palika_id: form.palika_id,
          ward_id: form.ward_id,
          ward_no: form.ward_no,
        })
      } else {
        await createComplaint({
          consumer_id: Number(form.consumer_id),
          subject: form.subject,
          description: form.description,
          category: form.category,
          priority: form.priority,
          province_id: form.province_id,
          district_id: form.district_id,
          palika_id: form.palika_id,
          ward_id: form.ward_id,
          ward_no: form.ward_no,
        })
      }
      clearPageCache()
      setShowSuccess(true)
      setTimeout(() => navigate('/complaints'), 1400)
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
      const d = axiosErr.response?.data
      const msg = d?.errors ? Object.values(d.errors).flat().join('\n') : (d?.message ?? axiosErr.message ?? 'Failed to save complaint')
      alert(msg)
    }
    setSubmitting(false)
  }

  return (
    <FormPageLayout
      title={isEdit ? `Edit Complaint — ${editComplaint.ticket_number}` : 'Register New Complaint'}
      description={isEdit ? 'Update the complaint details below.' : 'Log a new service complaint or issue.'}
      backTo="/complaints"
      success={{ show: showSuccess, message: isEdit ? 'Complaint updated successfully' : 'Complaint registered successfully', tone: 'rose' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {validationError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
            {validationError}
          </div>
        )}

        {/* Consumer */}
        <FormSection eyebrow="Consumer Information" title="Affected consumer" accent="blue">
          <div className={formGrid}>
            <div className="md:col-span-2" ref={dropdownRef}>
              <label className={formLbl}>Consumer{req}</label>
              {selectedConsumer ? (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{selectedConsumer.name}</p>
                    <p className="text-xs text-slate-500">{selectedConsumer.consumer_code} · {selectedConsumer.phone ?? 'No phone'}</p>
                  </div>
                  {!isEdit && (
                    <button type="button" onClick={clearConsumer}
                      className="text-xs text-rose-500 hover:text-rose-700 font-semibold">Change</button>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <input
                    value={consumerSearch}
                    onChange={(e) => { setConsumerSearch(e.target.value); setSelectedConsumer(null) }}
                    placeholder="Search by name or consumer code..."
                    className={formInp}
                    autoComplete="off"
                  />
                  {searching && <span className="absolute right-3 top-2.5 text-xs text-slate-400">Searching…</span>}
                  {showDropdown && (
                    <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg">
                      {consumerResults.map((c) => (
                        <button key={c.id} type="button"
                          className="flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-blue-50 transition"
                          onClick={() => selectConsumer(c)}>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                            <p className="text-xs text-slate-500">{c.consumer_code} · {c.phone ?? 'No phone'}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            {selectedConsumer && (
              <>
                <div>
                  <label className={formLbl}>Phone</label>
                  <input value={selectedConsumer.phone ?? '-'} disabled className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed" />
                </div>
                <div>
                  <label className={formLbl}>Connection Type</label>
                  <input value={selectedConsumer.connection_type ?? '-'} disabled className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed" />
                </div>
              </>
            )}
          </div>
        </FormSection>

        {/* Complaint Details */}
        <FormSection eyebrow="Complaint Details" title="Issue information" accent="emerald">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Category{req}</label>
              <select required value={form.category} onChange={set('category')} className={`${formInp} cursor-pointer`}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c.toLowerCase()}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={formLbl}>Priority{req}</label>
              <select required value={form.priority} onChange={set('priority')} className={`${formInp} cursor-pointer`}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Subject{req}</label>
              <input required value={form.subject} onChange={set('subject')} placeholder="Brief subject of the complaint" className={formInp} />
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Description{req}</label>
              <textarea required value={form.description} onChange={set('description')} placeholder="Detailed description of the issue" className={formTextarea} rows={4} />
            </div>
          </div>
        </FormSection>

        {/* Location */}
        <FormSection eyebrow="Complaint Location" title="Location details" accent="violet">
          <LocationFields
            provinceId={form.province_id}
            districtId={form.district_id}
            palikaId={form.palika_id}
            wardId={form.ward_id}
            onChange={handleLocationChange}
          />
        </FormSection>

        <FormActions>
          {!isEdit && (
            <button type="button" onClick={handleReset} className={formBtnSecondary}>
              Clear Form
            </button>
          )}
          <div className="flex gap-2.5 flex-wrap">
            <button type="button" onClick={() => navigate('/complaints')} className={formBtnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className={formBtnDanger}>
              {submitting ? 'Saving…' : isEdit ? 'Update Complaint' : 'Register Complaint'}
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
