import { useEffect, useState } from 'react'
import { CheckCircle2, KeyRound, Loader2, Lock, Save, Server, ShieldCheck, User } from 'lucide-react'
import { Panel, SectionHeader } from '@/components/admin'
import { Button } from '@/components/ui'
import { StatusBadge } from '@/components/shared'
import { useAppSelector } from '@/hooks'
import { Link } from 'react-router-dom'
import { listSettings, updateSettingByKey } from '@/services/settings'

interface Setting {
  id: number
  key: string
  group: string | null
  value: Record<string, unknown> | string | boolean | null
  description: string | null
}

function Field({ label, value, type = 'text' }: { label: string; value: string; type?: string }) {
  return (
    <label>
      <span className="mb-1.5 block text-xs font-semibold text-slate-500">{label}</span>
      <input className="form-input" readOnly type={type} value={value} />
    </label>
  )
}

function PreferenceToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-start justify-between gap-4 border-b border-slate-100 py-4 last:border-b-0">
      <span>
        <span className="block text-sm font-semibold text-slate-900">{label}</span>
        <span className="mt-1 block text-xs text-slate-500">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
    </label>
  )
}

export default function SettingsPage() {
  const user = useAppSelector((s) => s.auth.user)
  const role = user?.role?.replace(/_/g, ' ') ?? 'System Administrator'

  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    listSettings()
      .then((res) => setSettings(Array.isArray(res) ? res : res.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const getSetting = (key: string): boolean => {
    const s = settings.find((s) => s.key === key)
    return s?.value === true || s?.value === 'true' || s?.value === '1'
  }

  const toggleSetting = async (key: string, value: boolean) => {
    setSettings((prev) => prev.map((s) => (s.key === key ? { ...s, value } : s)))
  }

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    try {
      for (const s of settings) {
        await updateSettingByKey(s.key, s.value)
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      alert('Failed to save settings')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="System Settings"
        description="Manage profile details, access controls, notifications, and API configuration."
        actions={
          <div className="flex items-center gap-2">
            <Link to="/settings/billing">
              <Button variant="secondary" size="sm">Billing configuration</Button>
            </Link>
            <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saved ? ' Saved' : ' Save Changes'}
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <Panel title="Profile Details" description="Account information used across the admin portal.">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Name" value={user?.name ?? 'Admin Officer'} />
            <Field label="Email" value={user?.email ?? 'admin@example.com'} type="email" />
            <Field label="Role" value={role} />
            <Field label="Phone" value={user?.phone ?? '9800003008'} />
          </div>
        </Panel>

        <Panel title="Access Summary" description="Current account state and security posture.">
          <div className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{user?.name ?? 'Admin Officer'}</p>
                <p className="text-xs capitalize text-slate-500">{role}</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> Account
                </span>
                <StatusBadge status="active" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <KeyRound className="h-4 w-4 text-blue-600" /> MFA
                </span>
                <StatusBadge status="pending" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Lock className="h-4 w-4 text-violet-600" /> Session
                </span>
                <span className="text-xs font-semibold text-slate-700">30 minutes</span>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Notification Preferences" description="Alerts shown in the admin header and sent to staff.">
          <div className="px-5">
            <PreferenceToggle
              label="Billing alerts"
              description="Generated bills, overdue balances, and payment exceptions."
              checked={getSetting('notifications.billing_alerts')}
              onChange={(v) => toggleSetting('notifications.billing_alerts', v)}
            />
            <PreferenceToggle
              label="Complaint escalation"
              description="High priority or aging complaints requiring review."
              checked={getSetting('notifications.complaint_escalation')}
              onChange={(v) => toggleSetting('notifications.complaint_escalation', v)}
            />
            <PreferenceToggle
              label="Inventory warnings"
              description="Low-stock and reorder threshold notifications."
              checked={getSetting('notifications.inventory_warnings')}
              onChange={(v) => toggleSetting('notifications.inventory_warnings', v)}
            />
            <PreferenceToggle
              label="Email summaries"
              description="Daily operational digest delivered to the account email."
              checked={getSetting('notifications.email_summaries')}
              onChange={(v) => toggleSetting('notifications.email_summaries', v)}
            />
          </div>
        </Panel>

        <Panel title="API Configuration" description="Development proxy and backend service status.">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Server className="h-4 w-4 text-blue-600" /> Backend Proxy
              </div>
              <code className="rounded bg-white px-2 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">/api</code>
              <p className="mt-3 text-xs text-slate-500">Laravel service on port 8000 in development.</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Service Status
              </div>
              <StatusBadge status="active" />
              <p className="mt-3 text-xs text-slate-500">Requests are routed through the Vite proxy.</p>
            </div>
            <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
              <Field label="Support Email" value="support@swms.local" type="email" />
              <Field label="Helpdesk Phone" value="+977-9800003008" />
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
