import { useState } from 'react'
import { Download, Eye, X, Search, Calendar, Filter, Printer } from 'lucide-react'
import { formatDisplayDate, formatDisplayTime } from '../utils/thermalPrint'
import { printReceipt, formatReceiptDate, formatReceiptTime, type ReceiptData } from '@/components/shared/ReceiptPrinter'
import { useT } from '@/i18n'

// Mock payment history data
const MOCK_PAYMENT_HISTORY = [
  {
    id: '1',
    receiptNo: 'RCP-2026-001',
    billNo: 'BILL-2026-0125',
    date: '2026-06-16T09:15:00',
    consumerName: 'Ram Bahadur Thapa',
    consumerId: 'CON-2026-0125',
    meterNo: 'MTR-00852',
    amount: 1840.00,
    method: 'CASH',
    status: 'completed',
    previousReading: 850,
    currentReading: 1050,
    consumption: 200,
  },
  {
    id: '2',
    receiptNo: 'RCP-2026-002',
    billNo: 'BILL-2026-0132',
    date: '2026-06-16T10:30:00',
    consumerName: 'Sita Devi Sharma',
    consumerId: 'CON-2026-0132',
    meterNo: 'MTR-00867',
    amount: 2150.00,
    method: 'ESEWA',
    status: 'completed',
    previousReading: 1200,
    currentReading: 1450,
    consumption: 250,
  },
  {
    id: '3',
    receiptNo: 'RCP-2026-003',
    billNo: 'BILL-2026-0145',
    date: '2026-06-15T14:20:00',
    consumerName: 'Krishna Prasad Gupta',
    consumerId: 'CON-2026-0145',
    meterNo: 'MTR-00891',
    amount: 1550.00,
    method: 'CASH',
    status: 'completed',
    previousReading: 650,
    currentReading: 800,
    consumption: 150,
  },
  {
    id: '4',
    receiptNo: 'RCP-2026-004',
    billNo: 'BILL-2026-0168',
    date: '2026-06-15T16:45:00',
    consumerName: 'Bishnu Kumar Karki',
    consumerId: 'CON-2026-0168',
    meterNo: 'MTR-00912',
    amount: 3200.00,
    method: 'BANK',
    status: 'completed',
    previousReading: 2100,
    currentReading: 2450,
    consumption: 350,
  },
  {
    id: '5',
    receiptNo: 'RCP-2026-005',
    billNo: 'BILL-2026-0189',
    date: '2026-06-14T11:00:00',
    consumerName: 'Maya Tamang',
    consumerId: 'CON-2026-0189',
    meterNo: 'MTR-00934',
    amount: 1320.00,
    method: 'KHALTI',
    status: 'completed',
    previousReading: 450,
    currentReading: 580,
    consumption: 130,
  },
]

const RATE_PER_UNIT = 8
const VAT_RATE = 0.10
const MIN_CHARGE = 200
const METER_RENT = 50
const SVC_CHARGE = 50

function calculateBillDetails(consumption: number, previousDue = 0) {
  const consumptionCharge = consumption * RATE_PER_UNIT
  const vatTax = Math.round((consumptionCharge + SVC_CHARGE + METER_RENT) * VAT_RATE)
  const currentBill = MIN_CHARGE + consumptionCharge + SVC_CHARGE + METER_RENT + vatTax
  const totalPayable = currentBill + previousDue
  
  return {
    minCharge: MIN_CHARGE,
    consumptionCharge,
    svcCharge: SVC_CHARGE,
    meterRent: METER_RENT,
    vatTax,
    currentBill,
    previousDue,
    totalPayable,
  }
}

/* ─── No local print functions needed - using centralized ReceiptPrinter ── */

export default function MeterReaderPaymentHistoryPage() {
  const t = useT() as any
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('all')

  const filteredPayments = MOCK_PAYMENT_HISTORY.filter((payment) => {
    const matchesSearch =
      payment.consumerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.consumerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.receiptNo.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesDate =
      dateFilter === 'all' ||
      (dateFilter === 'today' && new Date(payment.date).toDateString() === new Date().toDateString()) ||
      (dateFilter === 'yesterday' && new Date(payment.date).toDateString() === new Date(Date.now() - 86400000).toDateString())

    return matchesSearch && matchesDate
  })

  const totalAmount = filteredPayments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Collected</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">Rs. {totalAmount.toLocaleString()}</p>
          <p className="text-xs text-slate-400 mt-1">{filteredPayments.length} payments</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Today</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {MOCK_PAYMENT_HISTORY.filter((p) => new Date(p.date).toDateString() === new Date().toDateString()).length}
          </p>
          <p className="text-xs text-slate-400 mt-1">payments</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Cash</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">
            {MOCK_PAYMENT_HISTORY.filter((p) => p.method === 'CASH').length}
          </p>
          <p className="text-xs text-slate-400 mt-1">payments</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Digital</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {MOCK_PAYMENT_HISTORY.filter((p) => p.method !== 'CASH').length}
          </p>
          <p className="text-xs text-slate-400 mt-1">payments</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by consumer name, ID, or receipt no..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { value: 'all', label: 'All Time' },
            { value: 'today', label: 'Today' },
            { value: 'yesterday', label: 'Yesterday' },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setDateFilter(filter.value)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${
                dateFilter === filter.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {filter.value !== 'all' && <Calendar className="h-4 w-4" />}
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Payment List */}
      <div className="space-y-3">
        {filteredPayments.map((payment) => {
          const billDetails = calculateBillDetails(payment.consumption)
          return (
            <div
              key={payment.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{payment.consumerName}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{payment.consumerId}</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                  PAID ✓
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Receipt No</p>
                  <p className="font-semibold font-mono text-slate-900">{payment.receiptNo}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Amount</p>
                  <p className="font-bold text-blue-600">Rs. {payment.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Date & Time</p>
                  <p className="font-semibold text-slate-900 text-xs">
                    {formatDisplayDate(payment.date)} {formatDisplayTime(payment.date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Method</p>
                  <p className="font-semibold text-slate-900">{payment.method}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const billDetails = calculateBillDetails(payment.consumption)
                    const receiptData: ReceiptData = {
                      receiptNo: payment.receiptNo,
                      billNo: payment.billNo,
                      date: formatReceiptDate(payment.date),
                      time: formatReceiptTime(payment.date),
                      consumerId: payment.consumerId,
                      consumerName: payment.consumerName,
                      mobile: '9851022456',
                      address: 'Ward 4, Market Chowk',
                      ward: 'Ward 4',
                      meterNo: payment.meterNo,
                      meterSize: '15mm',
                      previousReading: payment.previousReading,
                      currentReading: payment.currentReading,
                      consumedUnit: payment.consumption,
                      meterStatus: 'NORMAL',
                      minimumCharge: billDetails.minCharge,
                      consumptionCharge: billDetails.consumptionCharge,
                      serviceCharge: billDetails.svcCharge,
                      vatTax: billDetails.vatTax,
                      currentBill: billDetails.currentBill,
                      previousDue: billDetails.previousDue,
                      advanceAdjustment: 0,
                      totalPayable: billDetails.totalPayable,
                      paymentStatus: 'PAID',
                      paymentMethod: payment.method,
                      amountPaid: payment.amount,
                      dueAmount: 0,
                      advanceAmount: 0,
                      collectedBy: 'Hari Prasad',
                      transactionId: payment.receiptNo,
                    }
                    printReceipt(receiptData, t)
                  }}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                >
                  <Printer className="h-4 w-4" />
                  Print Receipt
                </button>
                <button
                  onClick={() => {
                    const billDetails = calculateBillDetails(payment.consumption)
                    const receiptData: ReceiptData = {
                      receiptNo: payment.receiptNo,
                      billNo: payment.billNo,
                      date: formatReceiptDate(payment.date),
                      time: formatReceiptTime(payment.date),
                      consumerId: payment.consumerId,
                      consumerName: payment.consumerName,
                      mobile: '9851022456',
                      address: 'Ward 4, Market Chowk',
                      ward: 'Ward 4',
                      meterNo: payment.meterNo,
                      meterSize: '15mm',
                      previousReading: payment.previousReading,
                      currentReading: payment.currentReading,
                      consumedUnit: payment.consumption,
                      meterStatus: 'NORMAL',
                      minimumCharge: billDetails.minCharge,
                      consumptionCharge: billDetails.consumptionCharge,
                      serviceCharge: billDetails.svcCharge,
                      vatTax: billDetails.vatTax,
                      currentBill: billDetails.currentBill,
                      previousDue: billDetails.previousDue,
                      advanceAdjustment: 0,
                      totalPayable: billDetails.totalPayable,
                      paymentStatus: 'PAID',
                      paymentMethod: payment.method,
                      amountPaid: payment.amount,
                      dueAmount: 0,
                      advanceAmount: 0,
                      collectedBy: 'Hari Prasad',
                      transactionId: payment.receiptNo,
                    }
                    printReceipt(receiptData, t)
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-blue-600 bg-white px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        })}

        {filteredPayments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
              <Search className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-700">No payments found</h3>
            <p className="mt-1 text-sm text-slate-500">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  )
}
