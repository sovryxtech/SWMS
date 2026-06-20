import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart3, RefreshCw } from 'lucide-react'
import { SectionHeader } from '@/components/admin'
import { Button } from '@/components/ui'
import { KpiCards, defaultKpiData } from '../components/KpiCards'
import { QuickReports } from '../components/QuickReports'
import { fetchConsumerReportFull, fetchMonthlyRevenueReport } from '../services/reportService'
import type { KpiData } from '../components/KpiCards'

export default function ReportsDashboardPage() {
  const navigate = useNavigate()
  const [kpiData, setKpiData] = useState<KpiData>(defaultKpiData)
  const [loading, setLoading] = useState(true)

  const loadKpis = async () => {
    setLoading(true)
    try {
      const [consumerRes, revenue] = await Promise.all([
        fetchConsumerReportFull({}).catch(() => null),
        fetchMonthlyRevenueReport().catch(() => null),
      ])

      const summary = consumerRes?.summary ?? []
      const monthly = revenue ?? []

      const getSummary = (label: string) => {
        const s = summary.find((x) => x.label.toLowerCase().includes(label.toLowerCase()))
        return s ? String(s.value) : '--'
      }

      const totalRevenue = monthly.reduce((s, i) => s + i.collected, 0)
      const totalBilled = monthly.reduce((s, i) => s + i.billed, 0)
      const efficiency = totalBilled > 0 ? ((totalRevenue / totalBilled) * 100).toFixed(1) + '%' : '--'

      setKpiData({
        totalConsumers: getSummary('total consumers'),
        monthlyBills: monthly.length > 0 ? `Rs. ${totalBilled.toLocaleString()}` : '--',
        monthlyCollections: totalRevenue ? `Rs. ${totalRevenue.toLocaleString()}` : '--',
        pendingDues: getSummary('inactive'),
        openComplaints: '--',
        metersInstalled: getSummary('active'),
        newConnections: getSummary('new connections'),
        collectionEfficiency: efficiency,
      })
    } catch {
      // keep defaults
    }
    setLoading(false)
  }

  useEffect(() => { loadKpis() }, [])

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Reports Center"
        description="Generate, analyze and export utility management reports."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={loadKpis} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/reports/generate/consumer')}>
              <BarChart3 className="h-4 w-4" /> New Report
            </Button>
          </div>
        }
      />

      <KpiCards data={kpiData} />

      <div>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Quick Reports</h2>
        <QuickReports />
      </div>
    </div>
  )
}
