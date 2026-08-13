import { useEffect, useMemo, useState } from 'react'
import { SectionHeader, MetricCard, Panel } from '@/components/admin'
import { Badge } from '@/components/ui'
import { Banknote, CreditCard, Loader2, TrendingUp, WalletCards } from 'lucide-react'
import type { Subscription } from '@/types'
import { fetchSubscriptions } from '@/modules/organizations/services/platformService'

function monthlyEquivalent(sub: Subscription) {
  if (sub.status !== 'active' && sub.status !== 'trial') return 0
  const amount = sub.amount ?? 0
  return sub.billing_cycle === 'yearly' ? amount / 12 : amount
}

export default function RevenuePage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetchSubscriptions({ per_page: 100 })
        setSubscriptions(res.data ?? [])
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to load revenue data')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const metrics = useMemo(() => {
    const mrr = subscriptions.reduce((sum, s) => sum + monthlyEquivalent(s), 0)
    const arr = mrr * 12
    const pastDue = subscriptions.filter((s) => s.status === 'past_due' || s.status === 'expired').reduce((sum, s) => sum + (s.amount ?? 0), 0)
    const paidPlans = subscriptions.filter((s) => (s.amount ?? 0) > 0).length
    return { mrr, arr, pastDue, paidPlans }
  }, [subscriptions])

  const byPlan = useMemo(() => {
    const rows = new Map<string, { plan: string; count: number; mrr: number }>()
    subscriptions.forEach((sub) => {
      const plan = sub.plan_name ?? `Plan #${sub.plan_id}`
      const current = rows.get(plan) ?? { plan, count: 0, mrr: 0 }
      current.count += 1
      current.mrr += monthlyEquivalent(sub)
      rows.set(plan, current)
    })
    return [...rows.values()].sort((a, b) => b.mrr - a.mrr)
  }, [subscriptions])

  if (loading) {
    return <div className="flex h-[40vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Revenue" description="Track platform recurring revenue, yearly run rate, and overdue subscription value." />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Monthly Recurring Revenue" value={`NPR ${Math.round(metrics.mrr).toLocaleString()}`} icon={Banknote} tone="emerald" />
        <MetricCard label="Annual Run Rate" value={`NPR ${Math.round(metrics.arr).toLocaleString()}`} icon={TrendingUp} tone="blue" />
        <MetricCard label="Past Due Value" value={`NPR ${metrics.pastDue.toLocaleString()}`} icon={WalletCards} tone="rose" />
        <MetricCard label="Paid Subscriptions" value={metrics.paidPlans} icon={CreditCard} tone="violet" />
      </div>

      <Panel title="Revenue by package">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Subscriptions</th>
                <th>MRR</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {byPlan.map((row) => {
                const share = metrics.mrr > 0 ? Math.round((row.mrr / metrics.mrr) * 100) : 0
                return (
                  <tr key={row.plan}>
                    <td className="font-semibold text-slate-900">{row.plan}</td>
                    <td>{row.count}</td>
                    <td>NPR {Math.round(row.mrr).toLocaleString()}</td>
                    <td><Badge variant="default">{share}%</Badge></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Recent subscription revenue">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Package</th>
                <th>Cycle</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id}>
                  <td className="font-semibold text-slate-900">{sub.organization_name ?? `Organization #${sub.organization_id}`}</td>
                  <td>{sub.plan_name ?? `Plan #${sub.plan_id}`}</td>
                  <td>{sub.billing_cycle}</td>
                  <td><Badge variant={sub.status === 'active' ? 'success' : sub.status === 'trial' ? 'warning' : 'danger'}>{sub.status}</Badge></td>
                  <td>NPR {(sub.amount ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
