import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { useT } from '@/i18n'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'

// ── Print helper ──────────────────────────────────────────────────────────────

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.position = 'static'
  clone.style.left = ''
  clone.style.top = ''
  const w = window.open('', '_blank', 'width=440,height=900')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Water Bill</title>' +
    '<style>@page{size:80mm auto;margin:0}*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}html,body{background:#f5f5f5;display:flex;justify-content:center;padding:20px}body>*{background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12)}@media print{html,body{background:#fff;padding:0}body>*{box-shadow:none}}</style>' +
    `</head><body>${clone.outerHTML}</body></html>`
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

// ── Sample bill data ──────────────────────────────────────────────────────────

function buildBill(): BillDocumentData {
  const now = new Date()
  const due = new Date(now)
  due.setDate(due.getDate() + 20)

  const fmt = (d: Date) => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    return `${String(d.getDate()).padStart(2,'0')}-${months[d.getMonth()]}-${d.getFullYear()}`
  }

  return {
    docType: 'water_bill',
    officeName: 'Water Supply Office',
    municipalityName: 'Sample Municipality',
    billNumber: `BILL-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    billDate: fmt(now),
    dueDate: fmt(due),
    consumerId: 'CNS-DEMO001',
    consumerName: 'Ram Bahadur Thapa',
    address: 'Ward 3, Main Road',
    mobile: '9841234567',
    ward: 'Ward 3',
    meterNumber: 'MTR-2024-0001',
    meterSize: '15mm',
    previousReading: 120,
    currentReading: 135,
    consumedUnits: 15,
    meterStatus: 'NORMAL',
    minimumCharge: 200,
    consumptionCharge: 120,
    serviceCharge: 50,
    vatTax: 22,
    currentBill: 442,
    previousDue: 0,
    advanceAdjustment: 0,
    totalPayable: 442,
    paymentStatus: 'UNPAID',
    dueAmount: 442,
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function GenerateBillPage() {
  const t = useT()
  const navigate = useNavigate()
  const bill = buildBill()

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/billing')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
            aria-label={t('goBack')}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('waterBill')}</h1>
            <p className="text-xs text-slate-400">
              {bill.consumerName} · {bill.billNumber}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => popupPrint('generated-bill-doc')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
          <button
            type="button"
            onClick={() => navigate('/billing')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Preview label */}
      <div className="text-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          80mm Thermal Receipt Preview
        </span>
      </div>

      {/* Thermal bill */}
      <div className="flex justify-center pb-8">
        <div style={{ boxShadow: '0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)', background: '#fff' }}>
          <UnifiedBillDocument
            data={bill}
            id="generated-bill-doc"
            paperWidth="80mm"
          />
        </div>
      </div>
    </div>
  )
}
