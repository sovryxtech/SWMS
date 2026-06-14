import { useState, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Printer, Download, Share2, ArrowLeft, CheckCircle2, Bluetooth, FileText } from 'lucide-react'
import { Button } from '@/components/ui'
import { getConsumerByCode, getMeterByConsumerId, getBillingInfo, getPreviousReadingValue } from '@/mocks/meterReaderStore'
import { getMockBills, getMockPayments, getMockReadings } from '@/mocks/mockData'
import ThermalReceipt from '../components/ThermalReceipt'
import { buildReceiptData, printBluetooth } from '../utils/thermalPrint'

export default function MeterReaderReceiptPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [btPrinting, setBtPrinting] = useState(false)
  const [btError, setBtError] = useState<string | null>(null)

  const consumer = code ? getConsumerByCode(decodeURIComponent(code)) : undefined
  const bills = consumer
    ? getMockBills().filter((b) => b.consumer_id === consumer.id).sort((a, b) => b.created_at.localeCompare(a.created_at))
    : []
  const lastPaidBill = bills.find((b) => b.status === 'paid')
  const payments = getMockPayments()
  const lastPayment = lastPaidBill ? payments.find((p) => p.bill_id === lastPaidBill.id) : null
  const meter = consumer ? getMeterByConsumerId(consumer.id) : undefined
  const billing = consumer ? getBillingInfo(consumer.id) : null
  const readings = consumer
    ? getMockReadings().filter((r) => r.consumer_id === consumer.id).sort((a, b) => b.reading_date.localeCompare(a.reading_date))
    : []
  const latestReading = readings[0] ?? null

  const receiptData = useMemo(() => {
    if (!consumer || !lastPaidBill || !lastPayment || !meter) return null
    const prevReading = getPreviousReadingValue(consumer.id)
    const vatTax = Math.round((lastPaidBill.usage_charge + lastPaidBill.service_charge + 50) * 0.05)
    const currentTotal = lastPaidBill.total_amount + vatTax
    const paymentDate = lastPayment.payment_date || lastPaidBill.paid_at || new Date().toISOString()

    return buildReceiptData({
      consumerId: consumer.consumer_code,
      consumerName: consumer.name,
      address: consumer.address || '',
      mobile: consumer.phone || '',
      meterNumber: meter.meter_number,
      municipality: consumer.municipality || 'Sample Municipality',
      ward: consumer.ward_number || '—',
      previousReading: lastPaidBill.previous_reading,
      currentReading: lastPaidBill.current_reading,
      consumption: lastPaidBill.consumption,
      meterStatus: latestReading?.source === 'pos' ? 'Normal' : 'NORMAL',
      minimumCharge: 50,
      consumptionCharge: lastPaidBill.usage_charge,
      serviceCharge: lastPaidBill.service_charge,
      vatTax,
      currentBillAmount: currentTotal,
      previousDue: billing?.outstandingDue ?? 0,
      totalPayable: currentTotal + (billing?.outstandingDue ?? 0),
      paymentMethod: lastPayment.payment_method,
      amountPaid: lastPayment.amount,
      billNumber: lastPaidBill.bill_number,
      receiptNumber: lastPayment.receipt_number,
      transactionId: lastPayment.transaction_id || '—',
      paymentDate,
      collectedBy: 'Meter Reader',
    })
  }, [consumer, lastPaidBill, lastPayment, meter, billing, latestReading])

  const handleBluetoothPrint = async () => {
    if (!receiptData) return
    setBtPrinting(true)
    setBtError(null)
    try {
      await printBluetooth(receiptData, '80mm')
    } catch (err: any) {
      setBtError(err.message || 'Bluetooth print failed')
    } finally {
      setBtPrinting(false)
    }
  }

  const handleBrowserPrint = () => {
    window.print()
  }

  const handlePDF = () => {
    window.print()
  }

  if (!consumer || !lastPaidBill || !lastPayment) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">No paid bill or receipt found for this consumer.</p>
        <Link to="/meter-reader/search" className="mt-2 inline-block text-sm font-semibold text-emerald-700 hover:underline">&larr; Search consumers</Link>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <Link to={`/meter-reader/consumer/${encodeURIComponent(consumer.consumer_code)}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> {consumer.name}
        </Link>
        <div className="flex gap-2">
          <button onClick={handleBluetoothPrint} disabled={btPrinting}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
            <Bluetooth className={`h-4 w-4 ${btPrinting ? 'animate-pulse' : ''}`} /> {btPrinting ? 'Printing...' : 'BT Print'}
          </button>
          <button onClick={handleBrowserPrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Printer className="h-4 w-4" /> Print
          </button>
          <button onClick={handlePDF}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="h-4 w-4" /> PDF
          </button>
        </div>
      </div>

      {btError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {btError}
        </div>
      )}

      {/* Thermal Receipt */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden" id="receipt-print">
        {receiptData && <ThermalReceipt data={receiptData} paperWidth="80mm" />}
      </div>

      {/* Print Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Print Options</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleBluetoothPrint} disabled={btPrinting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-200 disabled:opacity-50">
            <Bluetooth className={`h-3.5 w-3.5 ${btPrinting ? 'animate-pulse' : ''}`} /> Bluetooth Thermal Printer
          </button>
          <button onClick={handleBrowserPrint}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200">
            <Printer className="h-3.5 w-3.5" /> Browser Print
          </button>
          <button onClick={handlePDF}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-200">
            <FileText className="h-3.5 w-3.5" /> Save PDF
          </button>
        </div>
      </div>

      {/* Share options */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Share Receipt</p>
        <div className="flex flex-wrap gap-2">
          {[
            { icon: Share2, label: 'Share WhatsApp', color: 'bg-emerald-100 text-emerald-700' },
            { icon: Share2, label: 'Send SMS', color: 'bg-blue-100 text-blue-700' },
            { icon: Share2, label: 'Email', color: 'bg-violet-100 text-violet-700' },
          ].map((s) => (
            <button key={s.label} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${s.color}`}>
              <s.icon className="h-3.5 w-3.5" /> {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="success" size="lg" className="flex-1" onClick={() => navigate('/meter-reader/search')}>
          Next Consumer
        </Button>
        <Button variant="secondary" size="lg" className="flex-1" onClick={() => navigate('/meter-reader')}>
          Dashboard
        </Button>
      </div>
    </div>
  )
}
