import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Save, Shield } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/button'

const roleOptions = [
  { value: 'billing_staff', label: 'Billing Staff' },
  { value: 'meter_reader', label: 'Meter Reader' },
  { value: 'technician', label: 'Technician' },
  { value: 'accountant', label: 'Accountant' },
]

export default function EmployeeCreatePage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'billing_staff',
    password: '',
    status: 'active',
  })
  const [saved, setSaved] = useState(false)

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Employee"
        subtitle="Create a staff account with role-based access"
        action={
          <Link to="/employees">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSubmit} className="card space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-semibold text-slate-700">Full name</span>
              <input
                required
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-0 transition focus:border-sky-400"
                placeholder="e.g. Anil Sharma"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold text-slate-700">Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-0 transition focus:border-sky-400"
                placeholder="employee@example.com"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold text-slate-700">Phone</span>
              <input
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-0 transition focus:border-sky-400"
                placeholder="9800000000"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold text-slate-700">Role</span>
              <select
                required
                value={form.role}
                onChange={(e) => handleChange('role', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-400"
              >
                {roleOptions.map((role) => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm md:col-span-2">
              <span className="font-semibold text-slate-700">Temporary password</span>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none ring-0 transition focus:border-sky-400"
                placeholder="Create a secure password"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-semibold text-slate-700">Status</span>
              <select
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-sky-400"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <Button type="submit" variant="primary" size="sm">
              <Save className="h-4 w-4" /> Save Employee
            </Button>
            <Link to="/employees">
              <Button variant="secondary" size="sm">Cancel</Button>
            </Link>
          </div>

          {saved && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              Employee profile prepared successfully. The role assigned is {roleOptions.find((r) => r.value === form.role)?.label}.
            </div>
          )}
        </form>

        <aside className="card space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-violet-50 p-4 text-violet-700">
            <Shield className="h-5 w-5" />
            <div>
              <p className="text-sm font-semibold">Role-based access</p>
              <p className="text-xs text-violet-600">Admin role is not listed here for this employee creation flow.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Available roles</p>
            <ul className="mt-2 space-y-2">
              {roleOptions.map((role) => (
                <li key={role.value} className="flex items-center justify-between rounded-lg bg-white px-3 py-2">
                  <span>{role.label}</span>
                  <span className="text-[11px] uppercase tracking-widest text-slate-400">{role.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
