import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckSquare, Clock, AlertTriangle, CheckCircle2, X,
  Circle, PlayCircle, Gauge, MapPin, FileText, User,
  Search, RefreshCw, Download, ChevronLeft, ChevronRight,
  Camera, Upload, RotateCcw,
} from 'lucide-react'

type TaskStatus  = 'pending' | 'in_progress' | 'completed' | 'cancelled'
type TaskPriority = 'high' | 'medium' | 'low'

interface Task {
  id: string
  task_type: 'Meter Reading' | 'Complaint' | 'Collection Visit' | 'Meter Verification' | 'Meter Replacement' | 'Reconnection' | 'Inspection Visit'
  consumer_code: string
  consumer_name: string
  priority: TaskPriority
  status: TaskStatus
  assigned_date: string
  due_date: string
  description: string
  address?: string
  assigned_by?: string
}

const TODAY = new Date().toISOString().slice(0, 10)

const SEED_TASKS: Task[] = [
  { id: 'TSK-001', task_type: 'Meter Reading',      consumer_code: 'CON-2026-0125', consumer_name: 'Ram Sharma',       priority: 'medium', status: 'pending',     assigned_date: '2026-05-15T09:00:00', due_date: '2026-05-16', description: 'Take monthly meter reading and update payment if available.', address: 'Kathmandu-16, New Baneshwor', assigned_by: 'Admin' },
  { id: 'TSK-002', task_type: 'Complaint',          consumer_code: 'CON-2026-0132', consumer_name: 'Sita Sharma',      priority: 'high',   status: 'in_progress', assigned_date: '2026-05-15T08:30:00', due_date: '2026-05-15', description: 'Resolve water supply issue',                                        address: 'Lalitpur-12, Kupondole',      assigned_by: 'Hari Technician' },
  { id: 'TSK-003', task_type: 'Collection Visit',   consumer_code: 'CON-2026-0168', consumer_name: 'Bish nu Karki',    priority: 'high',   status: 'pending',     assigned_date: '2026-05-14T04:30:00', due_date: '2026-05-15', description: 'Collect outstanding payment',                                        address: 'Bhaktapur-08, Durbar Square', assigned_by: 'Suresh Technician' },
  { id: 'TSK-004', task_type: 'Meter Verification', consumer_code: 'CON-2026-1954', consumer_name: 'Maya Rai',         priority: 'low',    status: 'completed',   assigned_date: '2026-05-14T10:35:00', due_date: '2026-05-16', description: 'Verify meter accuracy',                                              address: 'Pokhara-10, Lakeside',        assigned_by: 'Hari Technician' },
  { id: 'TSK-005', task_type: 'Meter Replacement',  consumer_code: 'CON-2026-0160', consumer_name: 'Deepak Lama',      priority: 'medium', status: 'in_progress', assigned_date: '2026-05-13T02:00:00', due_date: '2026-05-17', description: 'Replace faulty meter',                                               address: 'Kathmandu-11, Balaju',        assigned_by: 'Suresh Technician' },
  { id: 'TSK-006', task_type: 'Reconnection',       consumer_code: 'CON-2026-0145', consumer_name: 'Anita Tamang',     priority: 'low',    status: 'pending',     assigned_date: '2026-05-13T01:00:00', due_date: '2026-05-16', description: 'Reconnect water supply after payment',                               address: 'Lalitpur-05, Sanepa',         assigned_by: 'Hari Technician' },
  { id: 'TSK-007', task_type: 'Inspection Visit',    consumer_code: 'CON-2026-0112', consumer_name: 'Krishna Gupta',    priority: 'medium', status: 'completed',   assigned_date: '2026-05-12T04:00:00', due_date: '2026-05-15', description: 'Inspect meter installation',                                        address: 'Kathmandu-32, Thamel',        assigned_by: 'Admin' },
]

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

const STATUS_ICON_MAP: Record<TaskStatus, { icon: React.ReactNode; color: string }> = {
  pending:     { icon: <Clock className="h-3.5 w-3.5" />, color: 'text-amber-600' },
  in_progress: { icon: <PlayCircle className="h-3.5 w-3.5" />, color: 'text-blue-600' },
  completed:   { icon: <CheckCircle2 className="h-3.5 w-3.5" />, color: 'text-emerald-600' },
  cancelled:   { icon: <X className="h-3.5 w-3.5" />, color: 'text-slate-500' },
}

const PRIORITY_COLOR: Record<TaskPriority, string> = {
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
  task: Task
  idx: number
  onView: (t: Task) => void
}) {
  const typeInfo = TYPE_ICON_MAP[task.task_type] ?? TYPE_ICON_MAP['Meter Reading']
  const statusInfo = STATUS_ICON_MAP[task.status]
  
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
          PRIORITY_COLOR[task.priority]
        }`}>
          {task.priority}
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
            {task.status.replace('_', ' ')}
          </span>
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">{task.assigned_by ?? 'Unassigned'}</td>
      <td className="px-4 py-3">
        <button
          onClick={() => onView(task)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition active:scale-[0.97]"
        >
          {task.status === 'pending' ? 'Start' : 'View'}
        </button>
      </td>
    </tr>
  )
}

/* ─── Task Details Side Panel ──────────────────────────────────── */
function TaskDetailsPanel({ task, onClose, onUpdate }: {
  task: Task
  onClose: () => void
  onUpdate: (status: TaskStatus) => void
}) {
  const [notes, setNotes] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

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

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between bg-white">
        <h2 className="text-lg font-bold text-slate-900">Task Details</h2>
        <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Consumer Information */}
        <div className="rounded-xl border border-slate-200 bg-emerald-50 overflow-hidden">
          <div className="border-b border-emerald-200 px-4 py-2.5 bg-emerald-600">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-white" />
              <h3 className="text-sm font-bold text-white">Consumer Information</h3>
            </div>
          </div>
          <div className="p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-emerald-600">Consumer Name:</span>
              <span className="font-bold text-emerald-900">{task.consumer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-600">Consumer ID:</span>
              <span className="font-bold text-emerald-900">{task.consumer_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-600">Mobile Number:</span>
              <span className="font-bold text-emerald-900">9801234567</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-600">Address:</span>
              <span className="font-bold text-emerald-900">{task.address ?? '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-600">Meter No:</span>
              <span className="font-bold text-emerald-900">MTR-00852</span>
            </div>
          </div>
        </div>

        {/* Task Information */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-2.5 bg-blue-600">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-white" />
              <h3 className="text-sm font-bold text-white">Task Information</h3>
            </div>
          </div>
          <div className="p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Task ID:</span>
              <span className="font-bold text-slate-900">{task.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Task Type:</span>
              <span className="font-bold text-slate-900">{task.task_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Priority:</span>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_COLOR[task.priority]}`}>
                {task.priority}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned By:</span>
              <span className="font-bold text-slate-900">{task.assigned_by ?? 'Admin'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Assigned Date:</span>
              <span className="font-bold text-slate-900">{formatDate(task.assigned_date)} {formatTime(task.assigned_date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Due Date:</span>
              <span className="font-bold text-slate-900">{formatDate(task.due_date)}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h4 className="text-xs font-bold text-slate-700 mb-2">Description</h4>
          <p className="text-xs text-slate-600">{task.description}</p>
        </div>

        {/* Status Update */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-2.5">
            <h4 className="text-xs font-bold text-slate-700">Status Update</h4>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex gap-2">
              <label className={`flex-1 flex items-center gap-2 rounded-lg border cursor-pointer px-3 py-2.5 text-xs font-semibold transition ${
                task.status === 'pending' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600'
              }`}>
                <input type="radio" name="status" checked={task.status === 'pending'} readOnly className="sr-only" />
                <span className={`h-3 w-3 rounded-full border-2 ${task.status === 'pending' ? 'border-amber-500 bg-amber-500' : 'border-slate-300'}`} />
                Pending
              </label>
              <label className={`flex-1 flex items-center gap-2 rounded-lg border cursor-pointer px-3 py-2.5 text-xs font-semibold transition ${
                task.status === 'in_progress' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600'
              }`}>
                <input type="radio" name="status" checked={task.status === 'in_progress'} readOnly className="sr-only" />
                <span className={`h-3 w-3 rounded-full border-2 ${task.status === 'in_progress' ? 'border-blue-500 bg-blue-500' : 'border-slate-300'}`} />
                In Progress
              </label>
            </div>
            <div className="flex gap-2">
              <label className={`flex-1 flex items-center gap-2 rounded-lg border cursor-pointer px-3 py-2.5 text-xs font-semibold transition ${
                task.status === 'completed' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600'
              }`}>
                <input type="radio" name="status" checked={task.status === 'completed'} readOnly className="sr-only" />
                <span className={`h-3 w-3 rounded-full border-2 ${task.status === 'completed' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`} />
                Completed
              </label>
              <label className={`flex-1 flex items-center gap-2 rounded-lg border cursor-pointer px-3 py-2.5 text-xs font-semibold transition ${
                task.status === 'cancelled' ? 'border-slate-500 bg-slate-50 text-slate-700' : 'border-slate-200 bg-white text-slate-600'
              }`}>
                <input type="radio" name="status" checked={task.status === 'cancelled'} readOnly className="sr-only" />
                <span className={`h-3 w-3 rounded-full border-2 ${task.status === 'cancelled' ? 'border-slate-500 bg-slate-500' : 'border-slate-300'}`} />
                Cancelled
              </label>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add work notes..."
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition resize-none min-h-[80px]"
          />
        </div>

        {/* Upload Evidence */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">Upload Evidence</label>
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition">
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
            {photo ? (
              <div className="text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
                <p className="text-xs font-semibold text-emerald-700">{photo.name}</p>
              </div>
            ) : (
              <div className="text-center">
                <Camera className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                <p className="text-xs font-semibold text-slate-600">Take Photo / Upload Image</p>
                <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG up to 10MB</p>
              </div>
            )}
          </label>
        </div>

        {/* Location */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">Location</label>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              placeholder="Latitude"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            />
            <input
              type="text"
              placeholder="Longitude"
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
            Current Location Captured
          </button>
          {latitude && longitude && (
            <p className="mt-2 text-xs text-emerald-600 font-semibold">
              Lat: {latitude}, Long: {longitude}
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
          Close
        </button>
        <button
          onClick={() => onUpdate('completed')}
          className="flex-[2] rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition"
        >
          <CheckCircle2 className="inline h-4 w-4 mr-2" />
          Save Update & Complete Task
        </button>
      </div>
    </div>
  )
}

export default function MeterReaderTasksPage() {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  /* ─── filters ─── */
  const [query,    setQuery]    = useState('')
  const [taskType, setTaskType] = useState('')
  const [priority, setPriority] = useState('')
  const [status,   setStatus]   = useState('')
  const [searched, setSearched] = useState(false)
  const [page,     setPage]     = useState(1)

  /* ─── filtered list ─── */
  const filtered = useMemo(() => {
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
  }, [tasks, query, taskType, priority, status, searched])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSearch = () => { setSearched(true); setPage(1) }
  const handleReset  = () => { setQuery(''); setTaskType(''); setPriority(''); setStatus(''); setSearched(false); setPage(1) }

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

  const statCards = [
    { label: 'Total Tasks',  value: String(stats.total),      sub: 'All assigned tasks', color: 'text-blue-600',    bg: 'bg-blue-50',    icon: '📋' },
    { label: 'Pending',      value: String(stats.pending),    sub: 'Tasks pending',      color: 'text-orange-600', bg: 'bg-orange-50', icon: '⏳' },
    { label: 'In Progress',  value: String(stats.inProgress), sub: 'Tasks in progress',  color: 'text-amber-600',  bg: 'bg-amber-50',  icon: '🔄' },
    { label: 'Completed',    value: String(stats.completed),  sub: 'Tasks completed',    color: 'text-emerald-600',bg: 'bg-emerald-50',icon: '✅' },
  ]

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Tasks</h1>
        <p className="mt-0.5 text-sm text-slate-500">View and manage all tasks assigned to you</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${s.bg}`}>
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 truncate">{s.label}</p>
                <p className={`text-lg font-extrabold leading-tight ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-slate-400">{s.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search panel */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800">Search task by ID, consumer name, type...</h2>
        </div>
        <div className="p-4 sm:p-5 space-y-4">
          {/* Search input */}
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100 transition"
            placeholder="Search by task ID, consumer name, consumer ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          {/* Filter row */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-3">
            {/* Task Type */}
            <div className="w-full sm:min-w-[140px] sm:w-auto">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Task Type</label>
              <select value={taskType} onChange={(e) => setTaskType(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                <option value="">All Types</option>
                <option value="Meter Reading">Meter Reading</option>
                <option value="Complaint">Complaint</option>
                <option value="Collection Visit">Collection Visit</option>
                <option value="Meter Verification">Meter Verification</option>
                <option value="Meter Replacement">Meter Replacement</option>
                <option value="Reconnection">Reconnection</option>
                <option value="Inspection Visit">Inspection Visit</option>
              </select>
            </div>
            {/* Priority */}
            <div className="w-full sm:min-w-[120px] sm:w-auto">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            {/* Status */}
            <div className="w-full sm:min-w-[120px] sm:w-auto">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-emerald-400 cursor-pointer">
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:ml-auto">
              <button onClick={handleSearch}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition">
                <Search className="h-3.5 w-3.5" />Search
              </button>
              <button onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                <RefreshCw className="h-3.5 w-3.5" />Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">My Task List</h2>
            <p className="text-[11px] text-slate-400">All tasks assigned to you</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSearched((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <RefreshCw className="h-3.5 w-3.5" />Refresh
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <Download className="h-3.5 w-3.5" />Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {['#', 'Task ID', 'Task Type', 'Consumer', 'Priority', 'Assigned Date', 'Due Date', 'Status', 'Assigned By', 'Action'].map((h) => (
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
                    <p className="text-sm font-semibold text-slate-400">No tasks found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} entries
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
                    page === p ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}>
                  {p}
                </button>
              )
            })}
            {totalPages > 5 && <span className="px-1 text-slate-400 text-xs">...</span>}
            {totalPages > 5 && (
              <button onClick={() => setPage(totalPages)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                  page === totalPages ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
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
          onUpdate={(status) => handleTaskUpdate(selectedTask.id, status)}
        />
      )}
    </div>
  )
}
