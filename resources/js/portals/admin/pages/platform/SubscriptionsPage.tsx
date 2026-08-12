import { useEffect, useMemo, useState } from 'react'
import { useT } from '@/i18n'
import { SectionHeader, MetricCard, Panel } from '@/components/admin'
import { Badge, Button, Modal, Select } from '@/components/ui'
import { CalendarDays, CheckCircle2, CreditCard, Filter, Loader2, PackageCheck, PauseCircle, Search, Sparkles } from 'lucide-react'
import type { Plan, Subscription } from '@/types'
import { fetchPlans, fetchSubscriptions, updateSubscription } from '@/modules/organizations/services/platformService'

function daysRemaining(endDate: string) {
  const end = new Date(`${endDate}T23:59:59`)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.ceil((end.getTime() - today.getTime()) / 86_400_000)
}

function formatMoney(amount: number, cycle: Subscription['billing_cycle']) {
  return `NPR ${amount.toLocaleString()} / ${cycle === 'yearly' ? 'yr' : 'mo'}`
}

function nextEndDate(cycle: Subscription['billing_cycle']) {
  const d = new Date()
  d.setMonth(d.getMonth() + (cycle === 'yearly' ? 12 : 1))
  return d.toISOString().slice(0, 10)
}

export default function SubscriptionsPage() {
  const t = useT()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [form, setForm] = useState({ plan_id: '', billing_cycle: 'monthly' as Subscription['billing_cycle'] })

  const load = async () => {
    setLoading(true)
    const [subRes, planRes] = await Promise.all([fetchSubscriptions({ per_page: 100 }), fetchPlans()])
    setSubscriptions(subRes.data ?? [])
    setPlans(Array.isArray(planRes) ? planRes : [])
    setLoading(false)
  }

  useEffect(() => { void load() }, [])

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((item) => {
      const matchesSearch =
        item.organization_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.plan_name?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [subscriptions, searchTerm, statusFilter])

  const activeCount = subscriptions.filter((s) => s.status === 'active').length
  const trialCount = subscriptions.filter((s) => s.status === 'trial').length
  const expiringCount = subscriptions.filter((s) => {
    const days = daysRemaining(s.ends_on)
    return days >= 0 && days <= 30
  }).length

  const renderStatusBadge = (status: Subscription['status']) => {
    switch (status) {
      case 'active': return <Badge variant="success">{t('subActive')}</Badge>
      case 'trial': return <Badge variant="warning">{t('subTrial')}</Badge>
      case 'past_due': return <Badge variant="danger">{t('subPastDue')}</Badge>
      case 'expired': return <Badge variant="default">{t('subExpired')}</Badge>
      case 'cancelled': return <Badge variant="danger">{t('subCancelled')}</Badge>
      default: return <Badge variant="default">{status}</Badge>
    }
  }

  const openPackageChange = (sub: Subscription) => {
    setEditing(sub)
    setForm({ plan_id: String(sub.plan_id), billing_cycle: sub.billing_cycle })
  }

  const toggleSuspend = async (sub: Subscription) => {
    setSavingId(sub.id)
    const nextStatus: Subscription['status'] = sub.status === 'cancelled' ? 'active' : 'cancelled'
    const updated = await updateSubscription(sub.id, { status: nextStatus })
    setSubscriptions((prev) => prev.map((s) => (s.id === sub.id ? updated : s)))
    setSavingId(null)
  }

  const savePackageChange = async () => {
    if (!editing) return
    const plan = plans.find((p) => p.id === Number(form.plan_id))
    if (!plan) return
    setSavingId(editing.id)
    const amount = form.billing_cycle === 'yearly' ? plan.price_yearly : plan.price_monthly
    const updated = await updateSubscription(editing.id, {
      plan_id: plan.id,
      plan_name: plan.name,
      billing_cycle: form.billing_cycle,
      amount,
      status: 'active',
      starts_on: new Date().toISOString().slice(0, 10),
      ends_on: nextEndDate(form.billing_cycle),
    })
    setSubscriptions((prev) => prev.map((s) => (s.id === editing.id ? updated : s)))
    setEditing(null)
    setSavingId(null)
  }

  if (loading) {
    return <div className="flex h-[40vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
  }

  return (
    <div className="space-y-6">
      <SectionHeader title={t('subscriptions')} description="Manage tenant plans, subscription status, renewals, and package changes." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard label={t('activeSubscriptions')} value={activeCount} icon={CheckCircle2} tone="emerald" />
        <MetricCard label={t('trialSubscriptions')} value={trialCount} icon={Sparkles} tone="amber" />
        <MetricCard label="Expiring in 30 days" value={expiringCount} icon={CalendarDays} tone="rose" />
      </div>

      <Panel title={t('allSubscriptions')}>
        <div className="flex flex-col items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 p-4 sm:flex-row">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('search')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">{t('status')} (All)</option>
              <option value="active">{t('subActive')}</option>
              <option value="trial">{t('subTrial')}</option>
              <option value="past_due">{t('subPastDue')}</option>
              <option value="expired">{t('subExpired')}</option>
              <option value="cancelled">{t('subCancelled')}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">{t('subscriptionOrganization')}</th>
                <th className="px-4 py-3.5">{t('subscriptionPlan')}</th>
                <th className="px-4 py-3.5">{t('subscriptionStatus')}</th>
                <th className="px-4 py-3.5">{t('subscriptionAmount')}</th>
                <th className="px-4 py-3.5">Days Remaining</th>
                <th className="px-4 py-3.5">{t('subscriptionEnd')}</th>
                <th className="px-4 py-3.5 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredSubscriptions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <CreditCard className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm font-medium">{t('noSubscriptionsFound')}</p>
                  </td>
                </tr>
              ) : filteredSubscriptions.map((sub) => {
                const days = daysRemaining(sub.ends_on)
                const urgent = days <= 30
                return (
                  <tr key={sub.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600">
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <span className="max-w-60 truncate">{sub.organization_name ?? `Organization #${sub.organization_id}`}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">{sub.plan_name ?? `Plan #${sub.plan_id}`}</td>
                    <td className="px-4 py-3.5">{renderStatusBadge(sub.status)}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{formatMoney(sub.amount, sub.billing_cycle)}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${days < 0 ? 'bg-rose-50 text-rose-700' : urgent ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {days < 0 ? `${Math.abs(days)} days overdue` : `${days} days left`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{sub.ends_on}</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openPackageChange(sub)}>
                          <PackageCheck className="h-3.5 w-3.5" />
                          Change Package
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={savingId === sub.id}
                          onClick={() => toggleSuspend(sub)}
                          className={sub.status === 'cancelled' ? 'text-emerald-700' : 'text-amber-700'}
                        >
                          {savingId === sub.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PauseCircle className="h-3.5 w-3.5" />}
                          {sub.status === 'cancelled' ? 'Reactivate' : 'Suspend'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Change subscription package" description={editing?.organization_name ?? undefined}>
        <div className="space-y-4 py-2">
          <Select
            label="Package"
            value={form.plan_id}
            onChange={(e) => setForm((prev) => ({ ...prev, plan_id: e.target.value }))}
            options={plans.map((p) => ({ value: String(p.id), label: `${p.name} — NPR ${p.price_monthly.toLocaleString()}/mo` }))}
          />
          <Select
            label={t('subscriptionCycle')}
            value={form.billing_cycle}
            onChange={(e) => setForm((prev) => ({ ...prev, billing_cycle: e.target.value as Subscription['billing_cycle'] }))}
            options={[{ value: 'monthly', label: t('subscriptionMonthly') }, { value: 'yearly', label: t('subscriptionYearly') }]}
          />
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">
            Saving will renew the subscription from today and update the organization subscription summary.
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>{t('cancel')}</Button>
            <Button type="button" onClick={savePackageChange} disabled={savingId === editing?.id}>
              {savingId === editing?.id && <Loader2 className="h-4 w-4 animate-spin" />}
              {t('save')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
