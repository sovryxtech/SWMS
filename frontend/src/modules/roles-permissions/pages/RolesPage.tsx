import { Shield } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/ui/card'

const roles = [
  { id: 'billing_staff', label: 'Billing Staff', desc: 'Bills and payments' },
  { id: 'meter_reader', label: 'Meter Reader', desc: 'Capture and sync readings' },
  { id: 'technician', label: 'Technician', desc: 'Complaints and field work' },
  { id: 'accountant', label: 'Accountant', desc: 'Reports and collections' },
  { id: 'citizen', label: 'Citizen', desc: 'Self-service portal only' },
]

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        subtitle="Operational roles for staff management"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <Card key={role.id} className="p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{role.label}</h3>
                <p className="mt-1 text-xs text-slate-500">{role.desc}</p>
                <code className="mt-2 inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                  {role.id}
                </code>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
