import { useParams, Link } from 'react-router-dom'
import { getMockComplaints } from '@/mocks/mockData'
import { StatusBadge } from '@/components/shared/StatusBadge'

export default function ConsumerComplaintDetailPage() {
  const { id } = useParams()
  const complaint = getMockComplaints().find((c) => c.id === Number(id))

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Complaint not found.</p>
        <Link to="/consumer/complaints" className="mt-2 text-sky-600 text-sm font-semibold">
          ← Back to complaints
        </Link>
      </div>
    )
  }

  const steps = [
    { key: 'pending', label: 'Submitted' },
    { key: 'in_progress', label: 'In progress' },
    { key: 'resolved', label: 'Resolved' },
    { key: 'closed', label: 'Closed' },
  ]

  const currentIdx = steps.findIndex((s) => s.key === complaint.status)

  return (
    <div className="space-y-6">
      <Link to="/consumer/complaints" className="text-sm font-semibold text-sky-600 hover:underline">
        ← Back to complaints
      </Link>

      <div className="card">
        <div className="card-body space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-sm text-sky-700">{complaint.ticket_number}</p>
              <h1 className="text-xl font-bold text-slate-900">{complaint.subject}</h1>
            </div>
            <StatusBadge status={complaint.status} />
          </div>
          <p className="text-sm text-slate-600">{complaint.description}</p>
          {complaint.resolution_notes && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm">
              <p className="font-bold text-emerald-800">Resolution</p>
              <p className="mt-1 text-emerald-900">{complaint.resolution_notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-sm font-bold">Status timeline</h3>
        </div>
        <div className="card-body">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            {steps.map((step, i) => (
              <div
                key={step.key}
                className={`flex items-center gap-2 text-sm ${
                  i <= currentIdx ? 'text-sky-700 font-semibold' : 'text-slate-400'
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs ${
                    i <= currentIdx ? 'bg-sky-600 text-white' : 'bg-slate-200'
                  }`}
                >
                  {i + 1}
                </span>
                {step.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
