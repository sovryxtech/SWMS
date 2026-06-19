import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle, CheckCircle2, Clock3, FileText, FilePlus,
} from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, LocationFilter, StatCard, StatusBadge } from '@/components/shared'
import { usePageData } from '@/hooks/usePageData'
import { fetchBills } from '../services/billingService'
import type { Bill } from '@/types'
import type { BillListParams } from '../services/billingService'

type BillRow = Bill & {
  billing_cycle: string
  bill_date: string
  area: string
  payment_status: 'paid' | 'partial' | 'pending' | 'overdue'
}

interface BillingPageData {
  bills: BillRow[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

const PER_PAGE = 10

const stats = [
  {
    label: 'Total Billed',
    value: 'Rs. 28,45,380',
    icon: FileText,
    variant: 'blue' as const,
    status: 'This Month',
  },
  {
    label: 'Total Paid',
    value: 'Rs. 24,18,760',
    icon: CheckCircle2,
    variant: 'emerald' as const,
    status: 'Collected',
  },
  {
    label: 'Pending Amount',
    value: 'Rs. 4,26,620',
    icon: Clock3,
    variant: 'amber' as const,
    status: 'Awaiting',
  },
  {
    label: 'Overdue Amount',
    value: 'Rs. 1,25,860',
    icon: AlertCircle,
    variant: 'rose' as const,
    status: 'Critical',
  },
  {
    label: 'Bills Generated',
    value: '2,156',
    icon: FilePlus,
    variant: 'purple' as const,
    status: 'Active',
  },
]

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function billToRow(bill: Bill): BillRow {
  const start = new Date(bill.billing_period_start)
  const billing_cycle = `${MONTHS[start.getMonth()]} ${start.getFullYear()}`

  const created = new Date(bill.created_at)
  const bill_date = created.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

  const ward = bill.consumer?.ward_number
  const area = bill.consumer?.address || (ward ? `Ward No. ${ward}` : '')

  let payment_status: BillRow['payment_status'] = 'pending'
  if (bill.paid_amount >= bill.total_amount && bill.total_amount > 0) payment_status = 'paid'
  else if (bill.paid_amount > 0) payment_status = 'partial'
  else if (bill.due_amount > 0 && new Date(bill.due_date) < new Date()) payment_status = 'overdue'

  return { ...bill, billing_cycle, bill_date, area, payment_status }
}

export default function BillingPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [cycle, setCycle] = useState('All Cycles')
  const [status, setStatus] = useState('All Status')
  const [payment, setPayment] = useState('All')
  const [location, setLocation] = useState<{ province_id: number|null; district_id: number|null; palika_id: number|null; ward_id: number|null }>({
    province_id: null,
    district_id: null,
    palika_id: null,
    ward_id: null,
  })
  const [page, setPage] = useState(1)

  const cacheKey = `bills:${search}:${cycle}:${status}:${payment}:${JSON.stringify(location)}:${page}`

  const { data, loading, refresh } = usePageData<BillingPageData>(cacheKey, async () => {
    const params: Record<string, unknown> = { page, per_page: PER_PAGE }
    if (search) params.search = search
    if (status !== 'All Status') params.status = status.toLowerCase()
    if (payment !== 'All') params.payment_status = payment.toLowerCase()
    if (location.province_id) params.province_id = location.province_id
    if (location.district_id) params.district_id = location.district_id
    if (location.palika_id) params.palika_id = location.palika_id
    if (location.ward_id) params.ward_id = location.ward_id
    if (cycle !== 'All Cycles') params.billing_cycle = cycle

    const res = await fetchBills(params as BillListParams)
    return {
      bills: res.data.map(billToRow),
      current_page: res.current_page,
      last_page: res.last_page,
      per_page: res.per_page,
      total: res.total,
      from: res.from,
      to: res.to,
    }
  })

  const setSearchAndReset = (val: string) => { setSearch(val); setPage(1) }
  const setCycleAndReset = (val: string) => { setCycle(val); setPage(1) }
  const setStatusAndReset = (val: string) => { setStatus(val); setPage(1) }
  const setPaymentAndReset = (val: string) => { setPayment(val); setPage(1) }
  const setLocationAndReset = (val: typeof location) => { setLocation(val); setPage(1) }

  const resetFilters = () => {
    setSearch('')
    setCycle('All Cycles')
    setStatus('All Status')
    setPayment('All')
    setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null })
    setPage(1)
  }

  const bills = data?.bills ?? []
  const totalPages = data?.last_page ?? 0

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Billing Operations"
        description="Generate bills, track payment status, and monitor overdue balances."
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            variant={stat.variant}
            status={stat.status}
          />
        ))}
      </div>

      <FilterPanel
        title="Search Bills"
        searchValue={search}
        onSearchChange={setSearchAndReset}
        searchPlaceholder="Search by bill no., consumer name or ID..."
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect label="Billing Cycle"  value={cycle}   onChange={setCycleAndReset}   options={['All Cycles', 'May 2024', 'Apr 2024', 'Mar 2024']} />
            <FilterPanelSelect label="Bill Status"    value={status}  onChange={setStatusAndReset}  options={['All Status', 'Generated', 'Pending']} />
            <FilterPanelSelect label="Payment Status" value={payment} onChange={setPaymentAndReset} options={['All', 'Paid', 'Partial', 'Pending', 'Overdue']} />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Location</span>
              <LocationFilter value={location} onChange={setLocationAndReset} />
            </div>
          </>
        }
      />

      <Panel
        title="Bill Register"
        description="Review generated bills by cycle, status, payment state, and service area."
        footer={
          data && data.total > 0 && (
            <TableFooter
              from={data.from}
              to={data.to}
              total={data.total}
              page={page}
              pages={totalPages}
              onPageChange={setPage}
            />
          )
        }
      >

        <DataTable<BillRow>
          loading={loading && !data}
          data={bills}
          keyField="id"
          columns={[
            { key: 'bill_number',    header: 'Bill No.' },
            { key: 'consumer',       header: 'Consumer Name',  render: (row) => row.consumer?.name ?? `ID ${row.consumer_id}` },
            { key: 'consumer_id',    header: 'Consumer ID',    render: (row) => row.consumer?.consumer_code ?? `CON-${row.consumer_id}` },
            { key: 'billing_cycle',  header: 'Billing Cycle' },
            { key: 'bill_date',      header: 'Bill Date' },
            { key: 'due_date',       header: 'Due Date' },
            { key: 'total_amount',   header: 'Amount (Rs.)',   render: (row) => Number(row.total_amount).toLocaleString() },
            { key: 'status',         header: 'Status',         render: (row) => <StatusBadge status={row.status} /> },
            { key: 'payment_status', header: 'Payment Status', render: (row) => <StatusBadge status={row.payment_status} /> },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.bill_number}
                  onView={() => navigate(`/billing/${row.id}`)}
                  onDelete={() => window.confirm(`Delete bill ${row.bill_number}?`) && window.alert('Delete not implemented.')}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
