import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarClock, Download, Gauge, Plus, RefreshCw, Repeat2, Upload, Wrench, XCircle, CheckCircle2 } from 'lucide-react'
import {
  FilterSelect,
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  TableFooter,
  Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, StatCard, Copyright } from '@/components/shared'
import { StatusBadge } from '@/components/shared'

const stats = [
  { label: 'Total Meters', value: '13,982', icon: Gauge, variant: 'blue' as const, status: 'Registered' },
  { label: 'Active Meters', value: '12,895', icon: CheckCircle2, variant: 'emerald' as const, status: 'Operating' },
  { label: 'Inactive Meters', value: '1,087', icon: XCircle, variant: 'rose' as const, status: 'Offline' },
  { label: 'Under Maintenance', value: '152', icon: Wrench, variant: 'purple' as const, status: 'Servicing' },
  { label: 'Calibrations Due', value: '236', icon: CalendarClock, variant: 'amber' as const, status: 'Pending' },
  { label: 'Replacements Due', value: '98', icon: Repeat2, variant: 'cyan' as const, status: 'Required' },
]

interface MeterRow {
  id: string
  serial: string
  consumer: string
  type: string
  location: string
  installation_date: string
  installation_year: string
  status: 'active' | 'inactive' | 'under_maintenance'
  last_reading: string
}

const meters: MeterRow[] = [
  { id: 'MTR-2081-00123', serial: 'SN987654321', consumer: 'Ram Kumar Shrestha', type: 'Water Meter 15mm', location: 'Ward No. 7', installation_date: 'Jan 15, 2021', installation_year: '2021', status: 'active', last_reading: '1,250 KL' },
  { id: 'MTR-2081-00124', serial: 'SN987654322', consumer: 'Sita Devi Adhikari', type: 'Water Meter 20mm', location: 'Ward No. 3', installation_date: 'Feb 10, 2021', installation_year: '2021', status: 'active', last_reading: '850 KL' },
  { id: 'MTR-2081-00125', serial: 'SN987654323', consumer: 'Mohan Bahadur Khadka', type: 'Water Meter 15mm', location: 'Ward No. 1', installation_date: 'Mar 05, 2021', installation_year: '2021', status: 'under_maintenance', last_reading: '-' },
  { id: 'MTR-2081-00126', serial: 'SN987654324', consumer: 'Laxmi Kumari Thapa', type: 'Water Meter 25mm', location: 'Ward No. 5', installation_date: 'Apr 12, 2021', installation_year: '2021', status: 'active', last_reading: '2,150 KL' },
  { id: 'MTR-2081-00127', serial: 'SN987654325', consumer: 'Gopal Prasad Paudel', type: 'Water Meter 20mm', location: 'Ward No. 8', installation_date: 'May 20, 2021', installation_year: '2021', status: 'inactive', last_reading: '-' },
  { id: 'MTR-2081-00128', serial: 'SN987654326', consumer: 'Sunita Maharjan', type: 'Water Meter 15mm', location: 'Ward No. 2', installation_date: 'Jun 18, 2021', installation_year: '2021', status: 'active', last_reading: '1,050 KL' },
  { id: 'MTR-2081-00129', serial: 'SN987654327', consumer: 'Bikash Tamang', type: 'Water Meter 25mm', location: 'Ward No. 6', installation_date: 'Jul 22, 2021', installation_year: '2021', status: 'under_maintenance', last_reading: '-' },
  { id: 'MTR-2081-00130', serial: 'SN987654328', consumer: 'Rupa Oli', type: 'Water Meter 15mm', location: 'Ward No. 4', installation_date: 'Aug 30, 2021', installation_year: '2021', status: 'active', last_reading: '980 KL' },
]

export default function MeterReadingPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [type, setType] = useState('All Type')
  const [area, setArea] = useState('All Area / Zone')
  const [year, setYear] = useState('All Installation Year')

  const filtered = meters.filter((meter) => {
    const matchesSearch = [meter.id, meter.serial, meter.consumer, meter.location].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesStatus = status === 'All Status' || meter.status === status.toLowerCase().replace(/\s+/g, '_')
    const matchesType = type === 'All Type' || meter.type === type
    const matchesArea = area === 'All Area / Zone' || meter.location === area
    const matchesYear = year === 'All Installation Year' || meter.installation_year === year

    return matchesSearch && matchesStatus && matchesType && matchesArea && matchesYear
  })

  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setType('All Type')
    setArea('All Area / Zone')
    setYear('All Installation Year')
  }

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Meter Fleet"
        description="Track installed meters, calibration workload, and replacement planning."
        actions={
          <>
            <Button variant="primary" size="sm" onClick={() => navigate('/add-meter')}>
              <Plus className="h-4 w-4" /> Add Meter
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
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
        title="Meter Registry"
        description="Search meters by ID, serial number, consumer, or zone."
        footer={<TableFooter from={filtered.length ? 1 : 0} to={filtered.length} total={13982} pages={1748} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder="Search by meter ID, serial number or consumer..." />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Active', 'Inactive', 'Under Maintenance']} />
          <FilterSelect value={type} onChange={setType} options={['All Type', 'Water Meter 15mm', 'Water Meter 20mm', 'Water Meter 25mm']} />
          <FilterSelect value={area} onChange={setArea} options={['All Area / Zone', 'Ward No. 1', 'Ward No. 2', 'Ward No. 3', 'Ward No. 4', 'Ward No. 5', 'Ward No. 6', 'Ward No. 7', 'Ward No. 8']} />
          <FilterSelect value={year} onChange={setYear} options={['All Installation Year', '2021', '2022', '2023', '2024']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        <DataTable<MeterRow>
          loading={false}
          data={filtered}
          keyField="id"
          columns={[
            { key: 'id', header: 'Meter ID' },
            { key: 'serial', header: 'Serial Number' },
            { key: 'consumer', header: 'Consumer Name' },
            { key: 'type', header: 'Type' },
            { key: 'location', header: 'Location' },
            { key: 'installation_date', header: 'Installation Date' },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            {
              key: 'last_reading',
              header: 'Last Reading',
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900">{row.last_reading}</p>
                  {row.last_reading !== '-' && <p className="text-xs text-slate-500">May 24, 2024</p>}
                </div>
              ),
            },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <RowActions
                  label={`Meter ${row.id}`}
                  onView={() => window.alert(`View meter ${row.id}`)}
                  onEdit={() => window.alert(`Edit meter ${row.id}`)}
                  onDelete={() => window.confirm(`Delete meter ${row.id}?`) && window.alert('Delete action is not implemented.')}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}
