import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { Payment } from '@/types'

const dummyPayments: Payment[] = [
  { id: 1, receipt_number: 'RCPT-2001', bill_id: 1, consumer_id: 101, amount: 2050, payment_method: 'eSewa', transaction_id: 'TXN-001', payment_status: 'verified', payment_date: '2026-06-03', collector: { id: 11, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', is_active: true, created_at: '2026-01-10' } },
  { id: 2, receipt_number: 'RCPT-2002', bill_id: 2, consumer_id: 102, amount: 1200, payment_method: 'Khalti', transaction_id: 'TXN-002', payment_status: 'pending', payment_date: '2026-06-04', collector: { id: 12, name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', is_active: true, created_at: '2026-01-11' } },
  { id: 3, receipt_number: 'RCPT-2003', bill_id: 3, consumer_id: 103, amount: 700, payment_method: 'Cash', transaction_id: null, payment_status: 'rejected', payment_date: '2026-06-05', collector: { id: 13, name: 'Mina Lama', email: 'mina@example.com', phone: '9800003003', role: 'billing_staff', is_active: true, created_at: '2026-01-12' } },
]

export default function PaymentsPage() {
  const data = dummyPayments
  const initialLoading = false

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" subtitle="Payment records and collection history" />

      <div className="card overflow-hidden">
        <DataTable<Payment>
          loading={initialLoading}
          data={data ?? []}
          keyField="id"
          columns={[
            { key: 'receipt_number', header: 'Receipt' },
            { key: 'bill_id', header: 'Bill ID' },
            {
              key: 'amount',
              header: 'Amount',
              render: (row) => `Rs. ${Number(row.amount).toLocaleString()}`,
            },
            { key: 'payment_method', header: 'Method' },
            { key: 'payment_date', header: 'Date' },
            {
              key: 'payment_status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.payment_status} />,
            },
          ]}
        />
      </div>
    </div>
  )
}
