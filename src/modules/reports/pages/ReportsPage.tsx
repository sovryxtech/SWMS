import { useState } from 'react'
import { Download } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/button'

const reportData: Record<string, unknown> = {
  'daily-collection': { collected: 184000, transactions: 186, period: 'Today' },
  'monthly-revenue': { revenue: 3050000, growth: '+12.4%', month: 'June 2026' },
  outstanding: { totalOutstanding: 2450000, overdueBills: 42, recoveryRate: '74%' },
  consumers: { totalConsumers: 1284, activeConnections: 1096, newConnections: 27 },
  complaints: { openComplaints: 18, resolved: 63, averageResolution: '2.4 days' },
}

const reportTypes = [
  { key: 'daily-collection', label: 'Daily Collection' },
  { key: 'monthly-revenue', label: 'Monthly Revenue' },
  { key: 'outstanding', label: 'Outstanding Balances' },
  { key: 'consumers', label: 'Consumer Report' },
  { key: 'complaints', label: 'Complaint Report' },
] as const

export default function ReportsPage() {
  const [active, setActive] = useState<(typeof reportTypes)[number]['key']>('daily-collection')
  const current = reportTypes.find((r) => r.key === active)!
  const data = reportData[active]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Operational and financial analytics"
        action={
          <Button variant="secondary" size="sm">
            <Download className="h-4 w-4" /> Export
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {reportTypes.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => setActive(r.key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              active === r.key
                ? 'bg-sky-600 text-white shadow-md shadow-sky-500/25'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-sky-50'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-sm font-bold">{current.label}</h3>
        </div>
        <div className="card-body">
          <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-sky-100">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}
