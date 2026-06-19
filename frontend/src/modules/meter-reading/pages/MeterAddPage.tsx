import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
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
import { createMeter } from '../services/meterService'
import { searchConsumers } from '@/modules/consumers/services/consumerService'
import type { Consumer, Meter } from '@/types'

export default function MeterAddPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [consumerResults, setConsumerResults] = useState<Consumer[]>([])
  const [consumerSearching, setConsumerSearching] = useState(false)
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>()

  const [form, setForm] = useState({
    meter_number: '',
    consumer_id: '',
    consumer_search: '',
    meter_type: 'Water Meter 15mm',
    initial_reading: '0',
    current_reading: '',
    installation_date: '',
    status: 'active',
    location_description: '',
    province_id: null as number | null,
    district_id: null as number | null,
    palika_id: null as number | null,
    ward_id: null as number | null,
  })

  useEffect(() => {
    clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(async () => {
      if (!form.consumer_search || form.consumer_search.length < 2) {
        setConsumerResults([])
        return
      }
      setConsumerSearching(true)
      try {
        const results = await searchConsumers(form.consumer_search)
        setConsumerResults(results)
      } catch {
        setConsumerResults([])
      }
      setConsumerSearching(false)
    }, 300)
    return () => clearTimeout(searchTimeout.current)
  }, [form.consumer_search])

  const setField = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const selectConsumer = (consumer: Consumer) => {
    setForm((prev) => ({
      ...prev,
      consumer_id: String(consumer.id),
      consumer_search: `${consumer.name} (${consumer.consumer_code})`,
    }))
    setConsumerResults([])
  }

  const handleLocationChange = (vals: {
    province_id: number | null
    district_id: number | null
    palika_id: number | null
    ward_id: number | null
  }) => {
    setForm((prev) => ({ ...prev, ...vals }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.meter_number || !form.consumer_id) {
      alert('Please fill in meter number and select a consumer.')
      return
    }

    setSubmitting(true)
    try {
      const payload: Record<string, unknown> = {
        meter_number: form.meter_number,
        consumer_id: Number(form.consumer_id),
        meter_type: form.meter_type,
        initial_reading: Number(form.initial_reading),
        installation_date: form.installation_date || null,
        status: form.status,
        location_description: form.location_description || null,
        province_id: form.province_id,
        district_id: form.district_id,
        palika_id: form.palika_id,
        ward_id: form.ward_id,
      }
      if (form.current_reading) {
        payload.current_reading = Number(form.current_reading)
      }
      await createMeter(payload as Partial<Meter>)
      setShowSuccess(true)
      setTimeout(() => navigate('/meter-reading'), 1400)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to create meter'
      alert(msg)
    }
    setSubmitting(false)
  }

  return (
    <FormPageLayout
      title="Install New Meter"
      description="Register a new water meter and assign it to a consumer."
      backTo="/meter-reading"
      maxWidth="5xl"
      success={{
        show: showSuccess,
        message: 'Meter created successfully',
        tone: 'emerald',
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormSection eyebrow="Meter details" title="Meter information" accent="blue">
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Meter Number *</label>
              <input
                required
                value={form.meter_number}
                onChange={setField('meter_number')}
                placeholder="e.g. MTR-2024-0001"
                className={formInp}
              />
            </div>
            <div>
              <label className={formLbl}>Meter Type *</label>
              <select
                required
                value={form.meter_type}
                onChange={setField('meter_type')}
                className={`${formInp} cursor-pointer`}
              >
                <option value="Water Meter 15mm">Water Meter 15mm</option>
                <option value="Water Meter 20mm">Water Meter 20mm</option>
                <option value="Water Meter 25mm">Water Meter 25mm</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>Initial Reading</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.initial_reading}
                onChange={setField('initial_reading')}
                placeholder="0"
                className={formInp}
              />
            </div>
            <div>
              <label className={formLbl}>Current Reading</label>
              <input
                type="number"
                min="0"
                step="0.001"
                value={form.current_reading}
                onChange={setField('current_reading')}
                placeholder="Same as initial if empty"
                className={formInp}
              />
            </div>
            <div>
              <label className={formLbl}>Installation Date</label>
              <input
                type="date"
                value={form.installation_date}
                onChange={setField('installation_date')}
                className={formInp}
              />
            </div>
            <div>
              <label className={formLbl}>Status</label>
              <select
                value={form.status}
                onChange={setField('status')}
                className={`${formInp} cursor-pointer`}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="under_maintenance">Under Maintenance</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={formLbl}>Location Description</label>
              <input
                value={form.location_description}
                onChange={setField('location_description')}
                placeholder="e.g. Behind the main building, near the gate"
                className={formInp}
              />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Meter Location" title="Meter location" accent="amber">
          <div className={formGrid}>
            <div className="md:col-span-2">
              <LocationFields
                provinceId={form.province_id}
                districtId={form.district_id}
                palikaId={form.palika_id}
                wardId={form.ward_id}
                onChange={handleLocationChange}
                provinceLabel="Meter Province"
                districtLabel="Meter District"
                palikaLabel="Meter Palika"
                wardLabel="Meter Ward No."
              />
            </div>
          </div>
        </FormSection>

        <FormSection eyebrow="Assignment" title="Consumer assignment" accent="emerald">
          <div className={formGrid}>
            <div className="md:col-span-2 relative">
              <label className={formLbl}>Search Consumer *</label>
              <input
                required
                value={form.consumer_search}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    consumer_search: e.target.value,
                    consumer_id: '',
                  }))
                }
                placeholder="Type consumer name or code..."
                className={formInp}
              />
              {consumerSearching && (
                <Loader2 className="absolute right-3 top-9 h-4 w-4 animate-spin text-slate-400" />
              )}
              {consumerResults.length > 0 && (
                <ul className="absolute z-10 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg max-h-48 overflow-y-auto">
                  {consumerResults.map((c) => (
                    <li
                      key={c.id}
                      onClick={() => selectConsumer(c)}
                      className="cursor-pointer px-3.5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 border-b border-slate-100 last:border-b-0"
                    >
                      <span className="font-semibold">{c.name}</span>
                      <span className="ml-2 text-xs text-slate-400">
                        {c.consumer_code}
                      </span>
                      <span className="ml-2 text-xs text-slate-400">
                        {c.address ?? ''} Ward {c.ward_number ?? ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {form.consumer_id && (
                <p className="mt-1.5 text-xs font-semibold text-emerald-600">
                  Consumer selected
                </p>
              )}
            </div>
          </div>
        </FormSection>

        <FormActions>
          <button
            type="button"
            onClick={() => navigate('/meter-reading')}
            className={formBtnSecondary}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={formBtnPrimary}
          >
            {submitting ? (
              <Loader2 className="inline h-4 w-4 animate-spin mr-1" />
            ) : null}
            Install Meter
          </button>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
