import { useState } from 'react'
import { Banknote, Clock3, CreditCard, Download, Plus, RefreshCw, Wallet, XCircle } from 'lucide-react'
import {
  FilterSelect,
  MetricCard,
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  TableFooter,
  Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import type { Payment } from '@/types'

type PaymentRow = Payment & {
  consumer_name: string
  bill_number: string
  collector_name: string
}

const payments: PaymentRow[] = [
  { id: 1, receipt_number: 'RCPT-2081-2001', bill_id: 1345, consumer_id: 1345, amount: 1250, payment_method: 'eSewa', transaction_id: 'ESEWA-90345', payment_status: 'verified', payment_date: 'May 24, 2024', collector_name: 'Asha Tamang', bill_number: 'BIL-2081-1345', consumer_name: 'Ram Kumar Shrestha', collector: { id: 11, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', is_active: true, created_at: '2026-01-10' } },
  { id: 2, receipt_number: 'RCPT-2081-2002', bill_id: 1344, consumer_id: 1344, amount: 950, payment_method: 'Cash', transaction_id: null, payment_status: 'verified', payment_date: 'May 24, 2024', collector_name: 'Nabin Bhandari', bill_number: 'BIL-2081-1344', consumer_name: 'Sita Devi Adhikari', collector: { id: 12, name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', is_active: true, created_at: '2026-01-11' } },
  { id: 3, receipt_number: 'RCPT-2081-2003', bill_id: 1343, consumer_id: 1343, amount: 680, payment_method: 'Khalti', transaction_id: 'KHALTI-77842', payment_status: 'verified', payment_date: 'May 23, 2024', collector_name: 'Asha Tamang', bill_number: 'BIL-2081-1343', consumer_name: 'Mohan Bahadur Khadka', collector: { id: 11, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', is_active: true, created_at: '2026-01-10' } },
  { id: 4, receipt_number: 'RCPT-2081-2004', bill_id: 1342, consumer_id: 1342, amount: 700, payment_method: 'Cash', transaction_id: null, payment_status: 'pending', payment_date: 'May 23, 2024', collector_name: 'Mina Lama', bill_number: 'BIL-2081-1342', consumer_name: 'Laxmi Kumari Thapa', collector: { id: 13, name: 'Mina Lama', email: 'mina@example.com', phone: '9800003003', role: 'billing_staff', is_active: true, created_at: '2026-01-12' } },
  { id: 5, receipt_number: 'RCPT-2081-2005', bill_id: 1339, consumer_id: 1339, amount: 850, payment_method: 'Bank Transfer', transaction_id: 'NIBL-45612', payment_status: 'verified', payment_date: 'May 22, 2024', collector_name: 'Nabin Bhandari', bill_number: 'BIL-2081-1339', consumer_name: 'Bikash Tamang', collector: { id: 12, name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', is_active: true, created_at: '2026-01-11' } },
  { id: 6, receipt_number: 'RCPT-2081-2006', bill_id: 1338, consumer_id: 1338, amount: 560, payment_method: 'eSewa', transaction_id: 'ESEWA-88013', payment_status: 'pending', payment_date: 'May 21, 2024', collector_name: 'Asha Tamang', bill_number: 'BIL-2081-1338', consumer_name: 'Rupa Oli', collector: { id: 11, name: 'Asha Tamang', email: 'asha@example.com', phone: '9800003001', role: 'billing_staff', is_active: true, created_at: '2026-01-10' } },
  { id: 7, receipt_number: 'RCPT-2081-2007', bill_id: 1329, consumer_id: 1329, amount: 1100, payment_method: 'Khalti', transaction_id: 'KHALTI-22810', payment_status: 'rejected', payment_date: 'May 20, 2024', collector_name: 'Mina Lama', bill_number: 'BIL-2081-1329', consumer_name: 'Prabin Karki', collector: { id: 13, name: 'Mina Lama', email: 'mina@example.com', phone: '9800003003', role: 'billing_staff', is_active: true, created_at: '2026-01-12' } },
  { id: 8, receipt_number: 'RCPT-2081-2008', bill_id: 1328, consumer_id: 1328, amount: 1450, payment_method: 'Cash', transaction_id: null, payment_status: 'verified', payment_date: 'May 20, 2024', collector_name: 'Nabin Bhandari', bill_number: 'BIL-2081-1328', consumer_name: 'Sarita Basnet', collector: { id: 12, name: 'Nabin Bhandari', email: 'nabin@example.com', phone: '9800003002', role: 'accountant', is_active: true, created_at: '2026-01-11' } },
]

export default function PaymentsPage() {
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState('All Method')
  const [status, setStatus] = useState('All Status')
  const [collector, setCollector] = useState('All Collector')

  const filtered = payments.filter((payment) => {
    const matchesSearch = [payment.receipt_number, payment.bill_number, payment.consumer_name, payment.transaction_id].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesMethod = method === 'All Method' || payment.payment_method === method
    const matchesStatus = status === 'All Status' || payment.payment_status === status.toLowerCase()
    const matchesCollector = collector === 'All Collector' || payment.collector_name === collector

    return matchesSearch && matchesMethod && matchesStatus && matchesCollector
  })

  const resetFilters = () => {
    setSearch('')
    setMethod('All Method')
    setStatus('All Status')
    setCollector('All Collector')
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Payment Collections"
        description="Track daily collection channels, verification workload, and receipts."
        actions={
          <>
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Record Payment
            </Button>
            <Button variant="secondary" size="sm">
              <Download className="h-4 w-4" /> Export
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total Collection" value="Rs. 24,18,760" icon={Wallet} tone="emerald" />
        <MetricCard label="Online Payments" value="1,284" icon={CreditCard} tone="blue" />
        <MetricCard label="Cash Collection" value="Rs. 5,42,600" icon={Banknote} tone="violet" />
        <MetricCard label="Pending Verification" value="37" icon={Clock3} tone="amber" />
        <MetricCard label="Rejected Payments" value="8" icon={XCircle} tone="rose" />
      </div>

      <Panel
        title="Payment Register"
        description="Search receipts and audit transaction status by channel or collector."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={1864} pages={233} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by receipt, bill, consumer or transaction..." />
          <FilterSelect value={method} onChange={setMethod} options={['All Method', 'Cash', 'eSewa', 'Khalti', 'Bank Transfer']} />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Verified', 'Pending', 'Rejected']} />
          <FilterSelect value={collector} onChange={setCollector} options={['All Collector', 'Asha Tamang', 'Nabin Bhandari', 'Mina Lama']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<PaymentRow>
          loading={false}
          data={filtered}
          keyField="id"
          columns={[
            { key: 'receipt_number', header: 'Receipt No.' },
            { key: 'consumer_name', header: 'Consumer Name' },
            { key: 'bill_number', header: 'Bill No.' },
            { key: 'amount', header: 'Amount', render: (row) => `Rs. ${Number(row.amount).toLocaleString()}` },
            { key: 'payment_method', header: 'Method' },
            { key: 'collector_name', header: 'Collector' },
            { key: 'payment_date', header: 'Payment Date' },
            { key: 'payment_status', header: 'Status', render: (row) => <StatusBadge status={row.payment_status} /> },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.receipt_number}
                  onView={() => window.alert(`View payment ${row.receipt_number}`)}
                  onEdit={() => window.alert(`Edit payment ${row.receipt_number}`)}
                  onDelete={() => window.confirm(`Delete payment ${row.receipt_number}?`) && window.alert('Delete action is not implemented.')}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
