import { useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import { Users, Gauge, FileText, Wallet, CreditCard, Bell, Activity, MapPin, Briefcase, Shield } from 'lucide-react'
import { Button } from '@/components/ui'

const quickReports = [
  { key: 'consumer', labelKey: 'reportTypeConsumerReport', descKey: 'reportDescConsumerReport', icon: Users, color: 'bg-blue-50 text-blue-600' },
  { key: 'reading', labelKey: 'reportTypeReadingReport', descKey: 'reportDescReadingReport', icon: Gauge, color: 'bg-purple-50 text-purple-600' },
  { key: 'billing', labelKey: 'reportTypeBillingReport', descKey: 'reportDescBillingReport', icon: FileText, color: 'bg-emerald-50 text-emerald-600' },
  { key: 'collection', labelKey: 'reportTypeCollectionReport', descKey: 'reportDescCollectionReport', icon: Wallet, color: 'bg-amber-50 text-amber-600' },
  { key: 'payment', labelKey: 'reportTypePaymentReport', descKey: 'reportDescPaymentReport', icon: CreditCard, color: 'bg-cyan-50 text-cyan-600' },
  { key: 'complaint', labelKey: 'reportTypeComplaintReport', descKey: 'reportDescComplaintReport', icon: Bell, color: 'bg-rose-50 text-rose-600' },
  { key: 'meter', labelKey: 'reportTypeMeterReport', descKey: 'reportDescMeterReport', icon: Activity, color: 'bg-violet-50 text-violet-600' },
  { key: 'ward', labelKey: 'reportTypeWardReport', descKey: 'reportDescWardReport', icon: MapPin, color: 'bg-indigo-50 text-indigo-600' },
  { key: 'staff', labelKey: 'reportTypeStaffReport', descKey: 'reportDescStaffReport', icon: Briefcase, color: 'bg-slate-50 text-slate-600' },
  { key: 'audit', labelKey: 'reportTypeAuditReport', descKey: 'reportDescAuditReport', icon: Shield, color: 'bg-orange-50 text-orange-600' },
]

export function QuickReports() {
  const t = useT()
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
            <h3 className="text-sm font-semibold text-slate-900">{t(r.labelKey as Parameters<typeof t>[0])}</h3>
            <p className="mt-1 text-xs leading-snug text-slate-500">{t(r.descKey as Parameters<typeof t>[0])}</p>
            <div className="mt-3">
              <Button variant="secondary" size="sm" onClick={() => navigate(`/reports/generate/${r.key}`)}>
                {t('generate')}
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
