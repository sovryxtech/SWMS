import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, User, MapPin, Upload, AlertTriangle,
  CheckCircle2, X, Search, Loader2,
} from 'lucide-react'
import { searchConsumers } from '@/modules/payments/services/paymentService'
import { createComplaint } from '@/modules/complaints/services/complaintService'
import { useT } from '@/i18n'

const COMPLAINT_TYPES = [
  'No Water Supply',
  'Meter Damage',
  'Water Leakage',
  'Low Pressure',
  'Billing Issue',
  'Connection Issue',
  'Other',
]

const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const

export default function MeterReaderRegisterComplaintPage() {
  const t = useT() as any
  const navigate = useNavigate()
  const { code } = useParams<{ code?: string }>()

  /* ─── Step 1: Search Consumer ─── */
  const [searchQuery, setSearchQuery] = useState(code ?? '')
  const [searchMode, setSearchMode] = useState<'consumer_id' | 'meter_no' | 'mobile'>('consumer_id')
  const [searching, setSearching] = useState(false)
  const [consumer, setConsumer] = useState<any>(null)

  /* ─── Step 2: Complaint Information ─── */
  const [complaintType, setComplaintType] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium')
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

  /* ─── State ─── */
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSearch = async () => {
    setError(null)
    if (!searchQuery.trim()) {
      setError(t('enterSearchValue') || 'Please enter search value')
      return
    }

    setSearching(true)
    try {
      const list = await searchConsumers(searchQuery.trim())
      let found = null

      for (const c of list) {
        if (searchMode === 'consumer_id' && c.consumer_code.toLowerCase() === searchQuery.toLowerCase()) {
          found = c; break
        }
        if (searchMode === 'meter_no' && c.meters?.some(m => m.meter_number.toLowerCase() === searchQuery.toLowerCase())) {
          found = c; break
        }
        if (searchMode === 'mobile' && c.phone?.includes(searchQuery)) {
          found = c; break
        }
      }

      if (found) {
        setConsumer(found)
      } else {
        setError(t('consumerNotFound') || 'Consumer not found')
        setConsumer(null)
      }
    } catch {
      setError(t('searchFailed') || 'Search failed. Please try again.')
      setConsumer(null)
    } finally {
      setSearching(false)
    }
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError(t('geolocationNotSupported') || 'Geolocation not supported')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6))
        setLongitude(pos.coords.longitude.toFixed(6))
        setError(null)
      },
      () => setError(t('failedToGetLocation') || 'Failed to get location')
    )
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError(t('photoSizeLimit') || 'Photo must be less than 10MB')
        return
      }
      setPhoto(file)
      setError(null)
    }
  }

  const handleSubmit = async () => {
    setError(null)

    if (!consumer) {
      setError(t('selectConsumerFirst') || 'Please search and select a consumer first')
      return
    }
    if (!complaintType) {
      setError(t('selectComplaintType') || 'Please select complaint type')
      return
    }
    if (!description.trim()) {
      setError(t('enterComplaintDescription') || 'Please enter complaint description')
      return
    }

    setSaving(true)
    try {
      await createComplaint({
        consumer_id: consumer.id,
        subject: complaintType,
        description: description.trim(),
        category: complaintType,
        priority,
      })
      setSuccess(true)
      setTimeout(() => {
        navigate('/meter-reader/complaints')
      }, 2000)
    } catch (err: any) {
      setError((err?.response?.data?.message ?? err?.message ?? t('failedRegisterComplaint')) || 'Failed to register complaint')
    } finally {
      setSaving(false)
    }
  }

  const meter = consumer?.meters?.[0] ?? null

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/meter-reader/complaints')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('registerNewComplaint')}</h1>
          <p className="mt-0.5 text-sm text-slate-500">{t('searchConsumerRegisterDesc') || 'Search consumer and register complaint'}</p>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3">
          <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
          <p className="text-sm font-semibold text-blue-800">{t('complaintRegisteredSuccess') || 'Complaint registered successfully! Redirecting...'}</p>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-3">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <p className="text-sm font-semibold text-red-800">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr,400px] gap-5">
        {/* Main form */}
        <div className="space-y-5">
          {/* Step 1: Search Consumer */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">1</div>
                <h2 className="text-sm font-bold text-slate-800">{t('searchConsumer')}</h2>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {/* Search mode tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setSearchMode('consumer_id')}
                  className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                    searchMode === 'consumer_id'
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('consumerId') || 'Consumer ID'}
                </button>
                <button
                  onClick={() => setSearchMode('meter_no')}
                  className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                    searchMode === 'meter_no'
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('meterNumber') || 'Meter No'}
                </button>
                <button
                  onClick={() => setSearchMode('mobile')}
                  className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                    searchMode === 'mobile'
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t('mobileNumber') || 'Mobile No'}
                </button>
              </div>

              {/* Search input */}
              <div className="flex gap-2">
                <input
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
                  placeholder={`${t('search')}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button
                  onClick={handleSearch}
                  disabled={searching}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  {t('search')}
                </button>
              </div>

              {/* Consumer info (if found) */}
              {consumer && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-bold text-blue-800">{t('consumerFound') || 'Consumer Found'}</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-blue-600">{t('consumerName')}:</span>
                      <span className="font-bold text-blue-900">{consumer.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-600">{t('consumerId')}:</span>
                      <span className="font-bold text-blue-900">{consumer.consumer_code}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-600">{t('meterNumber') || 'Meter No'}:</span>
                      <span className="font-bold text-blue-900">{meter?.meter_number ?? '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-600">{t('mobileNumber')}:</span>
                      <span className="font-bold text-blue-900">{consumer.phone ?? '—'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Complaint Information */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <div className="flex items-center gap-2">
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                  consumer ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'
                }`}>2</div>
                <h2 className="text-sm font-bold text-slate-800">{t('complaintInformation')}</h2>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {/* Complaint Type */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  {t('complaintType') || 'Complaint Type'} <span className="text-red-500">*</span>
                </label>
                <select
                  value={complaintType}
                  onChange={(e) => setComplaintType(e.target.value)}
                  disabled={!consumer}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition disabled:bg-slate-50"
                >
                  <option value="">{t('selectComplaintType')}</option>
                  {COMPLAINT_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  {t('priority')} <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITIES.map((p) => (
                    <label
                      key={p}
                      className={`flex items-center gap-2 rounded-lg border cursor-pointer px-4 py-3 text-xs font-semibold transition ${
                        priority === p
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      } ${!consumer ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                      <input
                        type="radio"
                        name="priority"
                        value={p}
                        checked={priority === p}
                        onChange={() => setPriority(p)}
                        disabled={!consumer}
                        className="sr-only"
                      />
                      <span className={`h-3.5 w-3.5 rounded-full border-2 flex-shrink-0 ${
                        priority === p ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                      }`} />
                      <span className="capitalize">{t(p) || p}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  {t('complaintDescription') || 'Complaint Description'} <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={!consumer}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition resize-none min-h-[120px] disabled:bg-slate-50"
                  placeholder={t('describeIssue')}
                />
              </div>

              {/* Photo Upload */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  {t('uploadPhoto') || 'Upload Photo'} <span className="text-slate-400">({t('optional') || 'Optional'})</span>
                </label>
                <div className="flex gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      disabled={!consumer}
                      className="sr-only"
                    />
                    {photo ? (
                      <div className="text-center">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-blue-600 mb-2" />
                        <p className="text-xs font-semibold text-blue-700">{photo.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{(photo.size / 1024).toFixed(1)} KB</p>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Upload className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                        <p className="text-xs font-semibold text-slate-600">{t('clickToUpload') || 'Click to upload'}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG up to 10MB</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  {t('gpsCoordinates')} <span className="text-slate-400">({t('optional') || 'Optional'})</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder={t('latitude')}
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    disabled={!consumer}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition disabled:bg-slate-50"
                  />
                  <input
                    type="text"
                    placeholder={t('longitude')}
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    disabled={!consumer}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition disabled:bg-slate-50"
                  />
                </div>
                <button
                  onClick={handleGetLocation}
                  disabled={!consumer}
                  className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition disabled:opacity-50"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {t('getCurrentLocation') || 'Get Current Location'}
                </button>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/meter-reader/complaints')}
              className="flex-1 rounded-xl border border-slate-300 bg-white py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              {t('cancel')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={!consumer || !complaintType || !description.trim() || saving}
              className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t('saving') || 'Saving...'}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {t('saveGenerateTicket') || 'Save & Generate Ticket'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Consumer Information */}
          {consumer && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-blue-600">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-white" />
                  <h3 className="text-sm font-bold text-white">{t('consumerInformation')}</h3>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('consumerName')}</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{consumer.name}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('consumerId')}</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{consumer.consumer_code}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('meterNumber') || 'Meter No'}</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{meter?.meter_number ?? '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('mobileNumber')}</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{consumer.phone ?? '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('address')}</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{consumer.address ?? '—'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
