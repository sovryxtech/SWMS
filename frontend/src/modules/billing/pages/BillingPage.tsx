import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle, CheckCircle2, Clock3, FileText, FilePlus,
  RefreshCw,
} from 'lucide-react'
import {
  FilterSelect, Panel, RowActions,
  SearchBox, SectionHeader, TableFooter, Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, StatCard, Copyright } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import type { Bill } from '@/types'

type BillRow = Bill & {
  billing_cycle: string
  bill_date: string
  area: string
  payment_status: 'paid' | 'partial' | 'pending' | 'overdue'
}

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

const BILLS: BillRow[] = [
  { id: 1,  bill_number: 'BIL-2081-1345', consumer_id: 1345, consumer: { id: 1345, name: 'Ram Kumar Shrestha',   consumer_code: 'CON-2081-1345', citizenship_number: null, phone: '9841234567', email: null, address: 'Ward No. 7, Tole 3',      ward_number: '7', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'active',   connection_date: '2023-01-10', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 1180, current_reading: 1250, consumption: 70,  usage_charge: 1000, service_charge: 250, penalty: 0,  total_amount: 1250, paid_amount: 1250, due_amount: 0,    status: 'generated', payment_method: 'eSewa',        paid_at: '2024-05-20', created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 7', payment_status: 'paid' },
  { id: 2,  bill_number: 'BIL-2081-1344', consumer_id: 1344, consumer: { id: 1344, name: 'Sita Devi Adhikari',    consumer_code: 'CON-2081-1344', citizenship_number: null, phone: '9852345678', email: null, address: 'Ward No. 3, Main Road',   ward_number: '3', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'active',   connection_date: '2022-06-15', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 780,  current_reading: 850,  consumption: 70,  usage_charge: 700,  service_charge: 250, penalty: 0,  total_amount: 950,  paid_amount: 950,  due_amount: 0,    status: 'generated', payment_method: 'Cash',         paid_at: '2024-05-18', created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 3', payment_status: 'paid' },
  { id: 3,  bill_number: 'BIL-2081-1343', consumer_id: 1343, consumer: { id: 1343, name: 'Mohan Bahadur Khadka',  consumer_code: 'CON-2081-1343', citizenship_number: null, phone: '9801234567', email: null, address: 'Ward No. 1, Hillside',    ward_number: '1', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'active',   connection_date: '2021-03-20', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 610,  current_reading: 666,  consumption: 56,  usage_charge: 430,  service_charge: 250, penalty: 0,  total_amount: 680,  paid_amount: 680,  due_amount: 0,    status: 'generated', payment_method: 'Khalti',       paid_at: '2024-05-21', created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 1', payment_status: 'paid' },
  { id: 4,  bill_number: 'BIL-2081-1342', consumer_id: 1342, consumer: { id: 1342, name: 'Laxmi Kumari Thapa',   consumer_code: 'CON-2081-1342', citizenship_number: null, phone: '9823456789', email: null, address: 'Ward No. 5, New Colony',  ward_number: '5', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'pending',  connection_date: '2023-09-01', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 2010, current_reading: 2150, consumption: 140, usage_charge: 850,  service_charge: 250, penalty: 0,  total_amount: 1100, paid_amount: 700,  due_amount: 400,  status: 'generated', payment_method: 'Cash',         paid_at: null,         created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 5', payment_status: 'partial' },
  { id: 5,  bill_number: 'BIL-2081-1341', consumer_id: 1341, consumer: { id: 1341, name: 'Gopal Prasad Paudel',  consumer_code: 'CON-2081-1341', citizenship_number: null, phone: '9845678901', email: null, address: 'Ward No. 8, East Tole',   ward_number: '8', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Commercial', connection_status: 'active',   connection_date: '2020-11-05', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 1620, current_reading: 1785, consumption: 165, usage_charge: 1550, service_charge: 250, penalty: 0,  total_amount: 1800, paid_amount: 0,    due_amount: 1800, status: 'generated', payment_method: null,           paid_at: null,         created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 8', payment_status: 'pending' },
  { id: 6,  bill_number: 'BIL-2081-1340', consumer_id: 1340, consumer: { id: 1340, name: 'Sunita Maharjan',      consumer_code: 'CON-2081-1340', citizenship_number: null, phone: '9867890123', email: null, address: 'Ward No. 2, River Side',  ward_number: '2', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'inactive', connection_date: '2019-07-22', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 960,  current_reading: 1050, consumption: 90,  usage_charge: 900,  service_charge: 250, penalty: 0,  total_amount: 1150, paid_amount: 0,    due_amount: 1150, status: 'generated', payment_method: null,           paid_at: null,         created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 2', payment_status: 'overdue' },
  { id: 7,  bill_number: 'BIL-2081-1339', consumer_id: 1339, consumer: { id: 1339, name: 'Bikash Tamang',        consumer_code: 'CON-2081-1339', citizenship_number: null, phone: '9812345678', email: null, address: 'Ward No. 6, Market Area', ward_number: '6', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Commercial', connection_status: 'active',   connection_date: '2022-04-18', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 760,  current_reading: 830,  consumption: 70,  usage_charge: 600,  service_charge: 250, penalty: 0,  total_amount: 850,  paid_amount: 850,  due_amount: 0,    status: 'generated', payment_method: 'Cash',         paid_at: '2024-05-19', created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 6', payment_status: 'paid' },
  { id: 8,  bill_number: 'BIL-2081-1338', consumer_id: 1338, consumer: { id: 1338, name: 'Rupa Oli',             consumer_code: 'CON-2081-1338', citizenship_number: null, phone: '9843456789', email: null, address: 'Ward No. 4, Old Bazaar',  ward_number: '4', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'pending',  connection_date: '2024-01-08', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-05-01', billing_period_end: '2024-05-31', due_date: 'May 20, 2024', previous_reading: 920,  current_reading: 980,  consumption: 60,  usage_charge: 310,  service_charge: 250, penalty: 0,  total_amount: 560,  paid_amount: 0,    due_amount: 560,  status: 'generated', payment_method: null,           paid_at: null,         created_at: '2024-05-01', billing_cycle: 'May 2024', bill_date: 'May 01, 2024', area: 'Ward No. 4', payment_status: 'pending' },
  { id: 9,  bill_number: 'BIL-2081-1337', consumer_id: 1337, consumer: { id: 1337, name: 'Prakash Gurung',       consumer_code: 'CON-2081-1337', citizenship_number: null, phone: '9856781234', email: null, address: 'Ward No. 9, Upper Tole',  ward_number: '9', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'active',   connection_date: '2023-05-30', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-04-01', billing_period_end: '2024-04-30', due_date: 'Apr 20, 2024', previous_reading: 430,  current_reading: 495,  consumption: 65,  usage_charge: 520,  service_charge: 250, penalty: 80, total_amount: 850,  paid_amount: 0,    due_amount: 850,  status: 'generated', payment_method: null,           paid_at: null,         created_at: '2024-04-01', billing_cycle: 'Apr 2024', bill_date: 'Apr 01, 2024', area: 'Ward No. 9', payment_status: 'overdue' },
  { id: 10, bill_number: 'BIL-2081-1336', consumer_id: 1336, consumer: { id: 1336, name: 'Kamala Shrestha',      consumer_code: 'CON-2081-1336', citizenship_number: null, phone: '9870012345', email: null, address: 'Ward No. 3, South Block', ward_number: '3', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic',   connection_status: 'active',   connection_date: '2021-08-14', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-04-01', billing_period_end: '2024-04-30', due_date: 'Apr 20, 2024', previous_reading: 670,  current_reading: 738,  consumption: 68,  usage_charge: 544,  service_charge: 250, penalty: 0,  total_amount: 794,  paid_amount: 794,  due_amount: 0,    status: 'generated', payment_method: 'eSewa',        paid_at: '2024-04-18', created_at: '2024-04-01', billing_cycle: 'Apr 2024', bill_date: 'Apr 01, 2024', area: 'Ward No. 3', payment_status: 'paid' },
  { id: 11, bill_number: 'BIL-2081-1335', consumer_id: 1335, consumer: { id: 1335, name: 'Deepak Rai',           consumer_code: 'CON-2081-1335', citizenship_number: null, phone: '9834560987', email: null, address: 'Ward No. 6, Lakeside',    ward_number: '6', municipality: 'Sample Municipality', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Commercial', connection_status: 'active',   connection_date: '2020-02-10', latitude: null, longitude: null, created_at: '' }, billing_period_start: '2024-03-01', billing_period_end: '2024-03-31', due_date: 'Mar 20, 2024', previous_reading: 2250, current_reading: 2390, consumption: 140, usage_charge: 1120, service_charge: 300, penalty: 0,  total_amount: 1420, paid_amount: 1420, due_amount: 0,    status: 'generated', payment_method: 'Bank Transfer', paid_at: '2024-03-17', created_at: '2024-03-01', billing_cycle: 'Mar 2024', bill_date: 'Mar 01, 2024', area: 'Ward No. 6', payment_status: 'paid' },
]

export default function BillingPage() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [cycle, setCycle]     = useState('All Cycles')
  const [status, setStatus]   = useState('All Status')
  const [payment, setPayment] = useState('All')
  const [area, setArea]       = useState('All Area')

  const filtered = BILLS.filter((bill) => {
    const matchesSearch  = [bill.bill_number, bill.consumer?.name, bill.consumer?.consumer_code].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesCycle   = cycle   === 'All Cycles' || bill.billing_cycle === cycle
    const matchesStatus  = status  === 'All Status' || bill.status.toLowerCase() === status.toLowerCase()
    const matchesPayment = payment === 'All'        || bill.payment_status === payment.toLowerCase()
    const matchesArea    = area    === 'All Area'   || bill.area === area
    return matchesSearch && matchesCycle && matchesStatus && matchesPayment && matchesArea
  })

  const resetFilters = () => {
    setSearch('')
    setCycle('All Cycles')
    setStatus('All Status')
    setPayment('All')
    setArea('All Area')
  }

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

      <Panel
        title="Bill Register"
        description="Review generated bills by cycle, status, payment state, and service area."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={2156} pages={270} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by bill no., consumer name or ID..." />
          <FilterSelect label="Billing Cycle"  value={cycle}   onChange={setCycle}   options={['All Cycles', 'May 2024', 'Apr 2024', 'Mar 2024']} />
          <FilterSelect label="Bill Status"    value={status}  onChange={setStatus}  options={['All Status', 'Generated', 'Pending']} />
          <FilterSelect label="Payment Status" value={payment} onChange={setPayment} options={['All', 'Paid', 'Partial', 'Pending', 'Overdue']} />
          <FilterSelect label="Area / Zone"    value={area}    onChange={setArea}    options={['All Area', 'Ward No. 1', 'Ward No. 2', 'Ward No. 3', 'Ward No. 4', 'Ward No. 5', 'Ward No. 6', 'Ward No. 7', 'Ward No. 8', 'Ward No. 9']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<BillRow>
          loading={false}
          data={filtered}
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
