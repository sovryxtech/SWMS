export interface PaymentHistoryRecord {
  id: number
  receiptNumber: string
  paymentId: string
  consumerName: string
  consumerId: string
  consumerPhone: string
  address: string
  billNumber: string
  billingMonth: string
  amount: number
  paymentMethod: string
  transactionId: string
  paymentDate: string
  receivedBy: string
  verifiedBy: string
  recordedDate: string
  verifiedDate: string
  consumption: string
  dueDate: string
  status: 'verified' | 'manual_payment' | 'refunded' | 'partial'
}

const STORAGE_KEY = 'swms_payment_history_records'

const DEFAULT_RECORDS: PaymentHistoryRecord[] = [
  { id: 1, receiptNumber: 'RCPT-2026-0065', paymentId: 'PAY-004', consumerName: 'Ram Bahadur Thapa', consumerId: 'CNS-001', consumerPhone: '9841234567', address: 'Ward 3, Main Road', billNumber: 'BILL-2025-00124', billingMonth: 'Jestha 2082', amount: 1250, paymentMethod: 'eSewa', transactionId: 'ESW-8A3F2B', paymentDate: '2026-06-19', receivedBy: 'Admin', verifiedBy: 'Super Admin', recordedDate: '2026-06-19 10:30 AM', verifiedDate: '2026-06-19 11:00 AM', consumption: '32 KL', dueDate: '2026-07-15', status: 'verified' },
  { id: 2, receiptNumber: 'RCPT-2026-0066', paymentId: 'PAY-007', consumerName: 'Sita Tamang', consumerId: 'CNS-002', consumerPhone: '9812345678', address: 'Ward 2, Lakeside', billNumber: 'BILL-2025-00125', billingMonth: 'Jestha 2082', amount: 850, paymentMethod: 'Cash', transactionId: '—', paymentDate: '2026-06-18', receivedBy: 'Admin', verifiedBy: '—', recordedDate: '2026-06-18 14:15 PM', verifiedDate: '—', consumption: '18 KL', dueDate: '2026-07-15', status: 'manual_payment' },
  { id: 3, receiptNumber: 'RCPT-2026-0067', paymentId: 'PAY-009', consumerName: 'Kumar Rai', consumerId: 'CNS-003', consumerPhone: '9851023456', address: 'Ward 4, Market Chowk', billNumber: 'BILL-2025-00126', billingMonth: 'Jestha 2082', amount: 3350, paymentMethod: 'Khalti', transactionId: 'KHT-7D1E9C', paymentDate: '2026-06-18', receivedBy: 'Admin', verifiedBy: 'Super Admin', recordedDate: '2026-06-18 09:45 AM', verifiedDate: '2026-06-18 10:15 AM', consumption: '67 KL', dueDate: '2026-07-15', status: 'verified' },
  { id: 4, receiptNumber: 'RCPT-2026-0068', paymentId: 'PAY-010', consumerName: 'Maya Magar', consumerId: 'CNS-004', consumerPhone: '9800112233', address: 'Ward 1, Hillside', billNumber: 'BILL-2025-00127', billingMonth: 'Baishakh 2082', amount: 2100, paymentMethod: 'Fonepay', transactionId: 'FNP-4B5C8A', paymentDate: '2026-06-17', receivedBy: 'Admin', verifiedBy: '—', recordedDate: '2026-06-17 16:20 PM', verifiedDate: '—', consumption: '45 KL', dueDate: '2026-06-15', status: 'partial' },
  { id: 5, receiptNumber: 'RCPT-2026-0069', paymentId: 'PAY-011', consumerName: 'Bikram Gurung', consumerId: 'CNS-005', consumerPhone: '9851098765', address: 'Ward 3, Shanti Nagar', billNumber: 'BILL-2025-00128', billingMonth: 'Baishakh 2082', amount: 500, paymentMethod: 'Bank Transfer', transactionId: 'BTX-9A2D7F', paymentDate: '2026-06-15', receivedBy: 'Meter Reader', verifiedBy: 'Admin', recordedDate: '2026-06-15 11:00 AM', verifiedDate: '2026-06-16 09:30 AM', consumption: '10 KL', dueDate: '2026-06-15', status: 'refunded' },
  { id: 6, receiptNumber: 'RCPT-2026-0070', paymentId: 'PAY-012', consumerName: 'Ram Bahadur Thapa', consumerId: 'CNS-001', consumerPhone: '9841234567', address: 'Ward 3, Main Road', billNumber: 'BILL-2025-00130', billingMonth: 'Chaitra 2081', amount: 1250, paymentMethod: 'eSewa', transactionId: 'ESW-2C4D6E', paymentDate: '2026-06-14', receivedBy: 'Admin', verifiedBy: 'Super Admin', recordedDate: '2026-06-14 08:30 AM', verifiedDate: '2026-06-14 09:00 AM', consumption: '30 KL', dueDate: '2026-05-15', status: 'verified' },
  { id: 7, receiptNumber: 'RCPT-2026-0071', paymentId: 'PAY-013', consumerName: 'Sita Tamang', consumerId: 'CNS-002', consumerPhone: '9812345678', address: 'Ward 2, Lakeside', billNumber: 'BILL-2025-00129', billingMonth: 'Baishakh 2082', amount: 850, paymentMethod: 'Cheque', transactionId: 'CHQ-001235', paymentDate: '2026-06-13', receivedBy: 'Admin', verifiedBy: 'Admin', recordedDate: '2026-06-13 13:45 PM', verifiedDate: '2026-06-14 10:00 AM', consumption: '18 KL', dueDate: '2026-06-15', status: 'verified' },
  { id: 8, receiptNumber: 'RCPT-2026-0072', paymentId: 'PAY-014', consumerName: 'Maya Magar', consumerId: 'CNS-004', consumerPhone: '9800112233', address: 'Ward 1, Hillside', billNumber: 'BILL-2025-00131', billingMonth: 'Chaitra 2081', amount: 1500, paymentMethod: 'Cash', transactionId: '—', paymentDate: '2026-06-12', receivedBy: 'Meter Reader', verifiedBy: '—', recordedDate: '2026-06-12 15:30 PM', verifiedDate: '—', consumption: '30 KL', dueDate: '2026-05-15', status: 'manual_payment' },
]

export function getHistoryRecords(): PaymentHistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PaymentHistoryRecord[]
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {}
  return [...DEFAULT_RECORDS]
}

export function addHistoryRecord(record: PaymentHistoryRecord): void {
  try {
    const records = getHistoryRecords()
    records.unshift(record)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {}
}

const HISTORY_CHANGE_EVENT = 'swms-history-changed'

export function notifyHistoryChanged(): void {
  window.dispatchEvent(new CustomEvent(HISTORY_CHANGE_EVENT))
}

export function onHistoryChanged(callback: () => void): () => void {
  const handler = () => callback()
  window.addEventListener(HISTORY_CHANGE_EVENT, handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener(HISTORY_CHANGE_EVENT, handler)
    window.removeEventListener('storage', handler)
  }
}
