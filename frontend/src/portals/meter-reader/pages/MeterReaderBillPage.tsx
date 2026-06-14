import { useMemo } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Printer, Download, Share2, ArrowLeft, Receipt, CreditCard, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { getConsumerByCode, getMeterByConsumerId, getBillingInfo, calculateBillAmount } from '@/mocks/meterReaderStore'
import { getMockReadings, getMockBills } from '@/mocks/mockData'

export default function MeterReaderBillPage() {
  const { code } = useParams()
  const navigate = useNavigate()

  const consumer = code ? getConsumerByCode(decodeURIComponent(code)) : undefined
  const meter = consumer ? getMeterByConsumerId(consumer.id) : undefined
  const billing = consumer ? getBillingInfo(consumer.id) : null

  const readings = useMemo(() => {
    if (!consumer) return []
    return getMockReadings()
      .filter((r) => r.consumer_id === consumer.id)
      .sort((a, b) => b.reading_date.localeCompare(a.reading_date))
  }, [consumer])

  const bills = useMemo(() => {
    if (!consumer) return []
    return getMockBills()
      .filter((b) => b.consumer_id === consumer.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [consumer])

  const latestReading = readings[0] ?? null
  const latestBill = bills[0] ?? null
  const previousReading = billing?.previousReading ?? latestReading?.previous_reading ?? 0
  const currentReading = latestReading?.current_reading ?? 0
  const consumption = latestReading?.consumption ?? 0

  const amounts = useMemo(() => {
    if (!consumer || consumption <= 0) return null
    const base = calculateBillAmount(consumption, consumer.connection_type)
    return {
      ...base,
      previous_due: billing?.outstandingDue ?? 0,
      penalty: 0,
      grand_total: base.total_amount + (billing?.outstandingDue ?? 0),
      bill_number: latestBill?.bill_number ?? 'N/A',
      bill_status: latestBill?.status ?? 'unpaid',
    }
  }, [consumer, consumption, billing, latestBill])

  if (!consumer) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
        <Receipt className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">Consumer not found.</p>
        <Link to="/meter-reader/search" className="mt-2 inline-block text-sm font-semibold text-emerald-700 hover:underline">&larr; Back to search</Link>
      </div>
    )
  }

  const billPaid = latestBill?.status === 'paid'

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link to={`/meter-reader/consumer/${encodeURIComponent(consumer.consumer_code)}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> {consumer.name}
        </Link>
        <div className="flex gap-2">
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Printer className="h-4 w-4" /> Print
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="h-4 w-4" /> PDF
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>
      </div>

      {/* Bill Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" id="bill-print">
        {/* Header */}
        <div className="border-b border-slate-100 bg-emerald-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-100">WATER BILL</p>
              {amounts && <p className="font-mono text-lg font-bold">{amounts.bill_number}</p>}
            </div>
            <Receipt className="h-8 w-8 text-white/60" />
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Consumer */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="grid gap-2 sm:grid-cols-2 text-sm">
              <div>
                <span className="text-xs text-slate-400">Consumer</span>
                <p className="font-bold text-slate-900">{consumer.name}</p>
                <p className="font-mono text-xs text-emerald-700">{consumer.consumer_code}</p>
              </div>
              <div>
                <span className="text-xs text-slate-400">Meter No</span>
                <p className="font-bold text-slate-900">{meter?.meter_number ?? '—'}</p>
                <span className="text-xs text-slate-400">Address</span>
                <p className="text-slate-700">{consumer.address}</p>
              </div>
            </div>
          </div>

          {/* Reading Summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Previous Reading', value: previousReading },
              { label: 'Current Reading', value: currentReading },
              { label: 'Consumption', value: `${consumption} Units`, highlight: true },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{item.label}</p>
                <p className={`mt-1 text-xl font-bold ${item.highlight ? 'text-emerald-700' : 'text-slate-900'}`}>{item.value}</p>
              </div>
            ))}
          </div>

          {/* Amount Breakdown */}
          {amounts && (
            <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Water Charge ({consumption} units &times; Rs. 6)</span>
                <span>Rs. {amounts.usage_charge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Service Charge</span>
                <span>Rs. {amounts.service_charge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Meter Rent</span>
                <span>Rs. {amounts.meter_rent.toLocaleString()}</span>
              </div>
              {amounts.previous_due > 0 && (
                <div className="flex justify-between text-rose-600">
                  <span>Previous Due</span>
                  <span>Rs. {amounts.previous_due.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Penalty</span>
                <span>Rs. {amounts.penalty.toLocaleString()}</span>
              </div>
              <div className="my-2 h-px bg-slate-200" />
              <div className="flex justify-between font-bold text-slate-900 text-base">
                <span>TOTAL PAYABLE</span>
                <span className="text-xl text-emerald-700">Rs. {amounts.grand_total.toLocaleString()}</span>
              </div>
              {billPaid && (
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-50 p-2 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="font-semibold">Bill Status: PAID</span>
                </div>
              )}
            </div>
          )}

          {!amounts && (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
              No bill data available for this consumer.
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {amounts && !billPaid && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            variant="success"
            size="lg"
            onClick={() => navigate(`/meter-reader/payments?consumer=${encodeURIComponent(consumer.consumer_code)}`)}
          >
            <CreditCard className="h-4 w-4" /> Pay Now
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/meter-reader/search')}>
            Next Consumer
          </Button>
        </div>
      )}

      {billPaid && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="success" size="lg" onClick={() => navigate(`/meter-reader/receipt/${encodeURIComponent(consumer.consumer_code)}`)}>
            <Receipt className="h-4 w-4" /> View Receipt
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/meter-reader/search')}>
            Next Consumer
          </Button>
        </div>
      )}
    </div>
  )
}
