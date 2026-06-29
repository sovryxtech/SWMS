import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useT } from '@/i18n'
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
import { fetchMeter, updateMeter } from '../services/meterService'
import { searchConsumers } from '@/modules/consumers/services/consumerService'
import type { Consumer, Meter } from '@/types'

export default function MeterEditPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const t = useT()
  const [showSuccess, setShowSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [consumerResults, setConsumerResults] = useState<Consumer[]>([])
  const [consumerSearching, setConsumerSearching] = useState(false)
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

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
  })

  useEffect(() => {
    if (!id) return
    fetchMeter(Number(id))
      .then((meter) => {
        const consumer = (meter as Meter & { consumer?: Consumer }).consumer
        setForm({
          meter_number: meter.meter_number,
          consumer_id: String(meter.consumer_id),
          consumer_search: consumer
            ? `${consumer.name} (${consumer.consumer_code})`
            : `Consumer #${meter.consumer_id}`,
          meter_type: meter.meter_type,
          initial_reading: String(meter.initial_reading),
          current_reading: String(meter.current_reading),
          installation_date: meter.installation_date ?? '',
          status: meter.status,
          location_description: meter.location_description ?? '',
        })
      })
      .catch(() => navigate('/meter-reading'))
      .finally(() => setLoading(false))
  }, [id, navigate])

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
        current_reading: Number(form.current_reading || form.initial_reading),
        installation_date: form.installation_date || null,
        status: form.status,
        location_description: form.location_description || null,
      }
      await updateMeter(Number(id), payload as Partial<Meter>)
      setShowSuccess(true)
      setTimeout(() => navigate('/meter-reading'), 1400)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to update meter'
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
      title="Edit Meter"
      description="Update meter information and assignment."
      backTo="/meter-reading"
      maxWidth="5xl"
      success={{
        show: showSuccess,
        message: 'Meter updated successfully',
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
              <p className="mt-1.5 text-xs font-semibold text-emerald-600">
                Consumer selected
              </p>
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
            Update Meter
          </button>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
