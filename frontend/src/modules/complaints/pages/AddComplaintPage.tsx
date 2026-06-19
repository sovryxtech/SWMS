import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FormActions,
  FormPageLayout,
  FormSection,
  formBtnDanger,
  formBtnPrimary,
  formBtnSecondary,
  formGrid,
  formInp,
  formInpDisabled,
  formLbl,
  formTextarea,
} from '@/components/admin'
import { LocationFields } from '@/components/shared'

const req = <span className="text-rose-500"> *</span>

const complaintCategories = ['Supply', 'Meter', 'Billing', 'Leakage', 'Connection', 'Quality', 'Other']
const priorities = ['Low', 'Medium', 'High']

export default function AddComplaintPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [form, setForm] = useState({
    consumerId: '',
    consumerName: '',
    consumerPhone: '',
    category: 'supply',
    subject: '',
    description: '',
    priority: 'medium',
    reporterName: '',
    reporterPhone: '',
    reporterEmail: '',
    province_id: null as number | null,
    district_id: null as number | null,
    palika_id: null as number | null,
    ward_id: null as number | null,
  })

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const handleLocationChange = (vals: { province_id: number | null; district_id: number | null; palika_id: number | null; ward_id: number | null }) => {
    setForm((prev) => ({ ...prev, ...vals }))
  }

  const handleReset = () => {
    setForm({
      consumerId: '',
      consumerName: '',
      consumerPhone: '',
      category: 'supply',
      subject: '',
      description: '',
      priority: 'medium',
      reporterName: '',
      reporterPhone: '',
      reporterEmail: '',
      province_id: null,
      district_id: null,
      palika_id: null,
      ward_id: null,
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.consumerId || !form.category || !form.subject || !form.description || !form.priority || !form.reporterName) {
      alert('Please complete all required fields before submitting.')
      return
    }

    const payload = {
      consumer_id: form.consumerId,
      consumer_name: form.consumerName,
      consumer_phone: form.consumerPhone,
      category: form.category,
      subject: form.subject,
      description: form.description,
      priority: form.priority,
      reporter_name: form.reporterName,
      reporter_phone: form.reporterPhone,
      reporter_email: form.reporterEmail,
      province_id: form.province_id,
      district_id: form.district_id,
      palika_id: form.palika_id,
      ward_id: form.ward_id,
    }

    console.log('Submitting complaint:', payload)

    setShowSuccess(true)
    setTimeout(() => navigate('/complaints'), 1400)
  }

  return (
    <FormPageLayout
      title="Register New Complaint"
      description="Log a new service complaint or issue."
      backTo="/complaints"
      success={{ show: showSuccess, message: 'Complaint registered successfully', tone: 'rose' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow="Consumer Information" title="Affected consumer" accent="blue">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Consumer ID{req}</label>
              <select name="consumerId" required value={form.consumerId} onChange={set('consumerId')} className={`${formInp} cursor-pointer`}>
                <option value="">Select consumer</option>
                <option value="C001">C001 - John Doe</option>
                <option value="C002">C002 - Jane Smith</option>
                <option value="C003">C003 - Ram Sharma</option>
                <option value="C004">C004 - Sita Nepal</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>Consumer Name</label>
              <input name="consumerName" value={form.consumerName} onChange={set('consumerName')} placeholder="Auto-filled from selection" className={formInpDisabled} disabled />
            </div>
            <div>
              <label className={formLbl}>Consumer Phone</label>
              <input name="consumerPhone" value={form.consumerPhone} onChange={set('consumerPhone')} placeholder="Auto-filled from selection" className={formInpDisabled} disabled />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Complaint Location" title="Location details" accent="blue">
          <div className={formGrid}>
            <div className="md:col-span-2">
              <LocationFields
                provinceId={form.province_id}
                districtId={form.district_id}
                palikaId={form.palika_id}
                wardId={form.ward_id}
                onChange={handleLocationChange}
              />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Complaint Details" title="Issue information" accent="emerald">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Category{req}</label>
              <select name="category" required value={form.category} onChange={set('category')} className={`${formInp} cursor-pointer`}>
                <option value="">Select category</option>
                {complaintCategories.map((cat) => (
                  <option key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={formLbl}>Priority{req}</label>
              <select name="priority" required value={form.priority} onChange={set('priority')} className={`${formInp} cursor-pointer`}>
                <option value="">Select priority</option>
                {priorities.map((pri) => (
                  <option key={pri} value={pri.toLowerCase()}>
                    {pri}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Subject{req}</label>
              <input name="subject" required value={form.subject} onChange={set('subject')} placeholder="Brief subject of the complaint" className={formInp} />
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Description{req}</label>
              <textarea name="description" required value={form.description} onChange={set('description')} placeholder="Detailed description of the issue" className={formTextarea} />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Reporter Information" title="Complaint reporter" accent="amber">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Reporter Name{req}</label>
              <input name="reporterName" required value={form.reporterName} onChange={set('reporterName')} placeholder="Name of person reporting complaint" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Reporter Phone{req}</label>
              <input name="reporterPhone" required value={form.reporterPhone} onChange={set('reporterPhone')} placeholder="Contact number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Reporter Email</label>
              <input name="reporterEmail" type="email" value={form.reporterEmail} onChange={set('reporterEmail')} placeholder="Email address" className={formInp} />
            </div>
          </div>
        </FormSection>

        <section className="rounded-2xl border border-rose-100 bg-rose-50 p-4">
          <h3 className="text-sm font-bold text-rose-800 mb-3">Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Consumer', value: form.consumerId || 'Not selected' },
              { label: 'Category', value: form.category ? form.category.charAt(0).toUpperCase() + form.category.slice(1) : 'Not selected' },
              {
                label: 'Priority',
                value: form.priority ? form.priority.charAt(0).toUpperCase() + form.priority.slice(1) : 'Not selected',
                color: form.priority === 'high' ? 'text-rose-600' : form.priority === 'medium' ? 'text-amber-600' : 'text-emerald-600',
              },
              { label: 'Reporter', value: form.reporterName || 'Not entered' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-rose-100 bg-white px-3.5 py-2.5">
                <p className="text-[11px] font-semibold text-slate-500">{item.label}</p>
                <p className={`text-sm font-bold text-slate-900 mt-0.5 ${'color' in item ? item.color : ''}`}>{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <FormActions>
          <button type="button" onClick={handleReset} className={formBtnSecondary}>
            Clear Form
          </button>
          <div className="flex gap-2.5 flex-wrap">
            <button type="button" onClick={() => navigate('/complaints')} className={formBtnSecondary}>
              Cancel
            </button>
            <button type="submit" className={formBtnDanger}>
              Register Complaint
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
