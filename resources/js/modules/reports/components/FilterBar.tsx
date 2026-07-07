import { Search, X } from 'lucide-react'
import { formInp, formLbl } from '@/components/admin'
import { Button } from '@/components/ui'
import { useT } from '@/i18n'
import type { ReportParams } from '../types'

interface FilterBarProps {
  params: ReportParams
  onChange: (params: ReportParams) => void
  onGenerate: () => void
  generating: boolean
}

export function FilterBar({ params, onChange, onGenerate, generating }: FilterBarProps) {
  const t = useT()
  const set = (key: keyof ReportParams) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...params, [key]: e.target.value || undefined })

  const clear = () => onChange({})

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <div>
          <label className={formLbl}>Date From</label>
          <input type="date" value={params.date_from ?? ''} onChange={set('date_from')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Date To</label>
          <input type="date" value={params.date_to ?? ''} onChange={set('date_to')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Ward</label>
          <input type="text" value={params.ward ?? ''} onChange={set('ward')}           placeholder={t('allWards')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Status</label>
          <select value={params.status ?? ''} onChange={set('status')} className={`${formInp} cursor-pointer`}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="overdue">Overdue</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div>
          <label className={formLbl}>Connection Type</label>
          <select value={params.connection_type ?? ''} onChange={set('connection_type')} className={`${formInp} cursor-pointer`}>
            <option value="">All</option>
            <option value="domestic">Domestic</option>
            <option value="commercial">Commercial</option>
            <option value="industrial">Industrial</option>
            <option value="institutional">Institutional</option>
          </select>
        </div>
        <div>
          <label className={formLbl}>Payment Method</label>
          <select value={params.payment_method ?? ''} onChange={set('payment_method')} className={`${formInp} cursor-pointer`}>
            <option value="">All</option>
            <option value="cash">Cash</option>
            <option value="qr">QR</option>
            <option value="esewa">eSewa</option>
            <option value="khalti">Khalti</option>
            <option value="bank">Bank Transfer</option>
            <option value="card">Card</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="primary" size="sm" onClick={onGenerate} disabled={generating}>
          {generating ? t('generating') : t('generateReport')}
        </Button>
        {(params.date_from || params.date_to || params.ward || params.status) && (
          <Button variant="secondary" size="sm" onClick={clear}>
            <X className="h-3.5 w-3.5" /> Clear Filters
          </Button>
        )}
      </div>
    </div>
  )
}
