import { useState, useEffect, useCallback } from 'react'
import api from '@/api/client'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

interface Transaction {
  id: number
  receipt_number: string
  consumer_name: string
  amount: number
  payment_method: string
  paid_at: string
}

interface DailyCollection {
  total_collected: number
  total_transactions: number
  transactions: Transaction[]
}

interface MonthlyRow {
  month: string
  total_billed: number
  total_collected: number
  outstanding: number
  count: number
}

interface OutstandingItem {
  consumer_name: string
  consumer_code: string
  bill_number: string
  due_amount: number
  due_date: string
  days_overdue: number
}

interface OutstandingReport {
  total_outstanding: number
  total_bills: number
  items: OutstandingItem[]
}

interface ConsumerRow {
  id: number
  consumer_code: string
  name: string
  phone: string | null
  address: string | null
  connection_type: string
  connection_status: string
  bills_count: number
  total_billed: number
  total_paid: number
  outstanding: number
}

interface ConsumerReport {
  data: ConsumerRow[]
  meta: { current_page: number; last_page: number; per_page: number; total: number }
}

type Tab = 'daily' | 'monthly' | 'outstanding' | 'consumers'

export default function ReportsPage() {
  const [tab, setTab] = useState<Tab>('daily')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [year, setYear] = useState('2026')
  const [daily, setDaily] = useState<DailyCollection | null>(null)
  const [monthly, setMonthly] = useState<MonthlyRow[]>([])
  const [outstanding, setOutstanding] = useState<OutstandingReport | null>(null)
  const [consumerReport, setConsumerReport] = useState<ConsumerReport | null>(null)
  const [consumerPage, setConsumerPage] = useState(1)
  const [loading, setLoading] = useState(false)

  const fetchDaily = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<{ data: DailyCollection }>('/reports/daily-collection', { params: { date } })
      setDaily(res.data.data)
    } finally {
      setLoading(false)
    }
  }, [date])

  const fetchMonthly = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<{ data: MonthlyRow[] }>('/reports/monthly-revenue', { params: { year } })
      setMonthly(res.data.data)
    } finally {
      setLoading(false)
    }
  }, [year])

  const fetchOutstanding = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<{ data: OutstandingReport }>('/reports/outstanding')
      setOutstanding(res.data.data)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchConsumers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<{ data: ConsumerReport }>('/reports/consumers', { params: { page: consumerPage, per_page: 15 } })
      setConsumerReport(res.data.data)
    } finally {
      setLoading(false)
    }
  }, [consumerPage])

  useEffect(() => { if (tab === 'daily') fetchDaily() }, [tab, fetchDaily])
  useEffect(() => { if (tab === 'monthly') fetchMonthly() }, [tab, fetchMonthly])
  useEffect(() => { if (tab === 'outstanding') fetchOutstanding() }, [tab, fetchOutstanding])
  useEffect(() => { if (tab === 'consumers') fetchConsumers() }, [tab, fetchConsumers])

  const tabs: { key: Tab; label: string }[] = [
    { key: 'daily', label: 'Daily Collection' },
    { key: 'monthly', label: 'Monthly Revenue' },
    { key: 'outstanding', label: 'Outstanding' },
    { key: 'consumers', label: 'Consumer Report' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reports</h1>

      <div className="flex gap-2 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'daily' && (
        <>
          <div className="flex gap-3 items-end">
            <Input label="Date" id="daily_date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Button onClick={fetchDaily} loading={loading}>Load</Button>
          </div>

          {daily && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="py-6">
                    <span className="text-sm text-gray-500">Total Collected</span>
                    <p className="text-2xl font-bold text-teal-600">{formatCurrency(daily.total_collected)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="py-6">
                    <span className="text-sm text-gray-500">Total Transactions</span>
                    <p className="text-2xl font-bold text-gray-900">{daily.total_transactions}</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader><h2 className="text-lg font-semibold">Transactions</h2></CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50 text-left">
                          <th className="px-4 py-3 font-medium text-gray-600">Receipt #</th>
                          <th className="px-4 py-3 font-medium text-gray-600">Consumer</th>
                          <th className="px-4 py-3 font-medium text-gray-600">Amount</th>
                          <th className="px-4 py-3 font-medium text-gray-600">Method</th>
                          <th className="px-4 py-3 font-medium text-gray-600">Paid At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {daily.transactions.length === 0 ? (
                          <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No transactions for this date.</td></tr>
                        ) : (
                          daily.transactions.map((t) => (
                            <tr key={t.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium">{t.receipt_number}</td>
                              <td className="px-4 py-3">{t.consumer_name}</td>
                              <td className="px-4 py-3">{formatCurrency(t.amount)}</td>
                              <td className="px-4 py-3 capitalize">{t.payment_method}</td>
                              <td className="px-4 py-3">{new Date(t.paid_at).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}

      {tab === 'monthly' && (
        <>
          <div className="flex gap-3 items-end">
            <Input label="Year" id="year" type="number" value={year} onChange={(e) => setYear(e.target.value)} />
            <Button onClick={fetchMonthly} loading={loading}>Load</Button>
          </div>

          <Card>
            <CardHeader><h2 className="text-lg font-semibold">Monthly Revenue - {year}</h2></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-left">
                      <th className="px-4 py-3 font-medium text-gray-600">Month</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Total Billed</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Total Collected</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Outstanding</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Bill Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
                    ) : monthly.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No data for this year.</td></tr>
                    ) : (
                      monthly.map((row, i) => (
                        <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium capitalize">{row.month}</td>
                          <td className="px-4 py-3">{formatCurrency(row.total_billed)}</td>
                          <td className="px-4 py-3">{formatCurrency(row.total_collected)}</td>
                          <td className="px-4 py-3">{formatCurrency(row.outstanding)}</td>
                          <td className="px-4 py-3">{row.count}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {tab === 'outstanding' && (
        <>
          {outstanding && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card>
                <CardContent className="py-6">
                  <span className="text-sm text-gray-500">Total Outstanding</span>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(outstanding.total_outstanding)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="py-6">
                  <span className="text-sm text-gray-500">Overdue Bills</span>
                  <p className="text-2xl font-bold text-gray-900">{outstanding.total_bills}</p>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader><h2 className="text-lg font-semibold">Outstanding Bills</h2></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-left">
                      <th className="px-4 py-3 font-medium text-gray-600">Consumer</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Code</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Bill #</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Due Amount</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Due Date</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Days Overdue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
                    ) : !outstanding || outstanding.items.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No outstanding bills.</td></tr>
                    ) : (
                      outstanding.items.map((item, i) => (
                        <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">{item.consumer_name}</td>
                          <td className="px-4 py-3">{item.consumer_code}</td>
                          <td className="px-4 py-3">{item.bill_number}</td>
                          <td className="px-4 py-3">{formatCurrency(item.due_amount)}</td>
                          <td className="px-4 py-3">{new Date(item.due_date).toLocaleDateString()}</td>
                          <td className="px-4 py-3">{item.days_overdue} days</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {tab === 'consumers' && (
        <Card>
          <CardHeader><h2 className="text-lg font-semibold">Consumer Report</h2></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left">
                    <th className="px-4 py-3 font-medium text-gray-600">Code</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Name</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Phone</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Address</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Type</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Bills</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Total Billed</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Total Paid</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Outstanding</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
                  ) : !consumerReport || consumerReport.data.length === 0 ? (
                    <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-500">No consumer data found.</td></tr>
                  ) : (
                    consumerReport.data.map((c) => (
                      <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{c.consumer_code}</td>
                        <td className="px-4 py-3">{c.name}</td>
                        <td className="px-4 py-3">{c.phone || '-'}</td>
                        <td className="px-4 py-3">{c.address || '-'}</td>
                        <td className="px-4 py-3 capitalize">{c.connection_type.replace('_', ' ')}</td>
                        <td className="px-4 py-3 capitalize">{c.connection_status}</td>
                        <td className="px-4 py-3">{c.bills_count}</td>
                        <td className="px-4 py-3">{formatCurrency(c.total_billed)}</td>
                        <td className="px-4 py-3">{formatCurrency(c.total_paid)}</td>
                        <td className="px-4 py-3 text-red-600 font-medium">{formatCurrency(c.outstanding)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
          {consumerReport && consumerReport.meta.last_page > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
              <span className="text-sm text-gray-600">
                Page {consumerReport.meta.current_page} of {consumerReport.meta.last_page} ({consumerReport.meta.total} total)
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={consumerPage <= 1} onClick={() => setConsumerPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <Button variant="outline" size="sm" disabled={consumerPage >= consumerReport.meta.last_page} onClick={() => setConsumerPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
