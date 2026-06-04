import { FileText } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { Bill } from '@/types'

const dummyBills: Bill[] = [
  { id: 1, bill_number: 'BILL-1024', consumer_id: 101, consumer: { id: 101, name: 'Sita Rai', consumer_code: 'C-1001', citizenship_number: null, phone: '9800001001', email: null, address: null, ward_number: '3', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'active', connection_date: null, latitude: null, longitude: null, created_at: '' }, billing_period_start: '2026-05-01', billing_period_end: '2026-05-31', due_date: '2026-06-12', previous_reading: 120, current_reading: 145, consumption: 25, usage_charge: 1800, service_charge: 250, penalty: 0, total_amount: 2050, paid_amount: 2050, due_amount: 0, status: 'paid', payment_method: 'eSewa', paid_at: '2026-06-03', created_at: '2026-05-31' },
  { id: 2, bill_number: 'BILL-1025', consumer_id: 102, consumer: { id: 102, name: 'Ramesh Gurung', consumer_code: 'C-1002', citizenship_number: null, phone: '9800001002', email: null, address: null, ward_number: '4', municipality: null, district: null, province: null, connection_type: 'Commercial', connection_status: 'pending', connection_date: null, latitude: null, longitude: null, created_at: '' }, billing_period_start: '2026-05-01', billing_period_end: '2026-05-31', due_date: '2026-06-14', previous_reading: 300, current_reading: 338, consumption: 38, usage_charge: 2850, service_charge: 450, penalty: 120, total_amount: 3420, paid_amount: 0, due_amount: 3420, status: 'pending', payment_method: null, paid_at: null, created_at: '2026-05-31' },
  { id: 3, bill_number: 'BILL-1026', consumer_id: 103, consumer: { id: 103, name: 'Anita Shrestha', consumer_code: 'C-1003', citizenship_number: null, phone: '9800001003', email: null, address: null, ward_number: '7', municipality: null, district: null, province: null, connection_type: 'Domestic', connection_status: 'overdue', connection_date: null, latitude: null, longitude: null, created_at: '' }, billing_period_start: '2026-05-01', billing_period_end: '2026-05-31', due_date: '2026-06-10', previous_reading: 90, current_reading: 118, consumption: 28, usage_charge: 2100, service_charge: 250, penalty: 180, total_amount: 2530, paid_amount: 700, due_amount: 1830, status: 'overdue', payment_method: 'Cash', paid_at: null, created_at: '2026-05-31' },
]

export default function BillingPage() {
  const data = dummyBills
  const initialLoading = false

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        subtitle="Bill generation, listing, and overdue tracking"
        action={
          <Button variant="primary" size="sm">
            <FileText className="h-4 w-4" /> Generate Bills
          </Button>
        }
      />

      <div className="card overflow-hidden">
        <DataTable<Bill>
          loading={initialLoading}
          data={data ?? []}
          keyField="id"
          columns={[
            { key: 'bill_number', header: 'Bill #' },
            {
              key: 'consumer',
              header: 'Consumer',
              render: (row) => row.consumer?.name ?? `ID ${row.consumer_id}`,
            },
            { key: 'billing_period_end', header: 'Period' },
            {
              key: 'total_amount',
              header: 'Total',
              render: (row) => `Rs. ${Number(row.total_amount).toLocaleString()}`,
            },
            {
              key: 'due_amount',
              header: 'Due',
              render: (row) => `Rs. ${Number(row.due_amount).toLocaleString()}`,
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.status} />,
            },
          ]}
        />
      </div>
    </div>
  )
}
