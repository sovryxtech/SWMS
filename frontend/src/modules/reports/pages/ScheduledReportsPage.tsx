import { useState, useEffect } from 'react'
import { Clock, Plus, Play, Pause, Trash2, Mail } from 'lucide-react'
import { SectionHeader } from '@/components/admin'
import { Button } from '@/components/ui'
import type { ScheduledReportItem } from '../services/reportService'
import { fetchScheduledReports, toggleScheduledReport, deleteScheduledReport } from '../services/reportService'

export default function ScheduledReportsPage() {
  const [scheduled, setScheduled] = useState<ScheduledReportItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetchScheduledReports()
      setScheduled(Array.isArray(res) ? res : [])
    } catch {
      setScheduled([])
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleToggle = async (id: number) => {
    await toggleScheduledReport(id)
    load()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this schedule?')) return
    await deleteScheduledReport(id)
    load()
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Scheduled Reports"
        description="Automate report generation and email delivery on a recurring basis."
        actions={
          <Button variant="primary" size="sm" disabled>
            <Plus className="h-4 w-4" /> New Schedule
          </Button>
        }
      />

      {loading ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-400">Loading…</p>
        </div>
      ) : scheduled.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
          <div className="text-center">
            <Clock className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm text-slate-400">No schedules configured</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {scheduled.map((s) => (
            <div key={s.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${s.enabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                <Clock className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-slate-900">{s.name}</h4>
                <p className="text-xs text-slate-500">
                  {s.frequency.charAt(0).toUpperCase() + s.frequency.slice(1)} · Next: {s.next_run_at ? new Date(s.next_run_at).toLocaleDateString() : 'N/A'} · Last sent: {s.last_sent_at ? new Date(s.last_sent_at).toLocaleDateString() : 'Never'}
                </p>
                <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <Mail className="h-3 w-3" />
                  {(s.recipients ?? []).join(', ')}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => handleToggle(s.id)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                    s.enabled ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {s.enabled ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button type="button" onClick={() => handleDelete(s.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
