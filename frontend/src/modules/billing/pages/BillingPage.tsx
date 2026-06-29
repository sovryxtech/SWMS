import { useState, useEffect, useRef, useCallback } from 'react'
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
import { useT } from '@/i18n'
import { usePageData } from '@/hooks/usePageData'
import { fetchBills, fetchBillStats, type BillStats } from '../services/billingService'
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
  const t = useT() as any
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(t('allStatus'))
  const [payment, setPayment] = useState(t('all'))
  const [location, setLocation] = useState<{ province_id: number|null; district_id: number|null; palika_id: number|null; ward_id: number|null }>({
    province_id: null,
    district_id: null,
    palika_id: null,
    ward_id: null,
  })
  const [page, setPage] = useState(1)
  const [stats, setStats] = useState<BillStats | null>(null)
  const statsLoaded = useRef(false)

  const cacheKey = `bills:${search}:${status}:${payment}:${JSON.stringify(location)}:${page}`

  const { data, loading, refresh } = usePageData<BillingPageData>(cacheKey, async () => {
    const params: Record<string, unknown> = { page, per_page: PER_PAGE, has_meter_reading: true }
    if (search) params.search = search
    if (status !== t('allStatus')) params.status = status.toLowerCase()
    if (payment !== t('all')) params.payment_status = payment.toLowerCase()
    if (location.province_id) params.province_id = location.province_id
    if (location.district_id) params.district_id = location.district_id
    if (location.palika_id) params.palika_id = location.palika_id
    if (location.ward_id) params.ward_id = location.ward_id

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

  const loadStats = useCallback(async () => {
    try {
      const s = await fetchBillStats({ has_meter_reading: true })
      setStats(s)
      statsLoaded.current = true
    } catch {}
  }, [])

  useEffect(() => {
    if (!statsLoaded.current) loadStats()
  }, [loadStats])

  const setSearchAndReset = (val: string) => { setSearch(val); setPage(1) }
  const setStatusAndReset = (val: string) => { setStatus(val); setPage(1) }
  const setPaymentAndReset = (val: string) => { setPayment(val); setPage(1) }
  const setLocationAndReset = (val: typeof location) => { setLocation(val); setPage(1) }

  const resetFilters = () => {
    setSearch('')
    setStatus(t('allStatus'))
    setPayment(t('all'))
    setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null })
    setPage(1)
  }

  const bills = data?.bills ?? []
  const totalPages = data?.last_page ?? 0
  const totalAmount = stats?.total_amount ?? 0
  const totalCollected = stats?.total_collected ?? 0
  const totalOutstanding = stats?.total_outstanding ?? 0
  const overdueAmount = stats?.overdue_amount ?? 0
  const totalBills = stats?.total_bills ?? 0

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t('billingOperations')}
        description={t('billingOperationsDescription')}
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label={t('totalBilled')} value={`Rs. ${totalAmount.toLocaleString()}`} icon={FileText} variant="blue" status={t('thisMonth')} />
        <StatCard label={t('totalPaid')} value={`Rs. ${totalCollected.toLocaleString()}`} icon={CheckCircle2} variant="emerald" status={t('collected')} />
        <StatCard label={t('pendingAmount')} value={`Rs. ${totalOutstanding.toLocaleString()}`} icon={Clock3} variant="amber" status={t('awaiting')} />
        <StatCard label={t('overdueAmount')} value={`Rs. ${overdueAmount.toLocaleString()}`} icon={AlertCircle} variant="rose" status={t('critical')} />
        <StatCard label={t('billsGenerated')} value={totalBills.toLocaleString()} icon={FilePlus} variant="purple" status={t('active')} />
      </div>

      <FilterPanel
        title={t('searchBills')}
        searchValue={search}
        onSearchChange={setSearchAndReset}
        searchPlaceholder={t('searchByBillNoConsumer')}
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect label={t('billStatus')}    value={status}  onChange={setStatusAndReset}  options={[t('allStatus'), t('generated'), t('pending')]} />
            <FilterPanelSelect label={t('paymentStatus')} value={payment} onChange={setPaymentAndReset} options={[t('all'), t('paid'), t('billStatusPartial'), t('pending'), t('overdue')]} />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('location')}</span>
              <LocationFilter value={location} onChange={setLocationAndReset} />
            </div>
          </>
        }
      />

      <Panel
        title={t('meterReaderBill')}
        description={t('meterReaderBillDescription')}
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
            { key: 'bill_number',    header: t('billNo') },
            { key: 'consumer',       header: t('consumerName'),  render: (row) => row.consumer?.name ?? `ID ${row.consumer_id}` },
            { key: 'consumer_id',    header: t('consumerId'),    render: (row) => row.consumer?.consumer_code ?? `CON-${row.consumer_id}` },
            { key: 'billing_cycle',  header: t('billingCycle') },
            { key: 'bill_date',      header: t('billDate') },
            { key: 'due_date',       header: t('dueDate') },
            { key: 'total_amount',   header: t('amountRs'),   render: (row) => Number(row.total_amount).toLocaleString() },
            { key: 'status',         header: t('status'),         render: (row) => <StatusBadge status={row.status} /> },
            { key: 'payment_status', header: t('paymentStatus'), render: (row) => <StatusBadge status={row.payment_status} /> },
            {
              key: 'action',
              header: t('actions'),
              render: (row) => (
                <RowActions
                  label={row.bill_number}
                  onView={() => navigate(`/billing/${row.id}`)}
                  onDelete={() => window.confirm(`Delete bill ${row.bill_number}?`) && window.alert(t('deleteNotImplemented'))}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
