import { useNavigate } from 'react-router-dom'
import { Users, Gauge, FileText, Wallet, CreditCard, Bell, Activity, MapPin, Briefcase, Shield } from 'lucide-react'
import { Button } from '@/components/ui'

const quickReports = [
  { key: 'consumer', label: 'Consumer Report', desc: 'Demographics, growth, and connection analysis', icon: Users, color: 'bg-blue-50 text-blue-600' },
  { key: 'reading', label: 'Reading Report', desc: 'Meter reading performance and consumption', icon: Gauge, color: 'bg-purple-50 text-purple-600' },
  { key: 'billing', label: 'Billing Report', desc: 'Bill generation, dues, and revenue', icon: FileText, color: 'bg-emerald-50 text-emerald-600' },
  { key: 'collection', label: 'Collection Report', desc: 'Collection efficiency and trends', icon: Wallet, color: 'bg-amber-50 text-amber-600' },
  { key: 'payment', label: 'Payment Report', desc: 'Payment methods and transactions', icon: CreditCard, color: 'bg-cyan-50 text-cyan-600' },
  { key: 'complaint', label: 'Complaint Report', desc: 'Tracking, resolution, and response times', icon: Bell, color: 'bg-rose-50 text-rose-600' },
  { key: 'meter', label: 'Meter Report', desc: 'Meter inventory and status', icon: Activity, color: 'bg-violet-50 text-violet-600' },
  { key: 'ward', label: 'Ward Report', desc: 'Ward-wise revenue and consumer data', icon: MapPin, color: 'bg-indigo-50 text-indigo-600' },
  { key: 'staff', label: 'Staff Report', desc: 'Staff performance and activity', icon: Briefcase, color: 'bg-slate-50 text-slate-600' },
  { key: 'audit', label: 'Audit Report', desc: 'Change logs and activity audit', icon: Shield, color: 'bg-orange-50 text-orange-600' },
]

export function QuickReports() {
  const navigate = useNavigate()

  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {quickReports.map((r) => {
        const Icon = r.icon
        return (
          <div key={r.key} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${r.color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">{r.label}</h3>
            <p className="mt-1 text-xs leading-snug text-slate-500">{r.desc}</p>
            <div className="mt-3">
              <Button variant="secondary" size="sm" onClick={() => navigate(`/reports/generate/${r.key}`)}>
                Generate
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
