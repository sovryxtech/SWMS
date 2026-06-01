import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/api/client'
import type { Consumer, ApiResponse } from '@/types'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/PageHeader'

export default function GenerateBillPage() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<Consumer[]>([])
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (searchTerm.length < 2) {
      setSearchResults([])
      return
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get<ApiResponse<Consumer[]>>('/consumers-search', {
          params: { q: searchTerm },
        })
        setSearchResults(res.data.data)
      } catch {
        setSearchResults([])
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const handleSelectConsumer = (consumer: Consumer) => {
    setSelectedConsumer(consumer)
    setSearchTerm(consumer.name)
    setShowResults(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedConsumer) {
      setError('Please select a consumer.')
      return
    }
    if (!periodStart || !periodEnd || !dueDate) {
      setError('All date fields are required.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await api.post('/bills/generate', {
        consumer_id: selectedConsumer.id,
        billing_period_start: periodStart,
        billing_period_end: periodEnd,
        due_date: dueDate,
      })
      navigate('/billing')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to generate bill.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Bill"
        breadcrumb="Home / Billing / Create Bill"
        description="Find a consumer, enter billing dates, and generate a new bill quickly."
        actions={
          <Button variant="secondary" size="sm" onClick={() => navigate('/billing')}>
            Back to Billing
          </Button>
        }
      />

      <Card className="rounded-3xl border-gray-200">
        <CardHeader>
          <h2 className="text-lg font-semibold">Bill Details</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div ref={searchRef} className="relative space-y-1">
              <Input
                label="Consumer"
                id="consumer"
                placeholder="Search by name or code..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setSelectedConsumer(null)
                  setShowResults(true)
                }}
                onFocus={() => setShowResults(true)}
              />
              {showResults && searchResults.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                  {searchResults.map((c) => (
                    <li
                      key={c.id}
                      className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100"
                      onClick={() => handleSelectConsumer(c)}
                    >
                      <span className="font-medium">{c.name}</span>
                      <span className="ml-2 text-gray-500">({c.consumer_code})</span>
                    </li>
                  ))}
                </ul>
              )}
              {selectedConsumer && (
                <p className="text-sm text-teal-600">
                  Selected: {selectedConsumer.name} ({selectedConsumer.consumer_code})
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Billing Period Start"
                id="periodStart"
                type="date"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
              />
              <Input
                label="Billing Period End"
                id="periodEnd"
                type="date"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
              />
            </div>

            <Input
              label="Due Date"
              id="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={() => navigate('/billing')}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Generate Bill
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
