import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle, Download, Edit3, FileText, Loader2,
  MapPin, MessageSquare, Plus, Receipt,
} from 'lucide-react'
import LocationView from '@/components/map/LocationView'
import { Avatar, NewBadge, StatusBadge } from '@/components/shared'
import { fetchConsumer } from '../services/consumerService'
import type { ConsumerDetail } from '@/types'

type Tab = 'personal' | 'connection' | 'meter' | 'billing' | 'payments' | 'complaints' | 'documents'

const tabs: { key: Tab; label: string }[] = [
  { key: 'personal',   label: 'Personal Info' },
  { key: 'connection', label: 'Connection & Location' },
  { key: 'meter',      label: 'Meter Information' },
  { key: 'billing',    label: 'Billing History' },
  { key: 'payments',   label: 'Payment History' },
  { key: 'complaints', label: 'Complaints' },
  { key: 'documents',  label: 'Documents' },
]

function DetailRow({ label, value }: { label: string; value: unknown }) {
  const display = typeof value === 'string' || typeof value === 'number' ? String(value) : '—'
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2.5 last:border-b-0">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</span>
      <span className="text-right text-sm font-medium text-slate-900">{display}</span>
    </div>
  )
}

function StatBox({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 text-lg font-bold ${accent ?? 'text-slate-900'}`}>{value}</p>
    </div>
  )
}

export default function ConsumerDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [consumer, setConsumer] = useState<ConsumerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('personal')
  const [failedPreviews, setFailedPreviews] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!id) return
    fetchConsumer(Number(id))
      .then(setConsumer)
      .catch(() => setConsumer(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-sky-500" />
      </div>
    )
  }

  if (!consumer) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-3">
        <AlertTriangle className="h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">Consumer not found.</p>
        <Link to="/consumers" className="text-sm font-semibold text-sky-600 hover:underline">
          ← Back to consumers
        </Link>
      </div>
    )
  }

  const meter = consumer.meters?.[0]
  const latestPayment = consumer.payments?.[0]
  const latestBill = consumer.bills?.[0]
  const outstanding = (consumer.total_billed ?? 0) - (consumer.total_paid ?? 0)

  return (
    <div className="space-y-5">
      {/* ── Header card ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {consumer.profile_photo ? (
              <img src={consumer.profile_photo} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-sky-100" />
            ) : (
              <Avatar name={consumer.name} size="lg" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">{consumer.name}</h1>
                <NewBadge date={consumer.created_at} />
              </div>
              <p className="font-mono text-xs text-slate-400">{consumer.consumer_code}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <StatusBadge status={consumer.connection_status} />
                <span className="text-xs font-semibold capitalize text-slate-500">
                  {consumer.connection_type}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => navigate(`/consumers/${consumer.id}/edit`)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </button>
            <button onClick={() => navigate('/billing/generate')} className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 shadow-sm transition hover:bg-sky-100">
              <FileText className="h-3.5 w-3.5" /> Generate Bill
            </button>
            <button onClick={() => navigate('/payments/record')} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100">
              <Plus className="h-3.5 w-3.5" /> Add Payment
            </button>
            <button onClick={() => navigate('/add-complaint')} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 shadow-sm transition hover:bg-amber-100">
              <MessageSquare className="h-3.5 w-3.5" /> Complaint
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatBox
            label="Current Balance"
            value={`Rs. ${(outstanding).toLocaleString('en-IN')}`}
            accent={outstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}
          />
          <StatBox
            label="Total Consumption"
            value={latestBill ? `${latestBill.consumption} KL` : '—'}
          />
          <StatBox
            label="Last Payment"
            value={latestPayment ? `Rs. ${latestPayment.amount.toLocaleString('en-IN')}` : '—'}
          />
          <StatBox
            label="Meter Status"
            value={meter ? meter.status.replace(/_/g, ' ') : 'No Meter'}
            accent={meter?.status === 'active' ? 'text-emerald-600' : 'text-amber-600'}
          />
        </div>
      </div>

      {/* ── Tabs + Content ── */}
      <div className="flex flex-col gap-5 lg:flex-row">
        {/* Main area */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* Tab nav */}
          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.key
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── Personal Info ── */}
          {activeTab === 'personal' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-bold text-slate-900">Personal Information</h2>
              <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                <DetailRow label="Consumer ID" value={consumer.consumer_code} />
                <DetailRow label="Full Name" value={consumer.name} />
                <DetailRow label="Phone" value={consumer.phone} />
                <DetailRow label="Email" value={consumer.email} />
                <DetailRow label="Identification No." value={consumer.citizenship_number} />
                <DetailRow label="Registration Date" value={consumer.created_at?.slice(0, 10)} />
                <DetailRow label="Province" value={consumer.province_name ?? consumer.province} />
                <DetailRow label="District" value={consumer.district_name ?? consumer.district} />
                <DetailRow label="Palika" value={consumer.palika_name ?? consumer.municipality} />
                <DetailRow label="Ward No." value={consumer.ward_no ?? consumer.ward_number} />
                <DetailRow label="Area / Tole" value={consumer.area_name} />
                <DetailRow label="Consumer Type" value={consumer.connection_type} />
                <DetailRow label="Status" value={consumer.connection_status} />
              </div>
            </div>
          )}

          {/* ── Connection & Location ── */}
          {activeTab === 'connection' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-sm font-bold text-slate-900">Connection Details</h2>
                <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                  <DetailRow label="Connection ID" value={consumer.consumer_code} />
                  <DetailRow label="Connection Type" value={consumer.connection_type} />
                  <DetailRow label="Address" value={consumer.address} />
                  <DetailRow label="Province" value={consumer.province_name ?? consumer.province} />
                  <DetailRow label="District" value={consumer.district_name ?? consumer.district} />
                  <DetailRow label="Palika" value={consumer.palika_name ?? consumer.municipality} />
                  <DetailRow label="Ward No." value={consumer.ward_no ?? consumer.ward_number} />
                  <DetailRow label="Area / Tole" value={consumer.area_name} />
                  <DetailRow label="Installation Date" value={consumer.connection_date} />
                  <DetailRow label="Connection Status" value={consumer.connection_status} />
                  <DetailRow label="GPS Latitude" value={consumer.latitude} />
                  <DetailRow label="GPS Longitude" value={consumer.longitude} />
                </div>
              </div>
              {consumer.latitude != null && consumer.longitude != null && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-slate-100 bg-white px-5 py-3">
                    <MapPin className="h-4 w-4 text-sky-500" />
                    <p className="text-xs font-bold text-slate-700">Location Map</p>
                  </div>
                  <div className="h-56">
                    <LocationView
                      latitude={consumer.latitude}
                      longitude={consumer.longitude}
                      label={consumer.name}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Meter Information ── */}
          {activeTab === 'meter' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Meter Information</h2>
                {meter && (
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50">
                    <FileText className="h-3.5 w-3.5" /> Meter History
                  </button>
                )}
              </div>
              {meter ? (
                <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                  <DetailRow label="Meter Number" value={meter.meter_number} />
                  <DetailRow label="Meter Type" value={meter.meter_type} />
                  <DetailRow label="Installation Date" value={meter.installation_date} />
                  <DetailRow label="Initial Reading" value={`${meter.initial_reading} KL`} />
                  <DetailRow label="Current Reading" value={`${meter.current_reading} KL`} />
                  <DetailRow label="Last Reading Date" value={meter.last_reading_date} />
                  <DetailRow label="Meter Status" value={meter.status} />
                  <DetailRow label="Location" value={meter.location_description} />
                </div>
              ) : (
                <p className="text-sm text-slate-400">No meter assigned to this consumer.</p>
              )}
            </div>
          )}

          {/* ── Billing History ── */}
          {activeTab === 'billing' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">Billing History</h2>
              </div>
              {consumer.bills && consumer.bills.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-3">Bill No</th>
                        <th className="px-4 py-3">Month</th>
                        <th className="px-4 py-3">Prev</th>
                        <th className="px-4 py-3">Current</th>
                        <th className="px-4 py-3">Units</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Due</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {consumer.bills.map((bill) => (
                        <tr key={bill.id} className="border-b border-slate-50 transition hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-mono font-semibold text-slate-800">{bill.bill_number}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {bill.billing_period_start?.slice(0, 7)}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-600">{bill.previous_reading}</td>
                          <td className="px-4 py-3 font-mono text-slate-600">{bill.current_reading}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800">{bill.consumption}</td>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            Rs. {bill.total_amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-slate-500">{bill.due_date}</td>
                          <td className="px-4 py-3"><StatusBadge status={bill.status} /></td>
                          <td className="px-4 py-3">
                            <button className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-sky-600">
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="px-5 py-8 text-center text-sm text-slate-400">No billing records found.</p>
              )}
            </div>
          )}

          {/* ── Payment History ── */}
          {activeTab === 'payments' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">Payment History</h2>
              </div>
              {consumer.payments && consumer.payments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-3">Receipt No</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Transaction ID</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {consumer.payments.map((payment) => (
                        <tr key={payment.id} className="border-b border-slate-50 transition hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-mono font-semibold text-slate-800">{payment.receipt_number}</td>
                          <td className="px-4 py-3 text-slate-600">{payment.payment_date}</td>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            Rs. {payment.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3"><span className="badge badge-blue capitalize">{payment.payment_method}</span></td>
                          <td className="px-4 py-3 font-mono text-slate-500">{payment.transaction_id ?? '—'}</td>
                          <td className="px-4 py-3"><StatusBadge status={payment.payment_status} /></td>
                          <td className="px-4 py-3">
                            <button className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-sky-600">
                              <Receipt className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="px-5 py-8 text-center text-sm text-slate-400">No payment records found.</p>
              )}
            </div>
          )}

          {/* ── Complaints ── */}
          {activeTab === 'complaints' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">Complaints</h2>
              </div>
              {consumer.complaints && consumer.complaints.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-3">Ticket</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Subject</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Resolution</th>
                      </tr>
                    </thead>
                    <tbody>
                      {consumer.complaints.map((c) => (
                        <tr key={c.id} className="border-b border-slate-50 transition hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-mono font-semibold text-slate-800">{c.ticket_number}</td>
                          <td className="px-4 py-3"><span className="badge badge-blue capitalize">{c.category ?? '—'}</span></td>
                          <td className="px-4 py-3 text-slate-700 max-w-[200px] truncate">{c.subject}</td>
                          <td className="px-4 py-3 text-slate-500">{c.created_at?.slice(0, 10)}</td>
                          <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                          <td className="px-4 py-3 text-slate-500 max-w-[180px] truncate">{c.resolution_notes ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="px-5 py-8 text-center text-sm text-slate-400">No complaints recorded.</p>
              )}
            </div>
          )}

          {/* ── Documents ── */}
          {activeTab === 'documents' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-bold text-slate-900">Documents</h2>
              {consumer.documents && consumer.documents.length > 0 ? (
                <div className="space-y-4">
                  {consumer.documents.map((doc) => {
                    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(doc.original_name)
                    const isPdf = /\.pdf$/i.test(doc.original_name)
                    const previewFailed = failedPreviews.has(doc.id)
                    const handleDownload = () => {
                      const a = document.createElement('a')
                      a.href = doc.url
                      a.download = doc.original_name
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                    }
                    return (
                      <div key={doc.id} className="rounded-xl border border-slate-200 bg-slate-50/50">
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="h-5 w-5 shrink-0 text-sky-500" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 capitalize">{doc.document_type}</p>
                              <p className="truncate text-xs text-slate-400">{doc.original_name}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleDownload}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </button>
                        </div>
                        {(isImage || isPdf) && !previewFailed ? (
                          <div className="border-t border-slate-100 p-4">
                            {isImage ? (
                              <img
                                src={doc.url}
                                alt={doc.original_name}
                                onError={() => setFailedPreviews((prev) => new Set(prev).add(doc.id))}
                                className="max-h-72 w-full rounded-lg object-contain border border-slate-200 bg-white"
                              />
                            ) : (
                              <iframe
                                src={doc.url}
                                title={doc.original_name}
                                className="h-72 w-full rounded-lg border border-slate-200 bg-white"
                              />
                            )}
                          </div>
                        ) : previewFailed ? (
                          <div className="border-t border-slate-100 px-4 py-3 text-center text-xs text-slate-400">
                            Preview not available.{' '}
                            <button type="button" onClick={() => window.open(doc.url)} className="font-semibold text-sky-600 underline">
                              Open file
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Citizenship / ID', desc: 'Identification document' },
                    { label: 'Connection Document', desc: 'Water connection agreement' },
                    { label: 'Agreement', desc: 'Service contract' },
                    { label: 'Other Files', desc: 'Additional documents' },
                  ].map((doc) => (
                    <div key={doc.label} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="h-5 w-5 shrink-0 text-slate-300" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">{doc.label}</p>
                          <p className="text-xs text-slate-400">{doc.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-400">No document</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Right side panel ── */}
        <div className="w-full shrink-0 lg:w-64">
          <div className="sticky top-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Summary</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-400">Consumer Status</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 capitalize">
                    {consumer.connection_status}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Last Reading Date</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {meter?.last_reading_date ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Last Payment Date</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {latestPayment?.payment_date ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Outstanding Amount</p>
                  <p className={`mt-0.5 text-sm font-bold ${outstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    Rs. {(outstanding).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">Quick Actions</h3>
              <div className="space-y-2">
                <button onClick={() => navigate(`/consumers/${consumer.id}/edit`)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <Edit3 className="h-3.5 w-3.5 text-sky-500" /> Edit Consumer
                </button>
                <button onClick={() => navigate('/billing/generate')} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <FileText className="h-3.5 w-3.5 text-sky-500" /> Generate Bill
                </button>
                <button onClick={() => navigate('/payments/record')} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <Plus className="h-3.5 w-3.5 text-emerald-500" /> Add Payment
                </button>
                <button onClick={() => navigate('/add-complaint')} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <MessageSquare className="h-3.5 w-3.5 text-amber-500" /> Create Complaint
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
