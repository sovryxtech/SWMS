import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckSquare, Clock, AlertTriangle, CheckCircle2, X,
  Circle, PlayCircle, Gauge, MapPin, FileText, User,
  Search, RefreshCw, Download, ChevronLeft, ChevronRight,
  Camera, Upload, RotateCcw, ClipboardList, Hourglass, Loader2,
} from 'lucide-react'
import { StatCard } from '@/components/shared'
import { fetchTasks, type TaskItem } from '../services/meterReaderService'
import { useT } from '@/i18n'

type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'

const PAGE_SIZE = 7

const TYPE_ICON_MAP: Record<string, { icon: React.ReactNode; color: string }> = {
  'Meter Reading':      { icon: <Gauge className="h-3.5 w-3.5" />,          color: 'text-blue-600' },
  'Complaint':          { icon: <FileText className="h-3.5 w-3.5" />,       color: 'text-red-600' },
  'Collection Visit':   { icon: <CheckSquare className="h-3.5 w-3.5" />,   color: 'text-amber-600' },
  'Meter Verification': { icon: <AlertTriangle className="h-3.5 w-3.5" />, color: 'text-purple-600' },
  'Meter Replacement':  { icon: <RotateCcw className="h-3.5 w-3.5" />,     color: 'text-orange-600' },
  'Reconnection':       { icon: <Circle className="h-3.5 w-3.5" />,        color: 'text-teal-600' },
  'Inspection Visit':   { icon: <Search className="h-3.5 w-3.5" />,        color: 'text-indigo-600' },
}

const STATUS_ICON_MAP: Record<string, { icon: React.ReactNode; color: string }> = {
  pending:     { icon: <Clock className="h-3.5 w-3.5" />, color: 'text-amber-600' },
  in_progress: { icon: <PlayCircle className="h-3.5 w-3.5" />, color: 'text-blue-600' },
  completed:   { icon: <CheckCircle2 className="h-3.5 w-3.5" />, color: 'text-emerald-600' },
  cancelled:   { icon: <X className="h-3.5 w-3.5" />, color: 'text-slate-500' },
}

const PRIORITY_COLOR: Record<string, string> = {
  high:   'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low:    'bg-blue-100 text-blue-700',
}

function formatDate(isoDate: string) {
  const d = new Date(isoDate)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(isoDate: string) {
  const d = new Date(isoDate)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

/* ─── Task Row ─────────────────────────────────────────────────── */
function TaskRow({ task, idx, onView }: {
  task: TaskItem
  idx: number
  onView: (t: TaskItem) => void
}) {
  const t = useT() as any
  const typeInfo = TYPE_ICON_MAP[task.task_type] ?? TYPE_ICON_MAP['Meter Reading']
  const statusInfo = STATUS_ICON_MAP[task.status] ?? STATUS_ICON_MAP.pending

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm">
      <td className="px-4 py-3 text-slate-500 text-xs">{idx}</td>
      <td className="px-4 py-3 font-mono text-xs text-blue-600">{task.id}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className={typeInfo.color}>{typeInfo.icon}</span>
          <span className="text-xs font-semibold text-slate-700">{task.task_type}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <p className="font-semibold text-slate-900 text-sm">{task.consumer_name}</p>
        <p className="text-[10px] text-slate-400 font-mono">{task.consumer_code}</p>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
          PRIORITY_COLOR[task.priority] ?? PRIORITY_COLOR.medium
        }`}>
          {t(task.priority) || task.priority}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        <div>{formatDate(task.assigned_date)}</div>
        <div className="text-[10px] text-slate-400">{formatTime(task.assigned_date)}</div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(task.due_date)}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className={statusInfo.color}>{statusInfo.icon}</span>
          <span className="text-xs font-semibold capitalize text-slate-700">
            {t(task.status) || task.status.replace('_', ' ')}
          </span>
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">{task.assigned_by ?? t('unassigned')}</td>
      <td className="px-4 py-3">
        <button
          onClick={() => onView(task)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition active:scale-[0.97]"
        >
          {task.status === 'pending' ? t('start') : t('view')}
        </button>
      </td>
    </tr>
  )
}

/* ─── Task Details Side Panel ──────────────────────────────────── */
function TaskDetailsPanel({ task, onClose, onUpdate }: {
  task: TaskItem
  onClose: () => void
  onUpdate: (id: string, status: TaskStatus) => void
}) {
  const t = useT() as any
  const [notes, setNotes] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [currentStatus, setCurrentStatus] = useState<TaskStatus>(task.status as TaskStatus)

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(6))
          setLongitude(pos.coords.longitude.toFixed(6))
        },
        () => alert('Failed to get location')
      )
    }
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.size <= 10 * 1024 * 1024) {
      setPhoto(file)
    }
  }

  const statusOptions: TaskStatus[] = ['pending', 'in_progress', 'completed']

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between bg-white">
        <h2 className="text-lg font-bold text-slate-900">{t('taskDetails')}</h2>
        <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Consumer Information */}
        <div className="rounded-xl border border-slate-200 bg-blue-50 overflow-hidden">
          <div className="border-b border-blue-200 px-4 py-2.5 bg-blue-600">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-white" />
              <h3 className="text-sm font-bold text-white">{t('consumerInformation')}</h3>
            </div>
          </div>
          <div className="p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-blue-600">{t('consumerName')}:</span>
              <span className="font-bold text-blue-900">{task.consumer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-600">{t('consumerId')}:</span>
              <span className="font-bold text-blue-900">{task.consumer_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-600">{t('mobileNumber')}:</span>
              <span className="font-bold text-blue-900">{task.mobile ?? 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-600">{t('address')}:</span>
              <span className="font-bold text-blue-900">{task.address ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-600">{t('meterNumber') || 'Meter No'}:</span>
              <span className="font-bold text-blue-900">{task.meter_number ?? 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Task Information */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-2.5 bg-blue-600">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-white" />
              <h3 className="text-sm font-bold text-white">{t('taskInformation')}</h3>
            </div>
          </div>
          <div className="p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">{t('taskId')}:</span>
              <span className="font-bold text-slate-900">{task.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('taskType')}:</span>
              <span className="font-bold text-slate-900">{t(task.task_type) || task.task_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('priority')}:</span>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_COLOR[task.priority] ?? PRIORITY_COLOR.medium}`}>
                {t(task.priority) || task.priority}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('assignedBy')}:</span>
              <span className="font-bold text-slate-900">{task.assigned_by ?? 'Admin'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('assignedDate')}:</span>
              <span className="font-bold text-slate-900">{formatDate(task.assigned_date)} {formatTime(task.assigned_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('dueDate')}:</span>
              <span className="font-bold text-slate-900">{formatDate(task.due_date)}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h4 className="text-xs font-bold text-slate-700 mb-2">{t('description')}</h4>
          <p className="text-xs text-slate-600">{task.description}</p>
        </div>

        {/* Status Update */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-2.5">
            <h4 className="text-xs font-bold text-slate-700">{t('statusUpdate')}</h4>
          </div>
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {statusOptions.map((s) => (
                <label
                  key={s}
                  className={`flex items-center gap-2 rounded-lg border cursor-pointer px-3 py-2.5 text-xs font-semibold transition ${
                    currentStatus === s
                      ? s === 'pending' ? 'border-amber-500 bg-amber-50 text-amber-700'
                        : s === 'in_progress' ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="taskStatus"
                    checked={currentStatus === s}
                    onChange={() => setCurrentStatus(s)}
                    className="sr-only"
                  />
                  <span className={`h-3 w-3 rounded-full border-2 ${
                    currentStatus === s
                      ? s === 'pending' ? 'border-amber-500 bg-amber-500'
                        : s === 'in_progress' ? 'border-blue-500 bg-blue-500'
                        : 'border-emerald-500 bg-emerald-500'
                      : 'border-slate-300'
                  }`} />
                  {t(s) || (s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1))}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">{t('notes')}</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('addWorkNotes')}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition resize-none min-h-[80px]"
          />
        </div>

        {/* Upload Evidence */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">{t('attachPhoto')}</label>
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition">
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
            {photo ? (
              <div className="text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-blue-600 mb-2" />
                <p className="text-xs font-semibold text-blue-700">{photo.name}</p>
              </div>
            ) : (
              <div className="text-center">
                <Camera className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                <p className="text-xs font-semibold text-slate-600">{t('attachPhoto')}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG up to 10MB</p>
              </div>
            )}
          </label>
        </div>

        {/* Location */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">{t('gpsCoordinates')}</label>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              placeholder={t('latitude')}
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            />
            <input
              type="text"
              placeholder={t('longitude')}
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>
          <button
            onClick={handleGetLocation}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            <MapPin className="h-3.5 w-3.5" />
            {t('getGPSLocation')}
          </button>
          {latitude && longitude && (
            <p className="mt-2 text-xs text-blue-600 font-semibold">
              {t('latitude')}: {latitude}, {t('longitude')}: {longitude}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 px-5 py-4 flex gap-3 bg-white">
        <button
          onClick={onClose}
          className="flex-1 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
        >
          {t('close')}
        </button>
        <button
          onClick={() => onUpdate(task.id, currentStatus)}
          className="flex-[2] rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition"
        >
          <CheckCircle2 className="inline h-4 w-4 mr-2" />
          {t('updateTask')}
        </button>
      </div>
    </div>
  )
}

export default function MeterReaderTasksPage() {
  const t = useT() as any
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null)

  /* ─── filters ─── */
  const [query,    setQuery]    = useState('')
  const [taskType, setTaskType] = useState('')
  const [priority, setPriority] = useState('')
  const [status,   setStatus]   = useState('')
  const [page,     setPage]     = useState(1)

  useEffect(() => {
    fetchTasks()
      .then(setTasks)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  /* ─── filtered list ─── */
  const filtered = (() => {
    let list = tasks
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter((t) =>
        t.id.toLowerCase().includes(q) ||
        t.consumer_name.toLowerCase().includes(q) ||
        t.consumer_code.toLowerCase().includes(q)
      )
    }
    if (taskType) list = list.filter((t) => t.task_type === taskType)
    if (priority) list = list.filter((t) => t.priority === priority)
    if (status)   list = list.filter((t) => t.status === status)
    return list
  })()

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSearch = () => setPage(1)
  const handleReset  = () => { setQuery(''); setTaskType(''); setPriority(''); setStatus(''); setPage(1) }

  const handleTaskUpdate = (taskId: string, newStatus: TaskStatus) => {
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: newStatus } : t))
    setSelectedTask(null)
  }

  /* ─── stats ─── */
  const stats = {
    total:      tasks.length,
    pending:    tasks.filter((t) => t.status === 'pending').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    completed:  tasks.filter((t) => t.status === 'completed').length,
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('myTasks') || 'My Tasks'}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{t('viewAndManageTasks') || 'View and manage all tasks assigned to you'}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('totalTasks') || 'Total Tasks'} value={String(stats.total)} icon={ClipboardList} variant="blue" status={t('allAssignedTasks') || 'All assigned tasks'} />
        <StatCard label={t('pending')} value={String(stats.pending)} icon={Hourglass} variant="amber" status={t('tasksPending') || 'Tasks pending'} />
        <StatCard label={t('inProgress')} value={String(stats.inProgress)} icon={Loader2} variant="violet" status={t('tasksInProgress') || 'Tasks in progress'} />
        <StatCard label={t('completed')} value={String(stats.completed)} icon={CheckCircle2} variant="emerald" status={t('tasksCompleted') || 'Tasks completed'} />
      </div>

      {/* Search panel */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800">{t('searchByTaskId')}</h2>
        </div>
        <div className="p-4 sm:p-5 space-y-4">
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
            placeholder={t('searchByTaskId')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3">
            <div className="w-full sm:min-w-[140px] sm:w-auto">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">{t('taskType')}</label>
              <select value={taskType} onChange={(e) => setTaskType(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                <option value="">{t('allTypes')}</option>
                <option value="Meter Reading">{t('meterReadingType')}</option>
                <option value="Complaint">{t('complaintLabel')}</option>
                <option value="Collection Visit">{t('collectionVisit')}</option>
                <option value="Meter Verification">{t('meterVerification')}</option>
                <option value="Meter Replacement">{t('meterReplacement')}</option>
                <option value="Reconnection">{t('reconnection')}</option>
                <option value="Inspection Visit">{t('inspectionVisit')}</option>
              </select>
            </div>
            <div className="w-full sm:min-w-[120px] sm:w-auto">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">{t('priority')}</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                <option value="">{t('allPriorities')}</option>
                <option value="high">{t('high')}</option>
                <option value="medium">{t('medium')}</option>
                <option value="low">{t('low')}</option>
              </select>
            </div>
            <div className="w-full sm:min-w-[120px] sm:w-auto">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">{t('status')}</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer">
                <option value="">{t('allStatus')}</option>
                <option value="pending">{t('pending')}</option>
                <option value="in_progress">{t('inProgress')}</option>
                <option value="completed">{t('completed')}</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:ml-auto">
              <button onClick={handleSearch}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition">
                <Search className="h-3.5 w-3.5" />{t('search')}
              </button>
              <button onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                <RefreshCw className="h-3.5 w-3.5" />{t('reset')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">{t('myTasks') || 'My Task List'}</h2>
            <p className="text-[11px] text-slate-400">{t('allAssignedTasks') || 'All tasks assigned to you'}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setPage(1); fetchTasks().then(setTasks).catch(() => {}) }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <RefreshCw className="h-3.5 w-3.5" />{t('refresh')}
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <Download className="h-3.5 w-3.5" />{t('export')}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {['#', t('taskId'), t('taskType'), t('consumer'), t('priority'), t('assignedDate'), t('dueDate'), t('status'), t('assignedBy'), t('action')].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((t, i) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  idx={(page - 1) * PAGE_SIZE + i + 1}
                  onView={setSelectedTask}
                />
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-14 text-center">
                    <CheckSquare className="mx-auto mb-3 h-10 w-10 text-slate-200" />
                    <p className="text-sm font-semibold text-slate-400">{t('noTasksFound')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            {t('showingEntries', { start: filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1, end: Math.min(page * PAGE_SIZE, filtered.length), total: filtered.length })}
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = i + 1
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                    page === p ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}>
                  {p}
                </button>
              )
            })}
            {totalPages > 5 && <span className="px-1 text-slate-400 text-xs">...</span>}
            {totalPages > 5 && (
              <button onClick={() => setPage(totalPages)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                  page === totalPages ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}>
                {totalPages}
              </button>
            )}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Task details side panel */}
      {selectedTask && (
        <TaskDetailsPanel
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdate}
        />
      )}
    </div>
  )
}
