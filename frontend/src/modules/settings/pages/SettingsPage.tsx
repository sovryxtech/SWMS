import { useAppSelector } from '@/hooks'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/card'

export default function SettingsPage() {
  const user = useAppSelector((s) => s.auth.user)

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Profile and application preferences" />

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-bold text-slate-900">Your Profile</h3>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">Name</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{user?.name ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">Email</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{user?.email ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">Role</dt>
            <dd className="mt-0.5 font-medium capitalize text-slate-900">
              {user?.role?.replace(/_/g, ' ') ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">Phone</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{user?.phone ?? '—'}</dd>
          </div>
        </dl>
      </Card>

      <Card className="p-6">
        <h3 className="mb-2 text-sm font-bold text-slate-900">API Configuration</h3>
        <p className="text-sm text-slate-500">
          Requests are proxied to <code className="rounded bg-slate-100 px-1">/api</code> (Laravel at port 8000 in development).
        </p>
      </Card>
    </div>
  )
}
