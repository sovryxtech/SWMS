import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addMockComplaint, getMockComplaints } from '@/mocks/mockData'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shared/StatusBadge'

export default function ConsumerComplaintsPage() {
  const navigate = useNavigate()
  const [refresh, setRefresh] = useState(0)
  const complaints = getMockComplaints()
  void refresh

  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('supply')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setTimeout(() => {
      const c = addMockComplaint(subject, description, category)
      setSubject('')
      setDescription('')
      setSubmitting(false)
      setRefresh((n) => n + 1)
      navigate(`/consumer/complaints/${c.id}`)
    }, 400)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Complaints</h1>

      <div className="card">
        <div className="card-header">
          <h3 className="text-sm font-bold">Submit a complaint</h3>
        </div>
        <form onSubmit={handleSubmit} className="card-body space-y-4">
          <div>
            <label className="filter-label">Category</label>
            <select
              className="form-select mt-1"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="supply">Water supply</option>
              <option value="billing">Billing</option>
              <option value="leakage">Leakage</option>
              <option value="quality">Water quality</option>
              <option value="general">General</option>
            </select>
          </div>
          <div>
            <label className="filter-label">Subject</label>
            <input
              className="form-input mt-1"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div>
            <label className="filter-label">Description</label>
            <textarea
              className="form-input mt-1 min-h-[100px]"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" loading={submitting}>
            Submit complaint
          </Button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <div className="card-header">
          <h3 className="text-sm font-bold">Your complaints</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c.id}>
                <td className="font-mono text-xs">{c.ticket_number}</td>
                <td>{c.subject}</td>
                <td>
                  <StatusBadge status={c.status} />
                </td>
                <td>{c.created_at.slice(0, 10)}</td>
                <td>
                  <Link
                    to={`/consumer/complaints/${c.id}`}
                    className="text-xs font-semibold text-sky-600 hover:underline"
                  >
                    Track
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
