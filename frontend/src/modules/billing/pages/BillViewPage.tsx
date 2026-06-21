import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared/UnifiedBillDocument'

// ── Same bill data shared with BillingPage ────────────────────────────────────
// (in a real app this would come from an API call using the id param)

const BILL_DATA: Record<string, {
  bill_number: string
  bill_date: string
  due_date: string
  billing_period_start: string
  billing_period_end: string
  consumer_code: string
  consumer_name: string
  phone: string
  address: string
  ward: string
  municipality: string
  meter_number: string
  meter_size: string
  previous_reading: number
  current_reading: number
  consumption: number
  usage_charge: number
  service_charge: number
  penalty: number
  total_amount: number
  paid_amount: number
  due_amount: number
  payment_status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE'
  payment_method: string | null
  paid_at: string | null
}> = {
  '1':  { bill_number: 'BIL-2081-1345', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1345', consumer_name: 'Ram Kumar Shrestha',   phone: '9841234567', address: 'Ward No. 7, Tole 3',       ward: 'Ward No. 7', municipality: 'Sample Municipality', meter_number: 'MTR-2023-1345', meter_size: '15mm', previous_reading: 1180, current_reading: 1250, consumption: 70,  usage_charge: 1000, service_charge: 250, penalty: 0,  total_amount: 1250, paid_amount: 1250, due_amount: 0,    payment_status: 'PAID',    payment_method: 'eSewa',        paid_at: '2024-05-20' },
  '2':  { bill_number: 'BIL-2081-1344', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1344', consumer_name: 'Sita Devi Adhikari',    phone: '9852345678', address: 'Ward No. 3, Main Road',     ward: 'Ward No. 3', municipality: 'Sample Municipality', meter_number: 'MTR-2022-1344', meter_size: '15mm', previous_reading: 780,  current_reading: 850,  consumption: 70,  usage_charge: 700,  service_charge: 250, penalty: 0,  total_amount: 950,  paid_amount: 950,  due_amount: 0,    payment_status: 'PAID',    payment_method: 'Cash',         paid_at: '2024-05-18' },
  '3':  { bill_number: 'BIL-2081-1343', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1343', consumer_name: 'Mohan Bahadur Khadka',  phone: '9801234567', address: 'Ward No. 1, Hillside',      ward: 'Ward No. 1', municipality: 'Sample Municipality', meter_number: 'MTR-2021-1343', meter_size: '15mm', previous_reading: 610,  current_reading: 666,  consumption: 56,  usage_charge: 430,  service_charge: 250, penalty: 0,  total_amount: 680,  paid_amount: 680,  due_amount: 0,    payment_status: 'PAID',    payment_method: 'Khalti',       paid_at: '2024-05-21' },
  '4':  { bill_number: 'BIL-2081-1342', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1342', consumer_name: 'Laxmi Kumari Thapa',   phone: '9823456789', address: 'Ward No. 5, New Colony',    ward: 'Ward No. 5', municipality: 'Sample Municipality', meter_number: 'MTR-2023-1342', meter_size: '15mm', previous_reading: 2010, current_reading: 2150, consumption: 140, usage_charge: 850,  service_charge: 250, penalty: 0,  total_amount: 1100, paid_amount: 700,  due_amount: 400,  payment_status: 'PARTIAL', payment_method: 'Cash',         paid_at: null },
  '5':  { bill_number: 'BIL-2081-1341', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1341', consumer_name: 'Gopal Prasad Paudel',  phone: '9845678901', address: 'Ward No. 8, East Tole',     ward: 'Ward No. 8', municipality: 'Sample Municipality', meter_number: 'MTR-2020-1341', meter_size: '20mm', previous_reading: 1620, current_reading: 1785, consumption: 165, usage_charge: 1550, service_charge: 250, penalty: 0,  total_amount: 1800, paid_amount: 0,    due_amount: 1800, payment_status: 'UNPAID',  payment_method: null,           paid_at: null },
  '6':  { bill_number: 'BIL-2081-1340', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1340', consumer_name: 'Sunita Maharjan',      phone: '9867890123', address: 'Ward No. 2, River Side',    ward: 'Ward No. 2', municipality: 'Sample Municipality', meter_number: 'MTR-2019-1340', meter_size: '15mm', previous_reading: 960,  current_reading: 1050, consumption: 90,  usage_charge: 900,  service_charge: 250, penalty: 0,  total_amount: 1150, paid_amount: 0,    due_amount: 1150, payment_status: 'OVERDUE', payment_method: null,           paid_at: null },
  '7':  { bill_number: 'BIL-2081-1339', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1339', consumer_name: 'Bikash Tamang',        phone: '9812345678', address: 'Ward No. 6, Market Area',   ward: 'Ward No. 6', municipality: 'Sample Municipality', meter_number: 'MTR-2022-1339', meter_size: '15mm', previous_reading: 760,  current_reading: 830,  consumption: 70,  usage_charge: 600,  service_charge: 250, penalty: 0,  total_amount: 850,  paid_amount: 850,  due_amount: 0,    payment_status: 'PAID',    payment_method: 'Cash',         paid_at: '2024-05-19' },
  '8':  { bill_number: 'BIL-2081-1338', bill_date: '2024-05-01', due_date: '2024-05-20', billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', consumer_code: 'CON-2081-1338', consumer_name: 'Rupa Oli',             phone: '9843456789', address: 'Ward No. 4, Old Bazaar',    ward: 'Ward No. 4', municipality: 'Sample Municipality', meter_number: 'MTR-2024-1338', meter_size: '15mm', previous_reading: 920,  current_reading: 980,  consumption: 60,  usage_charge: 310,  service_charge: 250, penalty: 0,  total_amount: 560,  paid_amount: 0,    due_amount: 560,  payment_status: 'UNPAID',  payment_method: null,           paid_at: null },
  '9':  { bill_number: 'BIL-2081-1337', bill_date: '2024-04-01', due_date: '2024-04-20', billing_period_start: '2024-04-01', billing_period_end: '2024-04-30', consumer_code: 'CON-2081-1337', consumer_name: 'Prakash Gurung',       phone: '9856781234', address: 'Ward No. 9, Upper Tole',    ward: 'Ward No. 9', municipality: 'Sample Municipality', meter_number: 'MTR-2023-1337', meter_size: '15mm', previous_reading: 430,  current_reading: 495,  consumption: 65,  usage_charge: 520,  service_charge: 250, penalty: 80, total_amount: 850,  paid_amount: 0,    due_amount: 850,  payment_status: 'OVERDUE', payment_method: null,           paid_at: null },
  '10': { bill_number: 'BIL-2081-1336', bill_date: '2024-04-01', due_date: '2024-04-20', billing_period_start: '2024-04-01', billing_period_end: '2024-04-30', consumer_code: 'CON-2081-1336', consumer_name: 'Kamala Shrestha',      phone: '9870012345', address: 'Ward No. 3, South Block',   ward: 'Ward No. 3', municipality: 'Sample Municipality', meter_number: 'MTR-2021-1336', meter_size: '15mm', previous_reading: 670,  current_reading: 738,  consumption: 68,  usage_charge: 544,  service_charge: 250, penalty: 0,  total_amount: 794,  paid_amount: 794,  due_amount: 0,    payment_status: 'PAID',    payment_method: 'eSewa',        paid_at: '2024-04-18' },
  '11': { bill_number: 'BIL-2081-1335', bill_date: '2024-03-01', due_date: '2024-03-20', billing_period_start: '2024-03-01', billing_period_end: '2024-03-31', consumer_code: 'CON-2081-1335', consumer_name: 'Deepak Rai',           phone: '9834560987', address: 'Ward No. 6, Lakeside',      ward: 'Ward No. 6', municipality: 'Sample Municipality', meter_number: 'MTR-2020-1335', meter_size: '20mm', previous_reading: 2250, current_reading: 2390, consumption: 140, usage_charge: 1120, service_charge: 300, penalty: 0,  total_amount: 1420, paid_amount: 1420, due_amount: 0,    payment_status: 'PAID',    payment_method: 'Bank Transfer', paid_at: '2024-03-17' },
}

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

// ── Page ──────────────────────────────────────────────────────────────────────

export default function BillViewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const bill = BILL_DATA[id ?? '']

  if (!bill) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-lg font-bold text-slate-700">Bill not found</p>
        <button
          onClick={() => navigate('/billing')}
          className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Back to Billing
        </button>
      </div>
    )
  }

  const docData: BillDocumentData = {
    docType: 'water_bill',
    officeName: 'Water Supply Office',
    municipalityName: bill.municipality,
    billNumber: bill.bill_number,
    billDate: bill.bill_date,
    dueDate: bill.due_date,
    consumerId: bill.consumer_code,
    consumerName: bill.consumer_name,
    address: bill.address,
    mobile: bill.phone,
    ward: bill.ward,
    meterNumber: bill.meter_number,
    meterSize: bill.meter_size,
    previousReading: bill.previous_reading,
    currentReading: bill.current_reading,
    consumedUnits: bill.consumption,
    consumptionCharge: bill.usage_charge,
    serviceCharge: bill.service_charge,
    penalty: bill.penalty ?? 0,
    vatTax: undefined,
    currentBill: bill.total_amount,
    previousDue: 0,
    advanceAdjustment: 0,
    totalPayable: bill.total_amount,
    paymentStatus: bill.payment_status,
    paymentMethod: bill.payment_method ?? undefined,
    amountPaid: bill.paid_amount,
    dueAmount: bill.due_amount,
    advanceAmount: 0,
    collectedBy: bill.payment_method ? 'Admin' : undefined,
    collectionDate: bill.paid_at ?? undefined,
  }

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/billing')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Payment Receipt</h1>
            <p className="text-xs text-slate-400">
              {bill.consumer_name} · {bill.bill_number}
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

      {/* ── Thermal receipt centered ── */}
      <div className="flex justify-center pb-8">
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
      </div>
    </div>
  )
}
