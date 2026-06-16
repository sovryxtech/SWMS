import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FormActions,
  FormPageLayout,
  FormSection,
  formBtnPrimary,
  formBtnSecondary,
  formGrid,
  formInp,
  formInpDisabled,
  formLbl,
} from '@/components/admin'

const req = <span className="text-rose-500"> *</span>

export default function AddMeterPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [form, setForm] = useState({
    readingId: '',
    consumerId: '',
    consumerName: '',
    meterNumber: '',
    previousReading: '',
    currentReading: '',
    consumption: '',
    readingDate: new Date().toISOString().split('T')[0],
    readerName: '',
    remarks: '',
    meterStatus: 'normal',
  })

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const handleReset = () => {
    setForm({
      readingId: '',
      consumerId: '',
      consumerName: '',
      meterNumber: '',
      previousReading: '',
      currentReading: '',
      consumption: '',
      readingDate: new Date().toISOString().split('T')[0],
      readerName: '',
      remarks: '',
      meterStatus: 'normal',
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.readingId || !form.consumerId || !form.meterNumber || !form.previousReading || !form.currentReading || !form.readingDate || !form.readerName || !form.meterStatus) {
      alert('Please complete all required fields before submitting.')
      return
    }

    const prev = parseFloat(form.previousReading)
    const current = parseFloat(form.currentReading)
    if (prev < 0 || current < 0 || current < prev) {
      alert('Invalid readings. Current reading must be greater than or equal to previous reading.')
      return
    }

    setShowSuccess(true)
    setTimeout(() => navigate('/consumers'), 1400)
  }

  const consumption =
    form.previousReading && form.currentReading
      ? (parseFloat(form.currentReading) - parseFloat(form.previousReading)).toFixed(3)
      : '0'

  return (
    <FormPageLayout
      title="Record Meter Reading"
      description="Record current meter readings and track water consumption."
      backTo="/consumers"
      success={{ show: showSuccess, message: 'Meter registered successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow="Consumer Information" title="Select consumer" accent="blue">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Consumer ID{req}</label>
              <select name="consumerId" required value={form.consumerId} onChange={set('consumerId')} className={`${formInp} cursor-pointer`}>
                <option value="">Search and select consumer</option>
                <option value="C001">C001 - John Doe</option>
                <option value="C002">C002 - Jane Smith</option>
                <option value="C003">C003 - Ram Sharma</option>
                <option value="C004">C004 - Sita Nepal</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1">Select the consumer to assign this meter to</p>
            </div>
            <div>
              <label className={formLbl}>Consumer Name</label>
              <input name="consumerName" value={form.consumerName} onChange={set('consumerName')} placeholder="Auto-filled from selection" className={formInpDisabled} disabled />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Meter Reading" title="Record meter reading" accent="emerald">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Reading ID{req}</label>
              <input name="readingId" required value={form.readingId} onChange={set('readingId')} placeholder="Auto-generated or enter ID" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Meter Number{req}</label>
              <input name="meterNumber" required value={form.meterNumber} onChange={set('meterNumber')} placeholder="Enter meter number" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Previous Reading (Units){req}</label>
              <input name="previousReading" type="number" step="0.001" min="0" required value={form.previousReading} onChange={set('previousReading')} placeholder="Enter previous reading" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Current Reading (Units){req}</label>
              <input name="currentReading" type="number" step="0.001" min="0" required value={form.currentReading} onChange={set('currentReading')} placeholder="Enter current reading" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Consumption (Units){req}</label>
              <input name="consumption" type="number" step="0.001" min="0" value={form.consumption} onChange={set('consumption')} placeholder="Auto-calculated" className={formInpDisabled} disabled />
            </div>
            <div>
              <label className={formLbl}>Reading Date{req}</label>
              <input name="readingDate" type="date" required value={form.readingDate} onChange={set('readingDate')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Reader Name{req}</label>
              <input name="readerName" required value={form.readerName} onChange={set('readerName')} placeholder="Enter reader name" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Meter Status{req}</label>
              <select name="meterStatus" required value={form.meterStatus} onChange={set('meterStatus')} className={`${formInp} cursor-pointer`}>
                <option value="">Select status</option>
                <option value="normal">Normal</option>
                <option value="faulty">Faulty</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Remarks</label>
              <input name="remarks" value={form.remarks} onChange={set('remarks')} placeholder="Add any remarks or notes about this meter reading" className={formInp} />
            </div>
          </div>
        </FormSection>

        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
          <h3 className="text-sm font-bold text-blue-800 mb-3">Reading Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Reading ID', value: form.readingId || 'Not entered' },
              { label: 'Meter Number', value: form.meterNumber || 'Not entered' },
              { label: 'Previous Reading', value: `${form.previousReading || '0'} Units` },
              { label: 'Current Reading', value: `${form.currentReading || '0'} Units` },
              { label: 'Consumption', value: `${consumption} Units`, color: 'text-emerald-600' },
              {
                label: 'Meter Status',
                value: form.meterStatus ? form.meterStatus.charAt(0).toUpperCase() + form.meterStatus.slice(1) : 'Not selected',
                color: form.meterStatus === 'faulty' ? 'text-rose-600' : 'text-emerald-600',
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-blue-100 bg-white px-3.5 py-2.5">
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
            <button type="button" onClick={() => navigate('/consumers')} className={formBtnSecondary}>
              Cancel
            </button>
            <button type="submit" className={formBtnPrimary}>
              Record Meter Reading
            </button>
          </div>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
