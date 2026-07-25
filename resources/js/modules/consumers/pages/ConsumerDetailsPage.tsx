import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle, Download, Edit3, FileText,
  MapPin, MessageSquare, Plus, Receipt,
} from 'lucide-react'
import { useT } from '@/i18n'
import LocationView from '@/components/map/LocationView'
import { Avatar, NewBadge, Skeleton, StatusBadge } from '@/components/shared'
import { fetchConsumer } from '../services/consumerService'
import { fetchProvinces, fetchDistricts, fetchPalikas } from '@/modules/locations/services/locationService'
import type { ConsumerDetail } from '@/types'

type Tab = 'personal' | 'connection' | 'meter' | 'billing' | 'payments' | 'complaints' | 'documents'

const tabs: { key: Tab; label: string }[] = [
  { key: 'personal',   label: 'personalInfo' },
  { key: 'connection', label: 'connectionDetails' },
  { key: 'meter',      label: 'meterInfo' },
  { key: 'billing',    label: 'billing' },
  { key: 'payments',   label: 'paymentHistory' },
  { key: 'complaints', label: 'complaints' },
  { key: 'documents',  label: 'documents' },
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
  const t = useT() as any
  const { id } = useParams()
  const navigate = useNavigate()
  const [consumer, setConsumer] = useState<ConsumerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('personal')
  const [failedPreviews, setFailedPreviews] = useState<Set<number>>(new Set())

  // Resolved location names (fallback when API doesn't include them)
  const [provinceName, setProvinceName] = useState<string | null>(null)
  const [districtName, setDistrictName] = useState<string | null>(null)
  const [palikaName, setPalikaName] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    fetchConsumer(Number(id))
      .then(setConsumer)
      .catch(() => setConsumer(null))
      .finally(() => setLoading(false))
  }, [id])

  // Resolve location names from IDs if the API didn't include them
  useEffect(() => {
    if (!consumer) return
    const needsProvince = !consumer.province_name && !consumer.province && consumer.province_id
    const needsDistrict = !consumer.district_name && !consumer.district && consumer.district_id
    const needsPalika   = !consumer.palika_name   && !consumer.municipality && consumer.palika_id

    if (needsProvince) {
      fetchProvinces().then((list) => {
        const found = list.find((p) => p.id === consumer.province_id)
        if (found) setProvinceName(found.name)
      }).catch(() => {})
    }
    if (needsDistrict) {
      fetchDistricts(consumer.province_id ?? null).then((list) => {
        const found = list.find((d) => d.id === consumer.district_id)
        if (found) setDistrictName(found.name)
      }).catch(() => {})
    }
    if (needsPalika) {
      fetchPalikas(consumer.district_id ?? null).then((list) => {
        const found = list.find((p) => p.id === consumer.palika_id)
        if (found) setPalikaName(found.name)
      }).catch(() => {})
    }
  }, [consumer])

  // Helper: best available location label
  const resolvedProvince = consumer?.province_name ?? consumer?.province ?? provinceName ?? (consumer?.province_id ? `Province ${consumer.province_id}` : null)
  const resolvedDistrict = consumer?.district_name ?? consumer?.district ?? districtName ?? (consumer?.district_id ? `District ${consumer.district_id}` : null)
  const resolvedPalika   = consumer?.palika_name   ?? consumer?.municipality ?? palikaName ?? (consumer?.palika_id ? `Palika ${consumer.palika_id}` : null)
  const resolvedWard     = consumer?.ward_name ?? consumer?.ward_no ?? consumer?.ward_number ?? null

  if (loading) {
    return (
      <div className="space-y-5">
        {/* Header skeleton */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <Skeleton className="h-16 w-16 rounded-full shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                <Skeleton className="h-3 w-24 mb-2" />
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </div>
        </div>
        {/* Tab skeleton */}
        <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {[1,2,3,4,5,6,7].map(i => <Skeleton key={i} className="h-8 w-24 rounded-lg" />)}
        </div>
        {/* Content skeleton */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <Skeleton className="mb-5 h-4 w-40" />
          <div className="space-y-3">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="flex justify-between border-b border-slate-100 pb-2.5">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-36" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!consumer) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-3">
        <AlertTriangle className="h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-500">{t('consumerNotFound')}</p>
        <Link to="/consumers" className="text-sm font-semibold text-sky-600 hover:underline">
          {t('backToConsumers')}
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
              <Edit3 className="h-3.5 w-3.5" /> {t('edit')}
            </button>
            <button onClick={() => navigate(`/billing/generate?consumerId=${consumer.id}`)} className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 shadow-sm transition hover:bg-sky-100">
              <FileText className="h-3.5 w-3.5" /> {t('generateBill')}
            </button>
            <button onClick={() => navigate(`/payments/record?consumerId=${consumer.id}`)} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-100">
              <Plus className="h-3.5 w-3.5" /> {t('addPayment')}
            </button>
            <button onClick={() => navigate('/add-complaint')} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 shadow-sm transition hover:bg-amber-100">
              <MessageSquare className="h-3.5 w-3.5" /> {t('complaints')}
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatBox
            label={t('currentBalance')}
            value={`${outstanding < 0 ? '-' : ''}Rs. ${Math.abs(outstanding).toLocaleString('en-IN')}`}
            accent={outstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}
          />
          <StatBox
            label={t('totalConsumption')}
            value={latestBill ? `${Number(latestBill.consumption).toFixed(2)} KL` : '—'}
          />
          <StatBox
            label={t('lastPayment')}
            value={latestPayment ? `Rs. ${latestPayment.amount.toLocaleString('en-IN')}` : '—'}
          />
          <StatBox
            label={t('meterStatus')}
            value={meter ? meter.status.replace(/_/g, ' ') : t('noMeter')}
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
                {t(tab.label)}
              </button>
            ))}
          </div>

          {/* ── Personal Info ── */}
          {activeTab === 'personal' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-bold text-slate-900">{t('personalInformation')}</h2>
              <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                <DetailRow label="Consumer ID"       value={consumer.consumer_code} />
                <DetailRow label="Full Name"         value={consumer.name} />
                <DetailRow label="Phone"             value={consumer.phone} />
                <DetailRow label="Email"             value={consumer.email} />
                <DetailRow label="Identification No." value={consumer.citizenship_number} />
                <DetailRow label="Registration Date" value={consumer.created_at?.slice(0, 10)} />
                <DetailRow label="Province"          value={resolvedProvince} />
                <DetailRow label="District"          value={resolvedDistrict} />
                <DetailRow label="Palika"            value={resolvedPalika} />
                <DetailRow label="Ward No."          value={resolvedWard} />
                <DetailRow label="Area / Tole"       value={consumer.area_name} />
                <DetailRow label="Consumer Type"     value={consumer.connection_type} />
                <DetailRow label="Status"            value={consumer.connection_status} />
              </div>
            </div>
          )}

          {/* ── Connection & Location ── */}
          {activeTab === 'connection' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-sm font-bold text-slate-900">{t('connectionDetails')}</h2>
                <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                  <DetailRow label="Connection ID"     value={consumer.consumer_code} />
                  <DetailRow label="Connection Type"   value={consumer.connection_type} />
                  <DetailRow label="Address"           value={consumer.address} />
                  <DetailRow label="Province"          value={resolvedProvince} />
                  <DetailRow label="District"          value={resolvedDistrict} />
                  <DetailRow label="Palika"            value={resolvedPalika} />
                  <DetailRow label="Ward No."          value={resolvedWard} />
                  <DetailRow label="Area / Tole"       value={consumer.area_name} />
                  <DetailRow label="Installation Date" value={consumer.connection_date} />
                  <DetailRow label="Connection Status" value={consumer.connection_status} />
                  <DetailRow label="GPS Latitude"      value={consumer.latitude} />
                  <DetailRow label="GPS Longitude"     value={consumer.longitude} />
                </div>
              </div>
              {consumer.latitude != null && consumer.longitude != null && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 border-b border-slate-100 bg-white px-5 py-3">
                    <MapPin className="h-4 w-4 text-sky-500" />
                    <p className="text-xs font-bold text-slate-700">{t('locationMap')}</p>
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
                <h2 className="text-sm font-bold text-slate-900">{t('meterInfo')}</h2>
                {meter && (
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50">
                    <FileText className="h-3.5 w-3.5" /> {t('meterHistory')}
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
                <p className="text-sm text-slate-400">{t('noMeterAssigned')}</p>
              )}
            </div>
          )}

          {/* ── Billing History ── */}
          {activeTab === 'billing' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">{t('billing')}</h2>
              </div>
              {consumer.bills && consumer.bills.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-3">{t('billNo')}</th>
                        <th className="px-4 py-3">{t('month')}</th>
                        <th className="px-4 py-3">{t('prev')}</th>
                        <th className="px-4 py-3">{t('current')}</th>
                        <th className="px-4 py-3">{t('units')}</th>
                        <th className="px-4 py-3">{t('amount')}</th>
                        <th className="px-4 py-3">{t('due')}</th>
                        <th className="px-4 py-3">{t('status')}</th>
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
                <p className="px-5 py-8 text-center text-sm text-slate-400">{t('noBillingRecords')}</p>
              )}
            </div>
          )}

          {/* ── Payment History ── */}
          {activeTab === 'payments' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">{t('paymentHistory')}</h2>
              </div>
              {consumer.payments && consumer.payments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-3">{t('receiptNo')}</th>
                        <th className="px-4 py-3">{t('date')}</th>
                        <th className="px-4 py-3">{t('amount')}</th>
                        <th className="px-4 py-3">{t('method')}</th>
                        <th className="px-4 py-3">{t('transactionId')}</th>
                        <th className="px-4 py-3">{t('status')}</th>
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
                <p className="px-5 py-8 text-center text-sm text-slate-400">{t('noPaymentRecords')}</p>
              )}
            </div>
          )}

          {/* ── Complaints ── */}
          {activeTab === 'complaints' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">{t('complaints')}</h2>
              </div>
              {consumer.complaints && consumer.complaints.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                        <th className="px-4 py-3">{t('ticket')}</th>
                        <th className="px-4 py-3">{t('category')}</th>
                        <th className="px-4 py-3">{t('subject')}</th>
                        <th className="px-4 py-3">{t('date')}</th>
                        <th className="px-4 py-3">{t('status')}</th>
                        <th className="px-4 py-3">{t('resolution')}</th>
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
                <p className="px-5 py-8 text-center text-sm text-slate-400">{t('noComplaintsRecorded')}</p>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-bold text-slate-900">{t('documents')}</h2>
              {consumer.documents && consumer.documents.length > 0 ? (
                <div className="space-y-4">
                  {consumer.documents.map((doc) => {
                    // Check both the stored URL and the original filename for extension
                    const nameToCheck = doc.url || doc.original_name || ''
                    const isImage = /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(nameToCheck) ||
                                    /\.(jpg|jpeg|png|gif|webp)$/i.test(doc.original_name || '')
                    const isPdf   = /\.pdf(\?.*)?$/i.test(nameToCheck) ||
                                    /\.pdf$/i.test(doc.original_name || '')
                    const previewFailed = failedPreviews.has(doc.id)

                    // Ensure the URL has the correct base — in dev the Vite proxy handles /storage
                    const fileUrl = doc.url?.startsWith('http') ? doc.url : doc.url

                    const handleDownload = () => {
                      const a = document.createElement('a')
                      a.href = fileUrl
                      a.download = doc.original_name
                      a.target = '_blank'
                      a.rel = 'noreferrer'
                      document.body.appendChild(a)
                      a.click()
                      document.body.removeChild(a)
                    }
                    return (
                      <div key={doc.id} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50">
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="h-5 w-5 shrink-0 text-sky-500" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 capitalize">
                                {doc.document_type?.replace(/_/g, ' ') || 'Document'}
                              </p>
                              <p className="truncate text-xs text-slate-400">{doc.original_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                            >
                              <MapPin className="h-3.5 w-3.5" />
                              Open
                            </a>
                            <button
                              type="button"
                              onClick={handleDownload}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </button>
                          </div>
                        </div>
                        {/* Preview area */}
                        {!previewFailed && isImage && (
                          <div className="border-t border-slate-100 bg-slate-100 p-3">
                            <img
                              src={fileUrl}
                              alt={doc.original_name}
                              onError={() => setFailedPreviews((prev) => new Set(prev).add(doc.id))}
                              className="max-h-72 w-full rounded-lg border border-slate-200 bg-white object-contain"
                            />
                          </div>
                        )}
                        {!previewFailed && isPdf && (
                          <div className="border-t border-slate-100 p-3">
                            <iframe
                              src={fileUrl}
                              title={doc.original_name}
                              className="h-72 w-full rounded-lg border border-slate-200 bg-white"
                            />
                          </div>
                        )}
                        {previewFailed && (
                          <div className="border-t border-slate-100 px-4 py-3 text-center text-xs text-slate-400">
                            {t('noData')}{' '}
                            <a href={fileUrl} target="_blank" rel="noreferrer" className="font-semibold text-sky-600 underline">
                              {t('openInNewTab')}
                            </a>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Citizenship / ID',       desc: 'Identification document' },
                    { label: 'Connection Document',    desc: 'Water connection agreement' },
                    { label: 'Agreement',              desc: 'Service contract' },
                    { label: 'Other Files',            desc: 'Additional documents' },
                  ].map((doc) => (
                    <div key={doc.label} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="h-5 w-5 shrink-0 text-slate-300" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">{doc.label}</p>
                          <p className="text-xs text-slate-400">{doc.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-400">{t('noData')}</span>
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
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">{t('summary')}</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-400">{t('consumerStatus')}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 capitalize">
                    {consumer.connection_status}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t('lastReadingDate')}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {meter?.last_reading_date ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t('lastPaymentDate')}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {latestPayment?.payment_date ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t('outstandingAmount')}</p>
                  <p className={`mt-0.5 text-sm font-bold ${outstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {outstanding < 0 ? '-' : ''}Rs. {Math.abs(outstanding).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-400">{t('quickActions')}</h3>
              <div className="space-y-2">
                <button onClick={() => navigate(`/consumers/${consumer.id}/edit`)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <Edit3 className="h-3.5 w-3.5 text-sky-500" /> {t('editConsumer')}
                </button>
                <button onClick={() => navigate(`/billing/generate?consumerId=${consumer.id}`)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <FileText className="h-3.5 w-3.5 text-sky-500" /> {t('generateBill')}
                </button>
                <button onClick={() => navigate(`/payments/record?consumerId=${consumer.id}`)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <Plus className="h-3.5 w-3.5 text-emerald-500" /> {t('addPayment')}
                </button>
                <button onClick={() => navigate('/add-complaint')} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
                  <MessageSquare className="h-3.5 w-3.5 text-amber-500" /> {t('createComplaint')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
