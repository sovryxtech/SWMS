import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Eye, FileText, Loader2, Receipt, DollarSign, AlertTriangle, WifiOff } from 'lucide-react'
import { fetchMeterReadings } from '@/modules/meter-reading/services/meterReadingService'
import { StatusBadge, StatCard } from '@/components/shared'
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared'
import { useT } from '@/i18n'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { getPendingReadingsOffline } from '@/lib/offline/idb'

const PAGE_SIZE = 50

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId)
  if (!el) return
  const clone = el.cloneNode(true) as HTMLElement
  clone.style.position = 'static'
  clone.style.left = ''
  clone.style.top = ''
  const w = window.open('', '_blank', 'width=420,height=800')
  if (!w) return
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bill</title>' +
      '<style>' +
      '@page { size: 80mm auto; margin: 0; }' +
      '* { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
      'html, body { height: 100%; display: flex; justify-content: center; align-items: flex-start; margin: 0; padding: 20px; background: #f5f5f5; }' +
      'body { width: 100%; max-width: 100%; }' +
      'body > * { width: 80mm !important; max-width: 80mm !important; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }' +
      '@media print { html, body { background: #fff; padding: 0; } body > * { box-shadow: none; } }' +
      '</style></head>' +
      `<body>${clone.outerHTML}</body></html>`,
  )
  w.document.close()
  setTimeout(() => { w.focus(); w.print(); w.close() }, 400)
}

export default function MeterReaderHistoryPage() {
  const t = useT() as any
  const [searchParams] = useSearchParams()
  const consumerFilter = searchParams.get('consumer') ?? ''
  const online = useOnlineStatus()

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [searchQuery, setSearchQuery] = useState(consumerFilter)
  const [billPreviewData, setBillPreviewData] = useState<BillDocumentData | null>(null)
  const [readings, setReadings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [offlinePending, setOfflinePending] = useState<any[]>([])
  const [stats, setStats] = useState({ total: 0, withBill: 0, paid: 0, unpaid: 0 })

  useEffect(() => {
    setLoading(true)

    const loadLocal = async () => {
      const pending = await getPendingReadingsOffline()
      setOfflinePending(pending.filter(r => r.sync_status === 'pending' || r.sync_status === 'failed').map(r => ({
        id: r.local_id,
        consumer: { name: `[Pending] ${r.consumer_code}`, consumer_code: r.consumer_code },
        previous_reading: r.previous_reading,
        current_reading: r.current_reading,
        consumption: r.current_reading - r.previous_reading,
        reading_date: r.reading_date,
        meter: { meter_number: `MTR-${r.meter_id}` },
        is_synced: false,
        source: 'pos',
        notes: r.notes,
        latitude: r.latitude,
        longitude: r.longitude,
        local: true,
      })))
    }
    loadLocal()

    const params: Record<string, any> = { per_page: PAGE_SIZE }
    if (dateFrom) params.date_from = dateFrom
    if (dateTo) params.date_to = dateTo
    fetchMeterReadings(params)
      .then((res) => {
        const list = res.data ?? []
        setReadings(list)
        const paid = list.filter((r: any) => r.bill?.status === 'paid' || r.bill?.status === 'Paid').length
        const withBill = list.filter((r: any) => r.bill).length
        setStats({ total: res.total ?? 0, withBill, paid, unpaid: withBill - paid })
      })
      .catch(() => { setReadings([]) })
      .finally(() => setLoading(false))
  }, [dateFrom, dateTo])

  const filtered = useMemo(() => {
    const combined = [...offlinePending, ...readings]
    let items = [...combined]
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      items = items.filter((r) => {
        const name = (r.consumer?.name ?? '').toLowerCase()
        const code = (r.consumer?.consumer_code ?? '').toLowerCase()
        const meter = (r.meter?.meter_number ?? '').toLowerCase()
        return name.includes(q) || code.includes(q) || meter.includes(q)
      })
    }
    return items
  }, [readings, offlinePending, searchQuery])

  const generateBillData = (reading: any): BillDocumentData => {
    const consumption = reading.consumption ?? 0
    const totalPayable = consumption * 8 + 200 + 50 + 50 + Math.round((consumption * 8 + 50 + 50) * 0.1)
    return {
      docType: 'water_bill',
      officeName: 'Water Supply Office',
      municipalityName: reading.consumer?.address ?? '',
      billNumber: reading.bill?.bill_number ?? `BILL-${reading.id}`,
      billDate: reading.reading_date,
      dueDate: reading.bill?.due_date ?? new Date(Date.now() + 15 * 86400_000).toISOString().slice(0, 10),
      consumerId: reading.consumer?.consumer_code ?? '',
      consumerName: reading.consumer?.name ?? '',
      address: reading.consumer?.address ?? '',
      mobile: reading.consumer?.phone ?? '',
      ward: reading.consumer?.ward_number ? `Ward ${reading.consumer.ward_number}` : undefined,
      meterNumber: reading.meter?.meter_number ?? '—',
      meterSize: '15mm',
      previousReading: reading.previous_reading,
      currentReading: reading.current_reading,
      consumedUnits: consumption,
      meterStatus: 'Normal',
      minimumCharge: 200,
      consumptionCharge: consumption * 8,
      serviceCharge: 50,
      vatTax: Math.round((consumption * 8 + 50 + 50) * 0.1),
      currentBill: totalPayable,
      previousDue: 0,
      advanceAdjustment: 0,
      totalPayable,
      paymentStatus: reading.bill?.status === 'paid' ? 'PAID' : 'UNPAID',
      dueAmount: totalPayable,
    }
  }

  const handleViewBill = (reading: any) => {
    setBillPreviewData(generateBillData(reading))
    setTimeout(() => popupPrint('history-bill-preview'), 150)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t('readingHistory')}</h1>
        <p className="text-sm text-slate-500">{t('viewPastReadingsFilters')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatCard label={t('totalReadings')} value={stats.total} icon={Receipt} variant="blue" status={dateFrom || dateTo ? t('filtered') || 'Filtered' : t('allTime')} />
        <StatCard label={t('billsGenerated')} value={stats.withBill} icon={FileText} variant="blue" status={t('linkedToReadings') || 'Linked to readings'} />
        <StatCard label={t('paid')} value={stats.paid} icon={DollarSign} variant="emerald" status={t('settled') || 'Settled'} />
        <StatCard label={t('unpaid')} value={stats.unpaid} icon={AlertTriangle} variant="amber" status={t('outstanding') || 'Outstanding'} />
        <StatCard label="Offline Pending" value={offlinePending.length} icon={WifiOff} variant="rose" status="Awaiting upload" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="filter-label">{t('searchConsumerMeter')}</label>
            <div className="relative mt-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="form-input w-full pl-9" placeholder={t('searchByNameConsumerCode') || "Name, code, or meter number"}
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="filter-label">{t('from')}</label>
            <input type="date" className="form-input mt-1" value={dateFrom} max={dateTo || undefined} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div>
            <label className="filter-label">{t('to')}</label>
            <input type="date" className="form-input mt-1" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(''); setDateTo('') }} className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-500 hover:bg-slate-50">{t('clearDates')}</button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('date')}</th>
                  <th>{t('consumer')}</th>
                  <th>{t('meterNumber') || 'Meter No.'}</th>
                  <th>{t('previous')}</th>
                  <th>{t('current')}</th>
                  <th>{t('units')}</th>
                  <th>{t('billStatusLabel') || t('billStatus') || 'Bill Status'}</th>
                  <th>{t('reader')}</th>
                  <th>{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id ?? r.local_id} className={r.local ? 'bg-amber-50/50' : ''}>
                    <td className="font-medium whitespace-nowrap">
                      {r.reading_date}
                      {r.local && <span className="ml-1.5 inline-flex items-center rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">Pending</span>}
                    </td>
                    <td>
                      <Link to={`/meter-reader/consumer/${encodeURIComponent(r.consumer?.consumer_code ?? '')}`}
                        className={`font-medium hover:underline ${r.local ? 'text-amber-700' : 'text-blue-700'}`}>
                        {r.consumer?.name ?? `ID ${r.consumer_id}`}
                      </Link>
                    </td>
                    <td className="font-mono text-xs text-slate-500">{r.meter?.meter_number ?? '—'}</td>
                    <td>{r.previous_reading}</td>
                    <td>{r.current_reading}</td>
                    <td className="font-semibold text-blue-700">{r.consumption ?? Math.max(0, r.current_reading - r.previous_reading)}</td>
                    <td>
                      {r.bill ? (
                        <StatusBadge status={r.bill.status === 'paid' || r.bill.status === 'Paid' ? 'paid' : 'unpaid'} />
                      ) : r.local ? (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                          <WifiOff className="h-3 w-3" /> Offline
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="text-xs text-slate-400">{r.reader?.name ?? (r.local ? 'Local' : '—')}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {!r.local && (
                          <>
                            <button onClick={() => handleViewBill(r)}
                              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm">
                              <Eye className="h-3.5 w-3.5 text-blue-500" /> {t('view')}
                            </button>
                            <button onClick={() => handleViewBill(r)}
                              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm">
                              <FileText className="h-3.5 w-3.5 text-blue-500" /> {t('print')}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr><td colSpan={9} className="py-10 text-center text-sm text-slate-400">{t('noReadingsFound')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {billPreviewData && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <UnifiedBillDocument data={billPreviewData} id="history-bill-preview" paperWidth="80mm" />
        </div>
      )}
    </div>
  )
}
