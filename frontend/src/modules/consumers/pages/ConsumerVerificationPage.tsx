import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ClipboardCheck, UserCheck, UserX, Users, FileWarning, FileText, Plus, Eye, X, Loader2, CheckCircle2, Ban,
} from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  SectionHeader,
  TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { Avatar, DataTable, StatCard, StatusBadge } from '@/components/shared'

interface VerificationRecord {
  id: number
  registrationId: string
  name: string
  fatherName: string
  mobile: string
  email: string
  identificationNumber: string
  address: string
  province: string
  district: string
  palika: string
  ward: string
  area: string
  connectionType: string
  purpose: string
  requestedDate: string
  status: 'pending' | 'approved' | 'rejected'
  documents: { type: string; name: string; url: string }[]
}

const mockRecords: VerificationRecord[] = [
  {
    id: 1, registrationId: 'REQ-001', name: 'Sita Sharma', fatherName: 'Hari Sharma',
    mobile: '9841234567', email: 'sita@example.com', identificationNumber: '12345-678-9012',
    address: 'Baneshwor-10', province: 'Bagmati', district: 'Kathmandu', palika: 'Kathmandu MC',
    ward: 'Ward 5', area: 'Baneshwor', connectionType: 'domestic', purpose: 'New household connection',
    requestedDate: '2026-06-18', status: 'pending',
    documents: [
      { type: 'Citizenship', name: 'citizenship_sita.pdf', url: '#' },
      { type: 'Address Proof', name: 'address_proof.pdf', url: '#' },
      { type: 'Application', name: 'application_form.pdf', url: '#' },
    ],
  },
  {
    id: 2, registrationId: 'REQ-002', name: 'Ram Pandey', fatherName: 'Shyam Pandey',
    mobile: '9847654321', email: 'ram@example.com', identificationNumber: '98765-432-1098',
    address: 'New Road', province: 'Bagmati', district: 'Kathmandu', palika: 'Kathmandu MC',
    ward: 'Ward 3', area: 'New Road', connectionType: 'commercial', purpose: 'Restaurant water line',
    requestedDate: '2026-06-19', status: 'pending',
    documents: [
      { type: 'Citizenship', name: 'citizenship_ram.pdf', url: '#' },
      { type: 'Address Proof', name: 'rent_agreement.pdf', url: '#' },
    ],
  },
  {
    id: 3, registrationId: 'REQ-003', name: 'Gita Adhikari', fatherName: 'Krishna Adhikari',
    mobile: '9812345678', email: 'gita@example.com', identificationNumber: '11111-222-3333',
    address: 'Lagankhel', province: 'Bagmati', district: 'Lalitpur', palika: 'Lalitpur MC',
    ward: 'Ward 7', area: 'Lagankhel', connectionType: 'domestic', purpose: 'New connection',
    requestedDate: '2026-06-17', status: 'approved',
    documents: [
      { type: 'Citizenship', name: 'citizenship_gita.pdf', url: '#' },
      { type: 'Address Proof', name: 'utility_bill.pdf', url: '#' },
      { type: 'Application', name: 'app_gita.pdf', url: '#' },
    ],
  },
  {
    id: 4, registrationId: 'REQ-004', name: 'Bishal Thapa', fatherName: 'Mohan Thapa',
    mobile: '9865432109', email: 'bishal@example.com', identificationNumber: '22222-333-4444',
    address: 'Suryabinayak', province: 'Bagmati', district: 'Bhaktapur', palika: 'Bhaktapur MC',
    ward: 'Ward 2', area: 'Suryabinayak', connectionType: 'institutional', purpose: 'School water supply',
    requestedDate: '2026-06-20', status: 'rejected',
    documents: [
      { type: 'Citizenship', name: 'citizenship_bishal.pdf', url: '#' },
    ],
  },
  {
    id: 5, registrationId: 'REQ-005', name: 'Anita Gurung', fatherName: 'Prakash Gurung',
    mobile: '9801234567', email: 'anita@example.com', identificationNumber: '33333-444-5555',
    address: 'Pokhara-8', province: 'Gandaki', district: 'Kaski', palika: 'Pokhara MC',
    ward: 'Ward 8', area: 'Lake Side', connectionType: 'commercial', purpose: 'Hotel water connection',
    requestedDate: '2026-06-16', status: 'pending',
    documents: [
      { type: 'Citizenship', name: 'citizenship_anita.pdf', url: '#' },
      { type: 'Address Proof', name: 'hotel_license.pdf', url: '#' },
      { type: 'Application', name: 'app_anita.pdf', url: '#' },
    ],
  },
  {
    id: 6, registrationId: 'REQ-006', name: 'Deepak KC', fatherName: 'Bhim KC',
    mobile: '9841122334', email: 'deepak@example.com', identificationNumber: '44444-555-6666',
    address: 'Biratnagar-5', province: 'Koshi', district: 'Morang', palika: 'Biratnagar MC',
    ward: 'Ward 5', area: 'Main Road', connectionType: 'domestic', purpose: 'New household connection',
    requestedDate: '2026-06-15', status: 'pending',
    documents: [
      { type: 'Citizenship', name: 'citizenship_deepak.pdf', url: '#' },
    ],
  },
]

export default function ConsumerVerificationPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [selectedRecord, setSelectedRecord] = useState<VerificationRecord | null>(null)
  const [processingId, setProcessingId] = useState<number | null>(null)

  const filtered = useMemo(() => {
    let list = [...mockRecords]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.mobile.includes(q) ||
          r.registrationId.toLowerCase().includes(q),
      )
    }
    if (statusFilter !== 'All') {
      list = list.filter((r) => r.status === statusFilter.toLowerCase())
    }
    if (typeFilter !== 'All') {
      list = list.filter((r) => r.connectionType === typeFilter.toLowerCase())
    }
    return list
  }, [search, statusFilter, typeFilter])

  const totalPages = Math.ceil(filtered.length / 10)
  const paginated = filtered.slice((page - 1) * 10, page * 10)

  const stats = useMemo(() => {
    const total = mockRecords.length
    const pending = mockRecords.filter((r) => r.status === 'pending').length
    const approved = mockRecords.filter((r) => r.status === 'approved').length
    const rejected = mockRecords.filter((r) => r.status === 'rejected').length
    const today = mockRecords.filter(
      (r) => r.requestedDate === new Date().toISOString().slice(0, 10),
    ).length
    return { total, pending, approved, rejected, today }
  }, [])

  const handleApprove = (id: number) => {
    setProcessingId(id)
    setTimeout(() => {
      const record = mockRecords.find((r) => r.id === id)
      if (record) record.status = 'approved'
      setProcessingId(null)
      setSelectedRecord(null)
    }, 800)
  }

  const handleReject = (id: number) => {
    setProcessingId(id)
    setTimeout(() => {
      const record = mockRecords.find((r) => r.id === id)
      if (record) record.status = 'rejected'
      setProcessingId(null)
      setSelectedRecord(null)
    }, 800)
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Consumer Verification"
        description="Review and approve new consumer registrations"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => navigate('/add-consumer')}>
              <Plus className="h-4 w-4" /> Add Consumer
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Pending Verification"
          value={stats.pending}
          icon={ClipboardCheck}
          variant="amber"
          status="Needs Review"
        />
        <StatCard
          label="Approved Consumers"
          value={stats.approved}
          icon={UserCheck}
          variant="emerald"
          status="Verified"
        />
        <StatCard
          label="Rejected Applications"
          value={stats.rejected}
          icon={UserX}
          variant="rose"
          status="Declined"
        />
        <StatCard
          label="New Requests Today"
          value={stats.today}
          icon={Users}
          variant="blue"
          status="Today"
        />
        <StatCard
          label="Missing Documents"
          value="2"
          icon={FileWarning}
          variant="orange"
          status="Incomplete"
        />
        <StatCard
          label="Total Applications"
          value={stats.total}
          icon={FileText}
          variant="purple"
          status="All Time"
        />
      </div>

      <FilterPanel
        title="Search Verification"
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, mobile, registration ID..."
        onReset={() => {
          setSearch('')
          setStatusFilter('All')
          setTypeFilter('All')
          setPage(1)
        }}
        filters={
          <>
            <FilterPanelSelect
              label="Status"
              value={statusFilter}
              onChange={(v) => { setStatusFilter(v); setPage(1) }}
              options={['All', 'Pending', 'Approved', 'Rejected']}
            />
            <FilterPanelSelect
              label="Connection Type"
              value={typeFilter}
              onChange={(v) => { setTypeFilter(v); setPage(1) }}
              options={['All', 'Domestic', 'Commercial', 'Institutional', 'Industrial']}
            />
          </>
        }
      />

      <Panel
        title="Consumer Verification Queue"
        description="Review and process new registration requests"
        footer={
          filtered.length > 0 && (
            <TableFooter
              from={(page - 1) * 10 + 1}
              to={Math.min(page * 10, filtered.length)}
              total={filtered.length}
              page={page}
              pages={totalPages}
              onPageChange={setPage}
            />
          )
        }
      >
        <DataTable<VerificationRecord>
          data={paginated}
          keyField="id"
          columns={[
            { key: 'registrationId', header: 'Registration ID' },
            {
              key: 'name',
              header: 'Consumer Name',
              render: (row) => (
                <div className="flex items-center gap-3">
                  <Avatar name={row.name} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-[11px] text-slate-400">{row.fatherName}</p>
                  </div>
                </div>
              ),
            },
            { key: 'mobile', header: 'Mobile Number', render: (row) => row.mobile },
            { key: 'address', header: 'Address', render: (row) => `${row.area}, ${row.palika}` },
            {
              key: 'connectionType',
              header: 'Connection Type',
              render: (row) => <span className="badge badge-blue capitalize">{row.connectionType}</span>,
            },
            { key: 'requestedDate', header: 'Registered Date', render: (row) => row.requestedDate },
            {
              key: 'status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: 'action',
              header: 'Action',
              render: (row) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(row)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  {row.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApprove(row.id)}
                        disabled={processingId === row.id}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                        title="Verify"
                      >
                        {processingId === row.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(row.id)}
                        disabled={processingId === row.id}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                        title="Reject"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Panel>

      {/* Verification Drawer */}
      {selectedRecord && (
        <VerificationDrawer
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          processing={processingId === selectedRecord.id}
        />
      )}
    </div>
  )
}

function VerificationDrawer({
  record,
  onClose,
  onApprove,
  onReject,
  processing,
}: {
  record: VerificationRecord
  onClose: () => void
  onApprove: (id: number) => void
  onReject: (id: number) => void
  processing: boolean
}) {
  const navigate = useNavigate()

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Consumer Verification</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.registrationId}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Personal Information */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">Personal Information</h3>
            <div className="flex items-center gap-4 mb-4">
              <Avatar name={record.name} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-900">{record.name}</p>
                <p className="text-xs text-slate-500">{record.registrationId}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Father Name</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.fatherName}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Mobile</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.mobile}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Email</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.email}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Identification Number</p>
                <p className="mt-0.5 font-medium font-mono text-slate-800">{record.identificationNumber}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Address</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.address}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Province</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.province}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">District</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.district}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Palika</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.palika}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Ward</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.ward}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Area / Tole</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.area}</p>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Connection Request */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-600">Connection Request</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Connection Type</p>
                <p className="mt-0.5 font-medium capitalize text-slate-800">{record.connectionType}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Purpose</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.purpose}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Requested Date</p>
                <p className="mt-0.5 font-medium text-slate-800">{record.requestedDate}</p>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Documents */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">Documents</h3>
            <div className="space-y-3">
              {record.documents.length > 0 ? (
                record.documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50">
                      <FileText className="h-5 w-5 text-violet-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">{doc.type}</p>
                      <p className="truncate text-xs text-slate-400">{doc.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.open(doc.url, '_blank')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
                    >
                      View
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No documents uploaded.</p>
              )}
            </div>
          </section>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-slate-200 px-5 py-4">
          <div className="flex gap-3">
            {record.status === 'pending' ? (
              <>
                <button
                  type="button"
                  onClick={() => onReject(record.id)}
                  disabled={processing}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
                  Reject Application
                </button>
                <button
                  type="button"
                  onClick={() => onApprove(record.id)}
                  disabled={processing}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  Approve Consumer
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
