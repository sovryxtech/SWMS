import { useState } from 'react'
import {
  CheckSquare, Clock, AlertTriangle, CheckCircle2,
  Circle, PlayCircle, Gauge, MapPin, FileText, User,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type TaskStatus  = 'pending' | 'in_progress' | 'completed'
type TaskPriority = 'high' | 'medium' | 'low'

interface Task {
  id: number
  title: string
  description: string
  type: 'reading' | 'inspection' | 'complaint' | 'report'
  consumer_code?: string
  consumer_name?: string
  priority: TaskPriority
  status: TaskStatus
  due_date: string
  address?: string
}

const TODAY = new Date().toISOString().slice(0, 10)

const SEED_TASKS: Task[] = [
  { id: 1, title: 'Meter reading — CNS-DEMO001',   description: 'Record monthly meter reading for Ram Bahadur Thapa', type: 'reading',    consumer_code: 'CNS-DEMO001', consumer_name: 'Ram Bahadur Thapa',   priority: 'high',   status: 'pending',     due_date: TODAY,            address: 'Ward 3, Main Road' },
  { id: 2, title: 'Meter reading — CNS-DEMO002',   description: 'Record monthly meter reading for Sita Devi Sharma', type: 'reading',    consumer_code: 'CNS-DEMO002', consumer_name: 'Sita Devi Sharma',    priority: 'high',   status: 'in_progress', due_date: TODAY,            address: 'Ward 2, Lakeside Road' },
  { id: 3, title: 'Inspect leaking pipe — Ward 3', description: 'Consumer reported a leak near the meter. Visit and inspect.', type: 'inspection', priority: 'high',   status: 'pending',     due_date: TODAY,            address: 'Ward 3, Near pipe junction' },
  { id: 4, title: 'Meter reading — CNS-WARD4-108', description: 'Record commercial meter reading for Krishna General Store', type: 'reading', consumer_code: 'CNS-WARD4-108', consumer_name: 'Krishna General Store', priority: 'medium', status: 'pending', due_date: TODAY, address: 'Ward 4, Market Chowk' },
  { id: 5, title: 'Submit daily report',           description: 'Complete and submit the daily field readings report before 5 PM', type: 'report', priority: 'medium', status: 'pending',   due_date: TODAY },
  { id: 6, title: 'Resolve complaint TKT-DEMO001', description: 'Investigate and resolve low water pressure complaint in Ward 3', type: 'complaint', priority: 'medium', status: 'in_progress', due_date: TODAY },
  { id: 7, title: 'Meter reading — CNS-WARD1-022', description: 'Record meter reading for Gita Kumari Rai', type: 'reading', consumer_code: 'CNS-WARD1-022', consumer_name: 'Gita Kumari Rai', priority: 'low', status: 'completed', due_date: TODAY, address: 'Ward 1, Hillside Tole' },
]

const TYPE_ICON = {
  reading:    Gauge,
  inspection: AlertTriangle,
  complaint:  FileText,
  report:     CheckSquare,
}
const TYPE_COLOR = {
  reading:    'bg-emerald-100 text-emerald-700',
  inspection: 'bg-rose-100 text-rose-700',
  complaint:  'bg-amber-100 text-amber-700',
  report:     'bg-blue-100 text-blue-700',
}
const PRIORITY_COLOR = {
  high:   'bg-rose-100 text-rose-700',
  medium: 'bg-amber-100 text-amber-700',
  low:    'bg-slate-100 text-slate-600',
}
const STATUS_CYCLE: Record<TaskStatus, TaskStatus> = {
  pending:     'in_progress',
  in_progress: 'completed',
  completed:   'completed',
}

export default function MeterReaderTasksPage() {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS)
  const [filter, setFilter] = useState<'all' | TaskStatus>('all')

  const advance = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => t.id === id ? { ...t, status: STATUS_CYCLE[t.status] } : t)
    )
  }

  const filtered = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)

  const counts = {
    total:      tasks.length,
    pending:    tasks.filter((t) => t.status === 'pending').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    completed:  tasks.filter((t) => t.status === 'completed').length,
  }

  const progress = Math.round((counts.completed / counts.total) * 100)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">My Tasks</h1>
        <p className="text-sm text-slate-500">Today's field assignments and tasks</p>
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-slate-700">Daily Progress</p>
          <p className="text-sm font-bold text-emerald-600">{counts.completed}/{counts.total} completed</p>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100">
          <div
            className="h-2.5 rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { label: 'Pending',     value: counts.pending,    color: 'text-amber-600' },
            { label: 'In Progress', value: counts.inProgress, color: 'text-blue-600' },
            { label: 'Completed',   value: counts.completed,  color: 'text-emerald-600' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
              filter === f
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {filtered.map((task) => {
          const Icon = TYPE_ICON[task.type]
          const isDone = task.status === 'completed'
          return (
            <div
              key={task.id}
              className={`rounded-xl border bg-white shadow-sm transition ${isDone ? 'border-slate-100 opacity-75' : 'border-slate-200 hover:border-slate-300'}`}
            >
              <div className="flex items-start gap-4 p-4">
                {/* Status icon */}
                <div className="mt-0.5 shrink-0">
                  {task.status === 'completed'  && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                  {task.status === 'in_progress' && <PlayCircle className="h-5 w-5 text-blue-500" />}
                  {task.status === 'pending'     && <Circle className="h-5 w-5 text-slate-300" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${TYPE_COLOR[task.type]}`}>
                      <Icon className="h-2.5 w-2.5" />
                      {task.type}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PRIORITY_COLOR[task.priority]}`}>
                      {task.priority}
                    </span>
                    {task.status === 'in_progress' && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">In Progress</span>
                    )}
                  </div>
                  <p className={`font-semibold text-sm ${isDone ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                  {task.address && (
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="h-3 w-3" /> {task.address}
                    </div>
                  )}
                  {task.consumer_code && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <User className="h-3 w-3" />
                      <Link
                        to={`/meter-reader/consumer/${encodeURIComponent(task.consumer_code)}`}
                        className="font-mono text-emerald-600 hover:underline"
                      >
                        {task.consumer_code}
                      </Link>
                      {task.consumer_name && <span>— {task.consumer_name}</span>}
                    </div>
                  )}
                  {task.due_date === TODAY && !isDone && (
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-600 font-semibold">
                      <Clock className="h-3 w-3" /> Due today
                    </div>
                  )}
                </div>

                {/* Action */}
                {!isDone && (
                  <button
                    onClick={() => advance(task.id)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      task.status === 'pending'
                        ? 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                        : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {task.status === 'pending' ? 'Start' : 'Complete'}
                  </button>
                )}
                {task.consumer_code && !isDone && (
                  <Link
                    to={`/meter-reader/reading/${encodeURIComponent(task.consumer_code)}`}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 ml-1"
                  >
                    Read
                  </Link>
                )}
              </div>
            </div>
          )
        })}
        {!filtered.length && (
          <div className="rounded-xl border border-slate-200 bg-white py-14 text-center shadow-sm">
            <CheckSquare className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-500">No tasks in this category.</p>
          </div>
        )}
      </div>
    </div>
  )
}
