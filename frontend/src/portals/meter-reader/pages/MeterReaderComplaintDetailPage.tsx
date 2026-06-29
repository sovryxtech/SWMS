import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, User, FileText, Clock, AlertTriangle,
  CheckCircle2, MessageSquare, Camera, MapPin,
  UserCheck, Loader2,
} from 'lucide-react'
import {
  fetchComplaints,
  updateComplaint,
  resolveComplaint,
} from '@/modules/complaints/services/complaintService'
import type { Complaint } from '@/types'
import { useT } from '@/i18n'

const PRIORITY_COLOR: Record<string, string> = {
  high:   'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low:    'bg-blue-100 text-blue-700',
}

const STATUS_COLOR: Record<string, string> = {
  pending:     'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  resolved:    'bg-emerald-100 text-emerald-700',
  closed:      'bg-slate-100 text-slate-600',
}

function formatDate(isoDate: string) {
  const d = new Date(isoDate)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(isoDate: string) {
  const d = new Date(isoDate)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export default function MeterReaderComplaintDetailPage() {
  const t = useT() as any
  const navigate = useNavigate()
  const { ticketNo } = useParams<{ ticketNo: string }>()

  const [complaint, setComplaint] = useState<Complaint | null>(null)
  const [loading, setLoading] = useState(true)

  const [notes, setNotes] = useState('')
  const [newStatus, setNewStatus] = useState<'pending' | 'in_progress' | 'resolved'>('pending')
  const [photo, setPhoto] = useState<File | null>(null)
  const [updating, setUpdating] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!ticketNo) { setLoading(false); return }
    fetchComplaints({ search: ticketNo, per_page: 1 })
      .then((res) => {
        const found = res.data?.find(
          (c) => c.ticket_number.toLowerCase() === ticketNo.toLowerCase()
        ) ?? null
        setComplaint(found)
        if (found) setNewStatus(found.status as any)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [ticketNo])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!complaint) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <h2 className="text-lg font-bold text-slate-700">{t('complaintNotFound')}</h2>
          <p className="text-sm text-slate-500 mt-1">{t('complaintNotFoundDesc')}</p>
          <button
            onClick={() => navigate('/meter-reader/complaints')}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('backToComplaints')}
          </button>
        </div>
      </div>
    )
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Photo must be less than 10MB')
        return
      }
      setPhoto(file)
    }
  }

  const handleUpdate = async () => {
    if (!notes.trim()) {
      alert(t('enterResolutionNotes') || 'Please add resolution notes')
      return
    }

    setUpdating(true)
    try {
      if (newStatus === 'resolved') {
        await resolveComplaint(complaint.id, notes.trim())
      } else {
        await updateComplaint(complaint.id, { status: newStatus })
      }
      setSuccess(true)
      setTimeout(() => {
        navigate('/meter-reader/complaints')
      }, 2000)
    } catch {
      alert(t('failedUpdateComplaint') || 'Failed to update complaint')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <button
          onClick={() => navigate('/meter-reader/complaints')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1 w-full sm:w-auto">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t('complaintDetails')}</h1>
          <p className="mt-0.5 text-sm text-slate-500">{t('viewAndManageComplaints')}</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
            STATUS_COLOR[complaint.status]
          }`}>
            {complaint.status === 'pending' && <Clock className="h-3 w-3" />}
            {complaint.status === 'in_progress' && <AlertTriangle className="h-3 w-3" />}
            {complaint.status === 'resolved' && <CheckCircle2 className="h-3 w-3" />}
            {t(complaint.status) || complaint.status.replace('_', ' ')}
          </span>
          <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
            PRIORITY_COLOR[complaint.priority]
          }`}>
            {t(complaint.priority) || complaint.priority}
          </span>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3">
          <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
          <p className="text-sm font-semibold text-blue-800">{t('complaintUpdatedSuccess') || 'Complaint updated successfully! Redirecting...'}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-5">
        {/* Main content */}
        <div className="space-y-5">
          {/* Complaint Information */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-800">{t('complaintInformation')}</h2>
              </div>
            </div>
            <div className="p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">{t('ticketNo')}</label>
                  <p className="text-sm font-bold text-slate-900 font-mono">{complaint.ticket_number}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">{t('category')}</label>
                  <p className="text-sm font-bold text-slate-900">{t(complaint.category) || complaint.category || t('general')}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">{t('createdDate')}</label>
                  <p className="text-sm font-bold text-slate-900">
                    {formatDate(complaint.created_at)}, {formatTime(complaint.created_at)}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">{t('assignedTo')}</label>
                  <p className="text-sm font-bold text-slate-900">{complaint.assignedTo?.name ?? complaint.assigned_to ?? t('unassigned')}</p>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">{t('subject')}</label>
                <p className="text-base font-bold text-slate-900">{complaint.subject}</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">{t('description')}</label>
                <p className="text-sm text-slate-700 leading-relaxed">{complaint.description}</p>
              </div>

              {complaint.consumer?.address && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1 flex items-center gap-1">
                    <MapPin className="h-3 w-3" />{t('address')}
                  </label>
                  <p className="text-sm text-slate-700">{complaint.consumer.address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Status Update Section */}
          {complaint.status !== 'resolved' && complaint.status !== 'closed' && (
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-800">{t('changeStatus') || 'Update Status'}</h2>
                </div>
              </div>
              <div className="p-5 space-y-4">
                {/* Status Radio Buttons */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-2">{t('changeStatus')}</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['pending', 'in_progress', 'resolved'] as const).map((s) => (
                      <label
                        key={s}
                        className={`flex items-center gap-2 rounded-lg border cursor-pointer px-4 py-3 text-xs font-semibold transition ${
                          newStatus === s
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="status"
                          value={s}
                          checked={newStatus === s}
                          onChange={() => setNewStatus(s)}
                          className="sr-only"
                        />
                        <span className={`h-3.5 w-3.5 rounded-full border-2 flex-shrink-0 ${
                          newStatus === s ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                        }`} />
                        <span className="capitalize">{t(s) || s.replace('_', ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Resolution Notes */}
                 <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-2">
                    {t('resolutionNotes')} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition resize-none min-h-[120px]"
                    placeholder={t('resolutionNotesPlaceholder')}
                  />
                </div>

                {/* Photo Upload */}
                 <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-2">
                    {t('uploadPhoto')} <span className="text-slate-400">({t('optional')})</span>
                  </label>
                  <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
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
                        <Camera className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                        <p className="text-xs font-semibold text-slate-600">{t('clickToUploadEvidence') || 'Click to upload evidence'}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{t('imageFormatInfo') || 'JPG, PNG up to 10MB'}</p>
                      </div>
                    )}
                  </label>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={() => navigate('/meter-reader/complaints')}
                    className="flex-1 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={handleUpdate}
                    disabled={!notes.trim() || updating}
                    className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {updating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t('updating') || 'Updating...'}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        {t('saveUpdate')}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Activity Timeline */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-purple-600" />
                  <h2 className="text-sm font-bold text-slate-800">{t('activityTimeline')}</h2>
                </div>
              </div>
            <div className="p-5">
              <div className="space-y-4">
                {/* Created */}
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                    <FileText className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-semibold text-slate-900">{t('complaintCreated')}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(complaint.created_at)} at {formatTime(complaint.created_at)}
                    </p>
                  </div>
                </div>

                {/* Assigned */}
                {complaint.assigned_to && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100">
                      <UserCheck className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm font-semibold text-slate-900">
                        {t('assignedToLabel', { name: complaint.assignedTo?.name ?? complaint.assigned_to })}
                      </p>
                      <p className="text-xs text-slate-500">{t('systemAssigned')}</p>
                    </div>
                  </div>
                )}

                {/* In Progress */}
                {complaint.status === 'in_progress' && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100">
                      <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm font-semibold text-slate-900">{t('workInProgress')}</p>
                      <p className="text-xs text-slate-500">{t('technicianWorking')}</p>
                    </div>
                  </div>
                )}

                {/* Resolved */}
                {complaint.status === 'resolved' && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                      <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm font-semibold text-slate-900">{t('complaintResolved')}</p>
                      <p className="text-xs text-slate-500">{t('issueFixed')}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Consumer Information */}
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
                <p className="text-sm font-bold text-slate-900 mt-0.5">{complaint.consumer?.name ?? 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('consumerId')}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{complaint.consumer?.consumer_code ?? 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('mobileNumber')}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{complaint.consumer?.phone ?? 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('address')}</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{complaint.consumer?.address ?? 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-800">{t('quickActions')}</h3>
            </div>
            <div className="p-4 space-y-2">
              <button
                onClick={() => navigate(`/meter-reader/consumer/${complaint.consumer_id}`)}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition text-left"
              >
                {t('viewConsumerDetails')}
              </button>
              <button
                onClick={() => navigate(`/meter-reader/reading/${complaint.consumer_id}`)}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition text-left"
              >
                {t('takeReading')}
              </button>
              <button
                onClick={() => navigate(`/meter-reader/collect-payment/${complaint.consumer?.consumer_code ?? complaint.consumer_id}`)}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition text-left"
              >
                {t('collectPayment')}
              </button>
            </div>
          </div>

          {/* Complaint Stats */}
          <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-blue-50 to-purple-50 p-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">{t('priorityLevel')}</span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                  PRIORITY_COLOR[complaint.priority]
                }`}>
                  {t(complaint.priority) || complaint.priority}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">{t('status')}</span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                  STATUS_COLOR[complaint.status]
                }`}>
                  {t(complaint.status) || complaint.status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">{t('category')}</span>
                <span className="text-xs font-bold text-slate-900">{t(complaint.category) || complaint.category || t('general')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
