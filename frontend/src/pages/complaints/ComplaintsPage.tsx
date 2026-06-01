import { useEffect, useState } from 'react'
import api from '@/api/client'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/ui/PageHeader'
import { formatDate } from '@/lib/utils'
import type { Complaint, PaginatedResponse } from '@/types'

const priorityVariant: Record<string, 'danger' | 'warning' | 'info' | 'default'> = {
  critical: 'danger',
  high: 'danger',
  medium: 'warning',
  low: 'info',
}

const statusVariant: Record<string, 'warning' | 'info' | 'success' | 'danger' | 'default'> = {
  pending: 'warning',
  in_progress: 'info',
  resolved: 'success',
  closed: 'default',
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [meta, setMeta] = useState<PaginatedResponse<Complaint>['meta'] | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    consumer_id: '',
    subject: '',
    description: '',
    category: '',
    priority: '',
  })

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = { page, per_page: 15 }
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      const res = await api.get<PaginatedResponse<Complaint>>('/complaints', { params })
      setComplaints(res.data.data)
      setMeta(res.data.meta)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComplaints()
  }, [page, statusFilter, priorityFilter])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/complaints', {
        ...form,
        consumer_id: Number(form.consumer_id),
      })
      setShowForm(false)
      setForm({ consumer_id: '', subject: '', description: '', category: '', priority: '' })
      setPage(1)
      fetchComplaints()
    } finally {
      setSubmitting(false)
    }
  }

  const handleAssign = async (id: number) => {
    const userId = prompt('Enter user ID to assign:')
    if (!userId) return
    try {
      await api.put(`/complaints/${id}/assign`, { assigned_to: Number(userId) })
      fetchComplaints()
    } catch {}
  }

  const handleResolve = async (id: number) => {
    const notes = prompt('Resolution notes:')
    try {
      await api.put(`/complaints/${id}/resolve`, { resolution_notes: notes || '' })
      fetchComplaints()
    } catch {}
  }

  const handleClose = async (id: number) => {
    if (!confirm('Close this complaint?')) return
    try {
      await api.put(`/complaints/${id}/close`)
      fetchComplaints()
    } catch {}
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Complaint Management"
        breadcrumb="Home / Complaints"
        description="Track ticket status, prioritize issues, and resolve complaints from a single interface."
        actions={<Button onClick={() => setShowForm(true)} size="sm">New Complaint</Button>}
      />

      <Card className="rounded-3xl border-gray-200">
        <CardHeader>
          <div className="flex gap-3">
            <select
              className="block rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <select
              className="block rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              value={priorityFilter}
              onChange={(e) => { setPriorityFilter(e.target.value); setPage(1) }}
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-gray-500">Loading...</div>
          ) : complaints.length === 0 ? (
            <div className="p-6 text-gray-500">No complaints found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-medium uppercase text-gray-500">
                    <th className="px-6 py-3">Ticket #</th>
                    <th className="px-6 py-3">Consumer</th>
                    <th className="px-6 py-3">Subject</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Priority</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Assigned To</th>
                    <th className="px-6 py-3">Created Date</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{c.ticket_number}</td>
                      <td className="px-6 py-4">{c.consumer?.name || `#${c.consumer_id}`}</td>
                      <td className="px-6 py-4 max-w-[200px] truncate">{c.subject}</td>
                      <td className="px-6 py-4 capitalize">{c.category || '-'}</td>
                      <td className="px-6 py-4">
                        <Badge variant={priorityVariant[c.priority] || 'default'}>{c.priority}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={statusVariant[c.status] || 'default'}>{c.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-6 py-4">{c.assignedTo?.name || '-'}</td>
                      <td className="px-6 py-4">{formatDate(c.created_at)}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          {c.status === 'pending' && (
                            <Button variant="ghost" size="sm" onClick={() => handleAssign(c.id)}>Assign</Button>
                          )}
                          {c.status === 'in_progress' && (
                            <Button variant="ghost" size="sm" onClick={() => handleResolve(c.id)}>Resolve</Button>
                          )}
                          {(c.status === 'pending' || c.status === 'in_progress' || c.status === 'resolved') && (
                            <Button variant="ghost" size="sm" onClick={() => handleClose(c.id)}>Close</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">
            Page {meta.current_page} of {meta.last_page} ({meta.total} total)
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Register Complaint</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Consumer ID</label>
                <input
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  type="number"
                  required
                  value={form.consumer_id}
                  onChange={(e) => setForm({ ...form, consumer_id: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  required
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="">Select...</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" loading={submitting}>Register</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
