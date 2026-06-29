import { StatCard } from '@/components/shared'
import { useT } from '@/i18n'
import { Users, FileText, Wallet, Bell, Activity, TrendingUp, UserPlus, Percent } from 'lucide-react'

export interface KpiData {
  totalConsumers: string
  monthlyBills: string
  monthlyCollections: string
  pendingDues: string
  openComplaints: string
  metersInstalled: string
  newConnections: string
  collectionEfficiency: string
}

export function KpiCards({ data }: { data: KpiData }) {
  const t = useT()
  const cards = [
    { label: t('kpiTotalConsumers'), value: data.totalConsumers, icon: Users, variant: 'blue' as const },
    { label: t('kpiMonthlyBills'), value: data.monthlyBills, icon: FileText, variant: 'purple' as const },
    { label: t('kpiMonthlyCollection'), value: data.monthlyCollections, icon: Wallet, variant: 'emerald' as const },
    { label: t('kpiPendingDues'), value: data.pendingDues, icon: Bell, variant: 'amber' as const },
    { label: t('kpiOpenComplaints'), value: data.openComplaints, icon: Activity, variant: 'rose' as const },
    { label: t('kpiMetersInstalled'), value: data.metersInstalled, icon: TrendingUp, variant: 'cyan' as const },
    { label: t('kpiNewConnections'), value: data.newConnections, icon: UserPlus, variant: 'blue' as const },
    { label: t('kpiCollectionEfficiency'), value: data.collectionEfficiency, icon: Percent, variant: 'emerald' as const },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-8">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  )
}

export const defaultKpiData: KpiData = {
  totalConsumers: '--',
  monthlyBills: '--',
  monthlyCollections: '--',
  pendingDues: '--',
  openComplaints: '--',
  metersInstalled: '--',
  newConnections: '--',
  collectionEfficiency: '--',
}
