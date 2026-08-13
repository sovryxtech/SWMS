import { useEffect, useMemo, useState } from 'react'
import { useT } from '@/i18n'
import { SectionHeader, MetricCard, Panel } from '@/components/admin'
import { Badge, Button, Modal, Select } from '@/components/ui'
import { CalendarDays, CheckCircle2, CreditCard, Filter, Loader2, PackageCheck, PauseCircle, Plus, Search, Sparkles, Trash2 } from 'lucide-react'
import type { Organization, Plan, Subscription } from '@/types'
import { daysUntil } from '@/lib/utils'
import { createSubscription, deleteSubscription, fetchOrganizations, fetchPlans, fetchSubscriptions, updateSubscription } from '@/modules/organizations/services/platformService'

function formatMoney(amount: number | null | undefined, cycle: Subscription['billing_cycle']) {
  return `NPR ${(amount ?? 0).toLocaleString()} / ${cycle === 'yearly' ? 'yr' : 'mo'}`
}

function nextEndDate(cycle: Subscription['billing_cycle']) {
  const d = new Date()
  d.setMonth(d.getMonth() + (cycle === 'yearly' ? 12 : 1))
  return d.toISOString().slice(0, 10)
}

const emptyCreateForm = {
  organization_id: '',
  plan_id: '',
  billing_cycle: 'monthly' as Subscription['billing_cycle'],
  status: 'trial' as Subscription['status'],
  starts_on: new Date().toISOString().slice(0, 10),
  ends_on: '',
}

export default function SubscriptionsPage() {
  const t = useT()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [form, setForm] = useState({ plan_id: '', billing_cycle: 'monthly' as Subscription['billing_cycle'] })
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState(emptyCreateForm)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [subRes, planRes, orgRes] = await Promise.all([
        fetchSubscriptions({ per_page: 100 }),
        fetchPlans(),
        fetchOrganizations({ per_page: 100 }),
      ])
      setSubscriptions(subRes.data ?? [])
      setPlans(Array.isArray(planRes) ? planRes : [])
      setOrganizations(orgRes.data ?? [])
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load subscriptions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((item) => {
      const matchesSearch =
        searchTerm === '' ||
        item.organization_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.plan_name?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [subscriptions, searchTerm, statusFilter])

  const activeCount = subscriptions.filter((s) => s.status === 'active').length
  const trialCount = subscriptions.filter((s) => s.status === 'trial').length
  const expiringCount = subscriptions.filter((s) => {
    const days = daysUntil(s.ends_on)
    return days != null && days >= 0 && days <= 30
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
    setError(null)
    try {
      const nextStatus: Subscription['status'] = sub.status === 'cancelled' ? 'active' : 'cancelled'
      const updated = await updateSubscription(sub.id, { status: nextStatus })
      setSubscriptions((prev) => prev.map((s) => (s.id === sub.id ? updated : s)))
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update subscription')
    } finally {
      setSavingId(null)
    }
  }

  const savePackageChange = async () => {
    if (!editing) return
    const plan = plans.find((p) => p.id === Number(form.plan_id))
    if (!plan) return
    setSavingId(editing.id)
    setError(null)
    try {
      const amount = form.billing_cycle === 'yearly' ? plan.price_yearly : plan.price_monthly
      const updated = await updateSubscription(editing.id, {
        plan_id: plan.id,
        billing_cycle: form.billing_cycle,
        amount,
        status: 'active',
        starts_on: new Date().toISOString().slice(0, 10),
        ends_on: nextEndDate(form.billing_cycle),
      })
      setSubscriptions((prev) => prev.map((s) => (s.id === editing.id ? updated : s)))
      setEditing(null)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save package change')
    } finally {
      setSavingId(null)
    }
  }

  const handleCreate = async () => {
    setCreateError(null)
    if (!createForm.organization_id || !createForm.plan_id) {
      setCreateError('Select an organization and a package.')
      return
    }
    const plan = plans.find((p) => p.id === Number(createForm.plan_id))
    setCreating(true)
    try {
      const amount = createForm.billing_cycle === 'yearly' ? plan?.price_yearly : plan?.price_monthly
      const created = await createSubscription({
        organization_id: Number(createForm.organization_id),
        plan_id: Number(createForm.plan_id),
        billing_cycle: createForm.billing_cycle,
        status: createForm.status,
        amount,
        starts_on: createForm.starts_on,
        ends_on: createForm.ends_on || nextEndDate(createForm.billing_cycle),
      })
      setSubscriptions((prev) => [created, ...prev])
      setCreateOpen(false)
      setCreateForm(emptyCreateForm)
    } catch (err: any) {
      setCreateError(err?.response?.data?.message || err?.message || 'Failed to create subscription')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (sub: Subscription) => {
    if (!window.confirm(`Delete the ${sub.billing_cycle} subscription for "${sub.organization_name ?? `Organization #${sub.organization_id}`}"?`)) return
    setSavingId(sub.id)
    setError(null)
    try {
      await deleteSubscription(sub.id)
      setSubscriptions((prev) => prev.filter((s) => s.id !== sub.id))
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to delete subscription')
    } finally {
      setSavingId(null)
    }
  }

  if (loading) {
    return <div className="flex h-[40vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t('subscriptions')}
        description="Manage tenant plans, subscription status, renewals, and package changes."
        actions={
          <Button variant="primary" size="md" onClick={() => { setCreateError(null); setCreateForm(emptyCreateForm); setCreateOpen(true) }}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Subscription
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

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
                const days = daysUntil(sub.ends_on)
                const urgent = days != null && days <= 30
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
                      {days == null ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${days < 0 ? 'bg-rose-50 text-rose-700' : urgent ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                          {days < 0 ? `${Math.abs(days)} days overdue` : `${days} days left`}
                        </span>
                      )}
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
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={savingId === sub.id}
                          onClick={() => handleDelete(sub)}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
            options={plans.map((p) => ({ value: String(p.id), label: `${p.name} — NPR ${(p.price_monthly ?? 0).toLocaleString()}/mo` }))}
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add subscription" description="Assign a package to an organization.">
        <div className="space-y-4 py-2">
          {createError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {createError}
            </div>
          )}
          <Select
            label="Organization"
            value={createForm.organization_id}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, organization_id: e.target.value }))}
            options={organizations.map((o) => ({ value: String(o.id), label: o.name ?? `Organization #${o.id}` }))}
          />
          <Select
            label="Package"
            value={createForm.plan_id}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, plan_id: e.target.value }))}
            options={plans.map((p) => ({ value: String(p.id), label: `${p.name} — NPR ${(p.price_monthly ?? 0).toLocaleString()}/mo` }))}
          />
          <Select
            label={t('subscriptionCycle')}
            value={createForm.billing_cycle}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, billing_cycle: e.target.value as Subscription['billing_cycle'] }))}
            options={[{ value: 'monthly', label: t('subscriptionMonthly') }, { value: 'yearly', label: t('subscriptionYearly') }]}
          />
          <Select
            label={t('subscriptionStatus')}
            value={createForm.status}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, status: e.target.value as Subscription['status'] }))}
            options={['trial', 'active', 'past_due', 'expired', 'cancelled'].map((s) => ({ value: s, label: s.replace('_', ' ') }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Starts On</label>
              <input
                type="date"
                value={createForm.starts_on}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, starts_on: e.target.value }))}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Ends On (optional)</label>
              <input
                type="date"
                value={createForm.ends_on}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, ends_on: e.target.value }))}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>{t('cancel')}</Button>
            <Button type="button" onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Subscription
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
