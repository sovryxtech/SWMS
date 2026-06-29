import { useNavigate } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'
import { useT } from '@/i18n'
import { SectionHeader } from '@/components/admin'
import { Button } from '@/components/ui'
import { QuickReports } from '../components/QuickReports'

export default function ReportsDashboardPage() {
  const t = useT()
  const navigate = useNavigate()

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t('reports')}
        description={t('generateReport')}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('/reports/generate/consumer')}>
            <BarChart3 className="h-4 w-4" /> {t('addNew')}
          </Button>
        }
      />

      <div>
        <QuickReports />
      </div>
    </div>
  )
}
