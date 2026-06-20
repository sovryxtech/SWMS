import { useState, useMemo, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Download, FileSpreadsheet, FileText, Printer, RefreshCw } from 'lucide-react'
import { SectionHeader, formInp, formLbl } from '@/components/admin'
import { Button } from '@/components/ui'
import { ReportTable } from '../components/ReportTable'
import { reportCategories } from '../types'
import type { ReportResult } from '../services/reportService'
import {
  fetchConsumerReportFull, fetchReadingReport, fetchBillingReport,
  fetchCollectionReport, fetchPaymentReportFull, fetchComplaintReportFull,
  fetchMeterReport, fetchWardReport, fetchStaffReport, fetchAuditReport,
} from '../services/reportService'
import { downloadCSV, downloadExcel, printReport } from '../services/exportService'

const categoryService: Record<string, (params?: Record<string, unknown>) => Promise<ReportResult>> = {
  consumer: fetchConsumerReportFull, reading: fetchReadingReport, billing: fetchBillingReport,
  collection: fetchCollectionReport, payment: fetchPaymentReportFull, complaint: fetchComplaintReportFull,
  meter: fetchMeterReport, ward: fetchWardReport, staff: fetchStaffReport, audit: fetchAuditReport,
}

const categoryDescriptions: Record<string, string> = {
  consumer: 'Consumer demographics, growth trends, and connection analysis',
  reading: 'Meter reading performance, consumption data, and exceptions',
  billing: 'Bill generation, dues tracking, revenue analysis, and adjustments',
  collection: 'Collection efficiency, daily/monthly trends, and outstanding tracking',
  payment: 'Payment methods, transaction records, and refund management',
  complaint: 'Complaint tracking, resolution rates, and response time analysis',
  meter: 'Meter inventory, status tracking, and replacement management',
  ward: 'Ward-wise revenue, collection, billing, and consumer data',
  staff: 'Staff performance metrics, attendance, and task completion',
  audit: 'Change logs, activity audit trails, and compliance records',
}

const filterLabels: Record<string, string> = {
  date_from: 'Date From', date_to: 'Date To', ward: 'Ward', status: 'Status',
  connection_type: 'Connection Type', payment_method: 'Payment Method',
  category: 'Category', priority: 'Priority', reader_id: 'Meter Reader',
}

const reportTitle: Record<string, string> = {
  consumer: 'CONSUMER REPORT', reading: 'READING REPORT', billing: 'BILLING REPORT',
  collection: 'COLLECTION REPORT', payment: 'PAYMENT REPORT', complaint: 'COMPLAINT REPORT',
  meter: 'METER REPORT', ward: 'WARD REPORT', staff: 'STAFF REPORT', audit: 'AUDIT REPORT',
}

export default function ReportGeneratorPage() {
  const { category } = useParams<{ category: string }>()
  const navigate = useNavigate()
  const printRef = useRef<HTMLDivElement>(null)
  const [params, setParams] = useState<Record<string, unknown>>({})
  const [result, setResult] = useState<ReportResult | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const selectedCategory = reportCategories.find((c) => c.key === category)
  const columnKeys = useMemo(() => result?.columns?.map((c) => c.key) ?? [], [result])

  const handleGenerate = async () => {
    if (!category) return
    const service = categoryService[category]
    if (!service) { setError('Report category not available'); return }
    setGenerating(true); setError(''); setResult(null)
    try {
      const res = await service({ ...params })
      setResult(res)
    } catch {
      setError('Failed to generate report. Please try again.')
    }
    setGenerating(false)
  }

  const handlePrint = () => {
    if (!printRef.current) return
    const win = window.open('', '_blank')
    if (!win) { alert('Pop-up blocked. Please allow pop-ups for printing.'); return }
    const style = document.querySelector('style[data-vite-generated]')?.innerHTML ?? ''
    const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map((l) => l.outerHTML).join('\n')
    const content = printRef.current.innerHTML
    win.document.write(`
      <!DOCTYPE html><html><head>
        <title>${reportTitle[category ?? ''] ?? 'REPORT'}</title>
        ${links}
        <style>
          ${style}
          body { margin: 0; padding: 15mm; font-family: 'Segoe UI', Arial, sans-serif; }
          @page { size: A4 portrait; margin: 15mm; }
          .no-print { display: none !important; }
          table { width: 100%; border-collapse: collapse; font-size: 10pt; }
          th { background: #1e40af !important; color: white !important; padding: 6px 8px; font-size: 8pt; text-align: left; white-space: nowrap; }
          td { padding: 4px 8px; border-bottom: 1px solid #e2e8f0; font-size: 9pt; }
          tr:nth-child(even) { background: #f8fafc; }
          thead { display: table-header-group; }
          tfoot { display: table-footer-group; }
          .report-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #1e40af; padding-bottom: 12px; }
          .report-header h1 { font-size: 18pt; color: #1e40af; margin: 0 0 4px; }
          .report-header p { margin: 2px 0; font-size: 9pt; color: #475569; }
          .report-title { text-align: center; margin: 16px 0; }
          .report-title h2 { font-size: 14pt; color: #1e40af; margin: 0; letter-spacing: 1px; }
          .report-meta { display: flex; justify-content: space-between; font-size: 8pt; color: #64748b; margin-bottom: 12px; padding: 6px 0; border-bottom: 1px solid #e2e8f0; }
          .filter-info { font-size: 8pt; color: #475569; margin-bottom: 12px; padding: 6px; background: #f8fafc; border: 1px solid #e2e8f0; }
          .filter-info strong { color: #1e40af; }
          .footer { margin-top: 20px; padding-top: 8px; border-top: 1px solid #1e40af; font-size: 8pt; color: #64748b; display: flex; justify-content: space-between; }
          .page-number { text-align: center; font-size: 8pt; color: #94a3b8; margin-top: 10px; }
        </style>
      </head><body>${content}</body></html>`)
    win.document.close()
    setTimeout(() => { win.print(); win.close() }, 500)
  }

  const handleExportExcel = () => {
    if (!result) return
    downloadExcel(columnKeys, result.rows, (reportTitle[category ?? ''] ?? 'report').toLowerCase().replace(/\s/g, '-'))
  }

  const handleExportCSV = () => {
    if (!result) return
    downloadCSV((reportTitle[category ?? ''] ?? 'report').toLowerCase().replace(/\s/g, '-') + '.csv', columnKeys, result.rows)
  }

  const handleRefresh = () => { handleGenerate() }

  const appliedFilters = Object.entries(params).filter(([, v]) => v != null && v !== '')

  const metaDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  const metaTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="space-y-5">
      <SectionHeader
        title={selectedCategory?.label ?? 'Generate Report'}
        description={categoryDescriptions[category ?? ''] ?? 'Configure filters and generate report'}
        backTo="/reports"
      />

      {error && (
        <div className="rounded border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>
      )}

      {/* ─── Filters Section ─────────────────────────────────────── */}
      <div className="rounded border border-slate-200 bg-white p-4 shadow-sm print:hidden">
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className={formLbl}>Date From</label>
            <input type="date" value={(params.date_from as string) ?? ''} onChange={(e) => setParams({ ...params, date_from: e.target.value || undefined })}
              className={formInp} />
          </div>
          <div>
            <label className={formLbl}>Date To</label>
            <input type="date" value={(params.date_to as string) ?? ''} onChange={(e) => setParams({ ...params, date_to: e.target.value || undefined })}
              className={formInp} />
          </div>
          <div>
            <label className={formLbl}>Ward</label>
            <input type="text" value={(params.ward as string) ?? ''} onChange={(e) => setParams({ ...params, ward: e.target.value || undefined })}
              placeholder="All wards" className={formInp} />
          </div>
          <div>
            <label className={formLbl}>Status</label>
            <select value={(params.status as string) ?? ''} onChange={(e) => setParams({ ...params, status: e.target.value || undefined })}
              className={`${formInp} cursor-pointer`}>
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="overdue">Overdue</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label className={formLbl}>Connection Type</label>
            <select value={(params.connection_type as string) ?? ''} onChange={(e) => setParams({ ...params, connection_type: e.target.value || undefined })}
              className={`${formInp} cursor-pointer`}>
              <option value="">All</option>
              <option value="domestic">Domestic</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
              <option value="institutional">Institutional</option>
            </select>
          </div>
          <div>
            <label className={formLbl}>Payment Method</label>
            <select value={(params.payment_method as string) ?? ''} onChange={(e) => setParams({ ...params, payment_method: e.target.value || undefined })}
              className={`${formInp} cursor-pointer`}>
              <option value="">All</option>
              <option value="cash">Cash</option>
              <option value="esewa">eSewa</option>
              <option value="khalti">Khalti</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generating…' : 'Generate Report'}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setParams({})}>
            Clear Filters
          </Button>
        </div>
      </div>

      {/* ─── Report Preview ──────────────────────────────────────── */}
      {result && (
        <>
          {/* Action bar (hidden during print) */}
          <div className="flex flex-wrap items-center justify-between print:hidden">
            <div className="flex items-center gap-2">
              <Button variant="primary" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4" /> Print
              </Button>
              <Button variant="secondary" size="sm" onClick={handleExportExcel}>
                <FileSpreadsheet className="h-4 w-4" /> Excel
              </Button>
              <Button variant="secondary" size="sm" onClick={handleExportCSV}>
                <Download className="h-4 w-4" /> CSV
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={generating}>
                <RefreshCw className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} /> Refresh
              </Button>
            </div>
          </div>

          {/* Print area */}
          <div ref={printRef} className="report-print-area">
            {/* ── Org Header ── */}
            <div className="report-header">
              <h1>Smart Water Management System</h1>
              <p>Water Supply &amp; Sanitation Office</p>
              <p>Kathmandu, Nepal | Phone: +977-1-4XXXXXX | Email: info@swms.gov.np</p>
              <p>www.swms.gov.np</p>
            </div>

            {/* ── Report Title ── */}
            <div className="report-title">
              <h2>{reportTitle[category ?? ''] ?? 'REPORT'}</h2>
            </div>

            {/* ── Meta ── */}
            <div className="report-meta">
              <span>Report ID: SWMS-RPT-{Date.now().toString(36).toUpperCase()}</span>
              <span>Generated: {metaDate} at {metaTime}</span>
              <span>Generated By: Admin User</span>
            </div>

            {/* ── Applied Filters ── */}
            {appliedFilters.length > 0 && (
              <div className="filter-info">
                <strong>Applied Filters: </strong>
                {appliedFilters.map(([k, v]) => (
                  <span key={k} style={{ marginRight: 12 }}>
                    {filterLabels[k] ?? k}: <strong>{String(v)}</strong>
                  </span>
                ))}
              </div>
            )}

            {/* ── Data Table ── */}
            <ReportTable columns={result.columns.map((c) => c.key)} rows={result.rows} />

            {/* ── Footer ── */}
            <div className="footer">
              <div>
                <strong>Total Records:</strong> {result.rows.length.toLocaleString()}<br />
                <strong>Generated By:</strong> Admin User<br />
                <strong>Approved By:</strong> System Administrator
              </div>
              <div className="text-right">
                Generated from Smart Water Management System (SWMS)<br />
                Page 1 of 1
              </div>
            </div>
          </div>
        </>
      )}

      {/* No data state */}
      {!result && !generating && !error && (
        <div className="flex h-[200px] items-center justify-center rounded border border-dashed border-slate-200 bg-slate-50">
          <div className="text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm text-slate-400">Select filters and click Generate Report</p>
          </div>
        </div>
      )}
    </div>
  )
}
