import { useState, useEffect, useCallback } from 'react'
import api from '@/api/client'
import type { MeterReading, PaginatedResponse, Consumer, Meter } from '@/types'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/PageHeader'
import { formatDate } from '@/lib/utils'

interface MeterReadingRow extends MeterReading {
  consumer?: Consumer
  meter?: Meter
  reader?: { id: number; name: string }
  status?: string
}

export default function MeterReadingPage() {
  const [readings, setReadings] = useState<MeterReadingRow[]>([])
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState<PaginatedResponse<MeterReadingRow>['meta'] | null>(null)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    consumer_id: '',
    meter_id: '',
    previous_reading: '',
    current_reading: '',
    reading_date: '',
  })
  const [saving, setSaving] = useState(false)

  const fetchReadings = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string | number> = { page, per_page: 15 }
      if (statusFilter) params.status = statusFilter
      if (dateFrom) params.date_from = dateFrom
      if (dateTo) params.date_to = dateTo
      const res = await api.get<PaginatedResponse<MeterReadingRow>>('/meter-readings', { params })
      setReadings(res.data.data)
      setMeta(res.data.meta)
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, dateFrom, dateTo])

  useEffect(() => {
    fetchReadings()
  }, [fetchReadings])

  const handleRecordReading = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/meter-readings', {
        consumer_id: Number(formData.consumer_id),
        meter_id: Number(formData.meter_id),
        previous_reading: Number(formData.previous_reading),
        current_reading: Number(formData.current_reading),
        reading_date: formData.reading_date,
      })
      setShowForm(false)
      setFormData({ consumer_id: '', meter_id: '', previous_reading: '', current_reading: '', reading_date: '' })
      fetchReadings()
    } finally {
      setSaving(false)
    }
  }

  const statusBadge = (status?: string) => {
    const variant = status === 'synced' ? 'success' : status === 'pending' ? 'warning' : 'default'
    return <Badge variant={variant}>{status ?? 'pending'}</Badge>
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meter Reading (POS)"
        breadcrumb="Home / Meter Reading"
        description="Record new readings, review previous meter entries, and keep meter data synchronized."
        actions={<Button onClick={() => setShowForm(true)} size="sm">Record Reading</Button>}
      />

      {showForm && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">New Meter Reading</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecordReading} className="grid grid-cols-2 gap-4">
              <Input
                label="Consumer ID"
                id="consumer_id"
                type="number"
                value={formData.consumer_id}
                onChange={(e) => setFormData({ ...formData, consumer_id: e.target.value })}
                required
              />
              <Input
                label="Meter ID"
                id="meter_id"
                type="number"
                value={formData.meter_id}
                onChange={(e) => setFormData({ ...formData, meter_id: e.target.value })}
                required
              />
              <Input
                label="Previous Reading"
                id="previous_reading"
                type="number"
                step="0.01"
                value={formData.previous_reading}
                onChange={(e) => setFormData({ ...formData, previous_reading: e.target.value })}
                required
              />
              <Input
                label="Current Reading"
                id="current_reading"
                type="number"
                step="0.01"
                value={formData.current_reading}
                onChange={(e) => setFormData({ ...formData, current_reading: e.target.value })}
                required
              />
              <Input
                label="Reading Date"
                id="reading_date"
                type="date"
                value={formData.reading_date}
                onChange={(e) => setFormData({ ...formData, reading_date: e.target.value })}
                required
              />
              <div className="col-span-2 flex justify-end gap-3 pt-2">
                <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={saving}>
                  Save Reading
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Filters</h2>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select
                className="block rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All</option>
                <option value="synced">Synced</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">From</label>
              <input
                type="date"
                className="block rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">To</label>
              <input
                type="date"
                className="block rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button variant="secondary" onClick={() => { setPage(1); fetchReadings() }}>Apply</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left">
                  <th className="px-4 py-3 font-medium text-gray-600">Consumer</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Meter</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Previous</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Current</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Consumption</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Reader</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Date</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading...</td>
                  </tr>
                ) : readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">No readings found.</td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3">{r.consumer?.name ?? r.consumer_id}</td>
                      <td className="px-4 py-3">{r.meter?.meter_number ?? r.meter_id}</td>
                      <td className="px-4 py-3">{r.previous_reading}</td>
                      <td className="px-4 py-3">{r.current_reading}</td>
                      <td className="px-4 py-3">{r.consumption}</td>
                      <td className="px-4 py-3">{r.reader?.name ?? r.reader_id}</td>
                      <td className="px-4 py-3">{formatDate(r.reading_date)}</td>
                      <td className="px-4 py-3">{statusBadge(r.status)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Page {meta.current_page} of {meta.last_page} ({meta.total} total)
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
