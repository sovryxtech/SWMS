import { useNavigate } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'
import { SectionHeader } from '@/components/admin'
import { Button } from '@/components/ui'
import { QuickReports } from '../components/QuickReports'

export default function ReportsDashboardPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Reports Center"
        description="Generate, view, and export utility management reports."
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('/reports/generate/consumer')}>
            <BarChart3 className="h-4 w-4" /> New Report
          </Button>
        }
      />

      <div>
        <QuickReports />
      </div>
    </div>
  )
}
