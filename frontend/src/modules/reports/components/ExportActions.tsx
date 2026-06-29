import { useState } from 'react'
import { Download, FileSpreadsheet, FileText, Printer, Mail, Share2, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui'
import { useT } from '@/i18n'
import { downloadCSV, downloadExcel, printReport, shareReport } from '../services/exportService'

interface ExportActionsProps {
  title: string
  columns: string[]
  rows: Record<string, unknown>[]
}

export function ExportActions({ title, columns, rows }: ExportActionsProps) {
  const t = useT()
  const [open, setOpen] = useState(false)

  const filename = title.toLowerCase().replace(/\s+/g, '-')

  const actions = [
    { label: t('exportPdf'), icon: FileText, action: () => printReport(title, columns, rows) },
    { label: t('exportExcel'), icon: FileSpreadsheet, action: () => downloadExcel(columns, rows, filename) },
    { label: t('exportCsv'), icon: Download, action: () => downloadCSV(`${filename}.csv`, columns, rows) },
    { label: t('print'), icon: Printer, action: () => printReport(title, columns, rows) },
    { label: 'Share', icon: Share2, action: () => shareReport(title, columns, rows) },
  ]

  return (
    <div className="relative">
      <Button variant="primary" size="sm" onClick={() => setOpen(!open)}>
        <Download className="h-4 w-4" /> Export <ChevronDown className="h-3 w-3" />
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-20 mt-1 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            {actions.map((a) => {
              const Icon = a.icon
              return (
                <button key={a.label} type="button"
                  onClick={() => { a.action(); setOpen(false) }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Icon className="h-4 w-4 text-slate-400" /> {a.label}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
