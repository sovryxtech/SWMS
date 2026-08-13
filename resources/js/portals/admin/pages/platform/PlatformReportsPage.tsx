import { useEffect, useMemo, useState } from 'react'
import { SectionHeader, MetricCard, Panel } from '@/components/admin'
import { Badge } from '@/components/ui'
import { Building2, CalendarDays, FileText, Loader2, ReceiptText, Users } from 'lucide-react'
import type { Organization, Subscription } from '@/types'
import { daysUntil } from '@/lib/utils'
import { fetchOrganizations, fetchSubscriptions } from '@/modules/organizations/services/platformService'

export default function PlatformReportsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const [orgRes, subRes] = await Promise.all([
          fetchOrganizations({ per_page: 100 }),
          fetchSubscriptions({ per_page: 100 }),
        ])
        setOrganizations(orgRes.data ?? [])
        setSubscriptions(subRes.data ?? [])
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to load report data')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const summary = useMemo(() => {
    const activeOrganizations = organizations.filter((o) => o.status === 'active').length
    const totalConsumers = organizations.reduce((sum, o) => sum + (o.total_consumers ?? 0), 0)
    const activeSubscriptions = subscriptions.filter((s) => s.status === 'active').length
    const expiring = subscriptions.filter((s) => {
      const days = daysUntil(s.ends_on)
      return days !== null && days >= 0 && days <= 30
    }).length
    return { activeOrganizations, totalConsumers, activeSubscriptions, expiring }
  }, [organizations, subscriptions])

  if (loading) {
    return <div className="flex h-[40vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Platform Reports" description="Operational overview of organizations, subscriptions, and tenant usage." />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Active Organizations" value={summary.activeOrganizations} icon={Building2} tone="emerald" />
        <MetricCard label="Total Consumers" value={summary.totalConsumers.toLocaleString()} icon={Users} tone="blue" />
        <MetricCard label="Active Subscriptions" value={summary.activeSubscriptions} icon={ReceiptText} tone="violet" />
        <MetricCard label="Renewals Due" value={summary.expiring} icon={CalendarDays} tone="amber" helper="Next 30 days" />
      </div>

      <Panel title="Organization health report">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Status</th>
                <th>Plan</th>
                <th>Subscription Ends</th>
                <th>Consumers</th>
                <th>Users</th>
              </tr>
            </thead>
            <tbody>
              {organizations.map((org) => {
                const days = daysUntil(org.subscription_ends_on)
                return (
                  <tr key={org.id}>
                    <td className="font-semibold text-slate-900">{org.name}</td>
                    <td><Badge variant={org.status === 'active' ? 'success' : org.status === 'suspended' ? 'warning' : 'danger'}>{org.status}</Badge></td>
                    <td>{org.subscription_plan ?? 'No package'}</td>
                    <td>
                      <div className="flex flex-col">
                        <span>{org.subscription_ends_on ?? '—'}</span>
                        {days !== null && <span className="text-xs text-slate-500">{days < 0 ? `${Math.abs(days)} days overdue` : `${days} days left`}</span>}
                      </div>
                    </td>
                    <td>{(org.total_consumers ?? 0).toLocaleString()}</td>
                    <td>{org.total_users ?? 0}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Available report packs">
        <div className="grid gap-3 md:grid-cols-3">
          {['Subscription renewals', 'Organization usage', 'Payment gateway readiness'].map((name) => (
            <div key={name} className="rounded-xl border border-slate-200 bg-white p-4">
              <FileText className="h-5 w-5 text-blue-600" />
              <p className="mt-3 text-sm font-semibold text-slate-900">{name}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">Export-ready summary based on current platform records.</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
