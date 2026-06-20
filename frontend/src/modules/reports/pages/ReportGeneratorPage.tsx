import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { SectionHeader } from '@/components/admin'
import { Button } from '@/components/ui'
import { FilterBar } from '../components/FilterBar'
import { ReportTable } from '../components/ReportTable'
import { ExportActions } from '../components/ExportActions'
import { reportCategories } from '../types'
import type { ReportSummaryItem, ReportResult } from '../services/reportService'
import {
  fetchConsumerReportFull,
  fetchReadingReport,
  fetchBillingReport,
  fetchCollectionReport,
  fetchPaymentReportFull,
  fetchComplaintReportFull,
  fetchMeterReport,
  fetchWardReport,
  fetchStaffReport,
  fetchAuditReport,
} from '../services/reportService'
import * as Lucide from 'lucide-react'

const iconMap: Record<string, Lucide.LucideIcon> = {
  Users: Lucide.Users, Gauge: Lucide.Gauge, FileText: Lucide.FileText,
  Wallet: Lucide.Wallet, CreditCard: Lucide.CreditCard, Bell: Lucide.Bell,
  Activity: Lucide.Activity, Package: Lucide.Package, Briefcase: Lucide.Briefcase,
  MapPin: Lucide.MapPin, Shield: Lucide.Shield, TrendingUp: Lucide.TrendingUp,
}

const categoryDescriptions: Record<string, string> = {
  consumer: 'Consumer demographics, growth trends, and connection analysis',
  reading: 'Meter reading performance, consumption data, and exceptions',
  billing: 'Bill generation, dues tracking, revenue analysis, and adjustments',
  collection: 'Collection efficiency, daily/monthly trends, and outstanding tracking',
  payment: 'Payment methods, transaction records, and refund management',
  complaint: 'Complaint tracking, resolution rates, and response time analysis',
  meter: 'Meter inventory, status tracking, and replacement management',
  ward: 'Ward-wise revenue, collection, billing, and consumer data',
  staff: 'Staff performance metrics, attendance, and task completion',
  audit: 'Change logs, activity audit trails, and compliance records',
}

const categoryService: Record<string, (params?: Record<string, unknown>) => Promise<ReportResult>> = {
  consumer: fetchConsumerReportFull,
  reading: fetchReadingReport,
  billing: fetchBillingReport,
  collection: fetchCollectionReport,
  payment: fetchPaymentReportFull,
  complaint: fetchComplaintReportFull,
  meter: fetchMeterReport,
  ward: fetchWardReport,
  staff: fetchStaffReport,
  audit: fetchAuditReport,
}

const variantStyles: Record<string, string> = {
  blue: 'border-blue-200 bg-blue-50 text-blue-800',
  green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  purple: 'border-purple-200 bg-purple-50 text-purple-800',
  rose: 'border-rose-200 bg-rose-50 text-rose-800',
  cyan: 'border-cyan-200 bg-cyan-50 text-cyan-800',
  indigo: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  teal: 'border-teal-200 bg-teal-50 text-teal-800',
}

export default function ReportGeneratorPage() {
  const { category } = useParams<{ category: string }>()
  const navigate = useNavigate()
  const [params, setParams] = useState<Record<string, unknown>>({})
  const [result, setResult] = useState<ReportResult | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const selectedCategory = reportCategories.find((c) => c.key === category)
  const CatIcon = selectedCategory ? (iconMap[selectedCategory.icon] ?? Lucide.FileText) : Lucide.FileText

  const columnKeys = useMemo(() => result?.columns?.map((c) => c.key) ?? [], [result])

  const handleGenerate = async () => {
    if (!category) return
    const service = categoryService[category]
    if (!service) {
      setError('Report category not available yet')
      return
    }
    setGenerating(true)
    setError('')
    setResult(null)
    try {
      const res = await service({
        ...params,
        date_from: (params as Record<string, string>).date_from || undefined,
        date_to: (params as Record<string, string>).date_to || undefined,
      })
      setResult(res)
    } catch (e) {
      setError('Failed to generate report. Please try again.')
    }
    setGenerating(false)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title={selectedCategory?.label ?? 'Generate Report'}
        description={categoryDescriptions[category ?? ''] ?? 'Select filters below to generate the report'}
        backTo="/reports"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <FilterBar params={params as any} onChange={setParams as any} onGenerate={handleGenerate} generating={generating} />

      {result && result.summary.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {result.summary.map((s: ReportSummaryItem, i: number) => (
            <div key={i} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${variantStyles[s.variant ?? 'blue']}`}>
              <p className="text-xs font-medium opacity-75">{s.label}</p>
              <p className="mt-0.5 text-lg">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">{selectedCategory?.label ?? 'Report'}</h3>
            <ExportActions title={selectedCategory?.label ?? 'Report'} columns={columnKeys} rows={result.rows} />
          </div>
          <ReportTable columns={columnKeys} rows={result.rows} />
        </div>
      )}
    </div>
  )
}
