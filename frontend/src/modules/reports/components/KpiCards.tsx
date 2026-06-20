import { StatCard } from '@/components/shared'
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
  const cards = [
    { label: 'Total Consumers', value: data.totalConsumers, icon: Users, variant: 'blue' as const },
    { label: 'Monthly Bills', value: data.monthlyBills, icon: FileText, variant: 'purple' as const },
    { label: 'Monthly Collection', value: data.monthlyCollections, icon: Wallet, variant: 'emerald' as const },
    { label: 'Pending Dues', value: data.pendingDues, icon: Bell, variant: 'amber' as const },
    { label: 'Open Complaints', value: data.openComplaints, icon: Activity, variant: 'rose' as const },
    { label: 'Meters Installed', value: data.metersInstalled, icon: TrendingUp, variant: 'cyan' as const },
    { label: 'New Connections', value: data.newConnections, icon: UserPlus, variant: 'blue' as const },
    { label: 'Collection Efficiency', value: data.collectionEfficiency, icon: Percent, variant: 'emerald' as const },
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
