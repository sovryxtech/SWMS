import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Printer, Loader2 } from 'lucide-react'
import { useT } from '@/i18n'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'
import { fetchBill } from '@/modules/billing/services/billingService'
import BillQRCode from '@/components/payments/BillQRCode'
import type { Bill } from '@/types'

// ── Print helper ──────────────────────────────────────────────────────────────

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.position = 'static'
  clone.style.left = ''
  clone.style.top = ''
  const w = window.open('', '_blank', 'width=440,height=860')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bill</title>' +
    '<style>@page{size:80mm auto;margin:0}*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}html,body{background:#f5f5f5;display:flex;justify-content:center;padding:20px}body>*{background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.12)}@media print{html,body{background:#fff;padding:0}body>*{box-shadow:none}}</style>' +
    `</head><body>${clone.outerHTML}</body></html>`
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

function statusToPayStatus(s: string): BillDocumentData['paymentStatus'] {
  if (s === 'paid') return 'PAID'
  if (s === 'partial') return 'PARTIAL'
  if (s === 'overdue') return 'OVERDUE'
  return 'UNPAID'
}

function billToDocData(bill: Bill): BillDocumentData {
  const payStatus = statusToPayStatus(bill.status)
  return {
    docType: 'water_bill',
    officeName: 'Water Supply Office',
    municipalityName: 'Sample Municipality',
    billNumber: bill.bill_number,
    billDate: bill.created_at?.slice(0, 10) ?? '',
    dueDate: bill.due_date,
    consumerId: bill.consumer?.consumer_code ?? `CNS-${bill.consumer_id}`,
    consumerName: bill.consumer?.name ?? '',
    address: bill.consumer?.address ?? '',
    mobile: bill.consumer?.phone ?? '',
    meterNumber: '',
    meterSize: '',
    previousReading: bill.previous_reading,
    currentReading: bill.current_reading,
    consumedUnits: bill.consumption,
    consumptionCharge: bill.usage_charge,
    serviceCharge: bill.service_charge,
    penalty: bill.penalty ?? 0,
    vatTax: (bill as any).tax_amount ?? undefined,
    currentBill: bill.total_amount,
    previousDue: 0,
    advanceAdjustment: 0,
    totalPayable: bill.total_amount,
    paymentStatus: payStatus,
    paymentMethod: bill.payment_method ?? undefined,
    amountPaid: bill.paid_amount,
    dueAmount: bill.due_amount,
    advanceAmount: 0,
    collectedBy: bill.paid_at ? 'Admin' : undefined,
    collectionDate: bill.paid_at ?? undefined,
    qrPaymentUrl: (bill as any).qr_payment_url,
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function BillViewPage() {
  const t = useT()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [bill, setBill] = useState<Bill | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchBill(Number(id))
      .then(setBill)
      .catch(() => setBill(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <p className="mt-3 text-sm text-slate-500">{t('loading')}</p>
      </div>
    )
  }

  if (!bill) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-lg font-bold text-slate-700">{t('notFound')}</p>
        <button
          onClick={() => navigate('/billing')}
          className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
        >
          {t('goBack')}
        </button>
      </div>
    )
  }

  const docData = billToDocData(bill)

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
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
            <h1 className="text-xl font-bold text-slate-900">{t('printReceipt')}</h1>
            <p className="text-xs text-slate-400">
              {bill.consumer?.name ?? (bill as any).consumer_name} · {bill.bill_number}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => popupPrint('bill-view-doc')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print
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

      {/* ── Preview label ── */}
      <div className="text-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          80mm Thermal Receipt Preview
        </span>
      </div>

      {/* ── Thermal receipt centered with QR code sidebar ── */}
      <div className="flex items-start justify-center gap-6 pb-8">
        <div
          style={{
            boxShadow: '0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)',
            background: '#fff',
          }}
        >
          <UnifiedBillDocument
            data={docData}
            id="bill-view-doc"
            paperWidth="80mm"
          />
        </div>

        {/* QR Code Sidebar */}
        <div style={{ width: '320px' }}>
          <BillQRCode
            billId={bill.id}
            billNumber={bill.bill_number}
            initialQrUrl={(bill as any).qr_payment_url}
            initialExpiresAt={(bill as any).qr_expires_at}
          />
        </div>
      </div>
    </div>
  )
}
