import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import { ArrowDown, ArrowUp, RotateCcw, Download, Calendar, X, Eye, Printer, FileText, Loader2 } from 'lucide-react'
import {
  FilterPanel, FilterPanelSelect, Panel, SectionHeader, TableFooter,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { StatCard, StatusBadge } from '@/components/shared'
import { fetchTransactions, fetchItemStats, type InventoryStats } from '../services/inventoryService'
import type { InventoryTransaction } from '@/types'

export default function TransactionHistoryPage() {
  const navigate = useNavigate()
  const t = useT()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const [stats, setStats] = useState<InventoryStats | null>(null)
  const statsLoaded = useRef(false)
  const [drawerRecord, setDrawerRecord] = useState<InventoryTransaction | null>(null)
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [paginator, setPaginator] = useState({ total: 0, last_page: 1, from: 0, to: 0 })

  const loadStats = useCallback(async () => {
    try {
      const s = await fetchItemStats()
      setStats(s)
      statsLoaded.current = true
    } catch {}
  }, [])

  useEffect(() => {
    if (!statsLoaded.current) loadStats()
  }, [loadStats])

  const load = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const params: Record<string, unknown> = { page: p, per_page: 20 }
      if (search) params.search = search
      if (typeFilter) params.type = typeFilter
      if (dateFrom) params.date_from = dateFrom
      if (dateTo) params.date_to = dateTo
      const res = await fetchTransactions(params)
      setTransactions(res.data)
      setPaginator({ total: res.total, last_page: res.last_page, from: res.from, to: res.to })
    } catch { setTransactions([]) }
    setLoading(false)
  }, [search, typeFilter, dateFrom, dateTo])

  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => { setPage(1); load(1) }, 300)
    return () => clearTimeout(searchTimer.current)
  }, [search, typeFilter, dateFrom, dateTo, load])

  useEffect(() => { load(page) }, [page])

  const setSearchAndReset = (v: string) => { setSearch(v); setPage(1) }
  const setTypeAndReset = (v: string) => { setTypeFilter(v); setPage(1) }

  const resetFilters = () => {
    setSearch('')
    setTypeFilter('')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const typeBadge = (type: string) => {
    const map: Record<string, string> = { stock_in: 'stock_in', stock_out: 'stock_out', adjustment: 'adjustment' }
    return <StatusBadge status={map[type] ?? type} />
  }

  const typeLabel = (type: string) => {
    const map: Record<string, string> = { stock_in: 'Stock In', stock_out: 'Stock Out', adjustment: 'Adjustment' }
    return map[type] ?? type
  }

  const s = stats ?? {} as InventoryStats
  const totalTransactions = paginator.total

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t('transactionHistory')}
        description={t('transactionHistory')}
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label={t('transactionHistory')} value={totalTransactions.toLocaleString()} icon={RotateCcw} variant="blue" status={t('allTime')} />
        <StatCard label={t('stockIn')} value={(s.total_stock_items ?? 0).toLocaleString()} icon={ArrowDown} variant="emerald" status={t('received')} />
        <StatCard label={t('stockOut')} value={(s.issued_assets ?? 0).toString()} icon={ArrowUp} variant="rose" status={t('issued')} />
        <StatCard label={t('lowStock')} value={(s.low_stock_items ?? 0).toString()} icon={Calendar} variant="amber" status={t('needsAttention')} />
      </div>

      <FilterPanel
        title={t('search') + ' ' + t('transactionHistory')}
        searchValue={search}
        onSearchChange={(v) => setSearchAndReset(v)}
        searchPlaceholder={t('searchInventory')}
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect
              label={t('transactionType')}
              value={typeFilter}
              onChange={setTypeAndReset}
              options={[
                { value: '', label: t('allTypes') },
                { value: 'stock_in', label: t('stockIn') },
                { value: 'stock_out', label: t('stockOut') },
                { value: 'adjustment', label: t('adjustment') },
              ]}
            />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('dateRange')}</span>
              <div className="flex items-center gap-1">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                <span className="text-xs text-slate-400">{t('to')}</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
            </div>
          </>
        }
      />

      <Panel
        title={t('transactionHistory')}
        description={t('transactionHistory')}
        footer={
          paginator.total > 0 && (
            <TableFooter
              from={paginator.from} to={paginator.to} total={paginator.total}
              page={page} pages={paginator.last_page} onPageChange={setPage}
            />
          )
        }
      >
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('transactionDate')}</th>
                <th>{t('transactionType')}</th>
                <th>{t('referenceNumber')}</th>
                <th>{t('itemName')}</th>
                <th>{t('category')}</th>
                <th>{t('quantity')}</th>
                <th>{t('unit')}</th>
                <th>{t('totalCost')}</th>
                <th>{t('location')}</th>
                <th>{t('employeeName')}</th>
                <th>{t('remarks')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={12} className="py-16 text-center text-sm text-slate-500"><Loader2 className="inline h-5 w-5 animate-spin mr-2" />{t('loading')}...</td></tr>
              ) : transactions.map((tx) => (
                <tr key={tx.id} className="transition hover:bg-slate-50">
                  <td className="text-xs text-slate-500 whitespace-nowrap">{tx.created_at ? new Date(tx.created_at).toLocaleString() : '-'}</td>
                  <td>{typeBadge(tx.type)}</td>
                  <td><span className="font-mono text-xs font-medium text-slate-800">{tx.transaction_number}</span></td>
                  <td className="text-sm font-medium text-slate-900">{tx.item?.name ?? `Item #${tx.id}`}</td>
                  <td className="text-sm text-slate-600">{tx.item?.category ?? '-'}</td>
                  <td className={`font-semibold ${tx.type === 'stock_in' ? 'text-emerald-600' : 'text-rose-600'}`}>{tx.type === 'stock_in' ? '+' : ''}{tx.quantity}</td>
                  <td className="text-sm text-slate-600">{tx.item?.unit ?? '-'}</td>
                  <td className="font-semibold text-slate-800">{t('currencyRs')} {tx.total_cost.toLocaleString()}</td>
                  <td className="text-sm text-slate-600">{tx.location ?? '-'}</td>
                  <td className="text-sm text-slate-600">{tx.performed_by_name ?? '-'}</td>
                  <td className="text-sm text-slate-500 max-w-[150px] truncate">{tx.remarks ?? '-'}</td>
                  <td>
                    <button type="button" onClick={() => setDrawerRecord(tx)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">
                      <Eye className="h-3.5 w-3.5" /> {t('view')}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && transactions.length === 0 && (
                <tr><td colSpan={12} className="py-16 text-center text-sm text-slate-500">{t('noTransactionsFound')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {drawerRecord && (
        <TransactionDrawer
          record={drawerRecord}
          onClose={() => setDrawerRecord(null)}
          onPrint={() => {
            const w = window.open('', '_blank', 'width=500,height=500')
            if (!w) return
            const t = drawerRecord
            w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Transaction #${t.transaction_number}</title>
              <style>body{font-family:sans-serif;padding:20px;font-size:13px;}
              h2{text-align:center;margin-bottom:4px;}
              table{width:100%;border-collapse:collapse;margin-top:12px;}
              th,td{border:1px solid #ddd;padding:6px 8px;text-align:left;}
              th{background:#f5f5f5;}
              .footer{text-align:center;margin-top:20px;font-size:11px;color:#999;}
              @media print{body{padding:10px;}}</style></head><body>
              <h2>Transaction Detail</h2>
              <table><tr><th>Reference</th><td>${t.transaction_number}</td></tr>
              <tr><th>Type</th><td>${typeLabel(t.type)}</td></tr>
              <tr><th>Date</th><td>${t.created_at ? new Date(t.created_at).toLocaleString() : '-'}</td></tr>
              <tr><th>Item</th><td>${t.item?.name ?? '-'}</td></tr>
              <tr><th>Category</th><td>${t.item?.category ?? '-'}</td></tr>
              <tr><th>Quantity</th><td>${t.quantity}</td></tr>
              <tr><th>Unit Cost</th><td>Rs. ${t.unit_cost.toLocaleString()}</td></tr>
              <tr><th>Total Cost</th><td>Rs. ${t.total_cost.toLocaleString()}</td></tr>
              ${t.supplier ? `<tr><th>Supplier</th><td>${t.supplier}</td></tr>` : ''}
              ${t.requested_by ? `<tr><th>Requested By</th><td>${t.requested_by}</td></tr>` : ''}
              ${t.work_order_number ? `<tr><th>Work Order</th><td>${t.work_order_number}</td></tr>` : ''}
              ${t.department ? `<tr><th>Department</th><td>${t.department}</td></tr>` : ''}
              ${t.location ? `<tr><th>Location</th><td>${t.location}</td></tr>` : ''}
              ${t.remarks ? `<tr><th>Remarks</th><td>${t.remarks}</td></tr>` : ''}
              </table>
              <div class="footer">SWMS Inventory Module — System Generated Report</div>
              </body></html>`)
            w.document.close()
            setTimeout(() => { w.focus(); w.print() }, 300)
          }}
        />
      )}
    </div>
  )
}

function TransactionDrawer({
  record,
  onClose,
  onPrint,
}: {
  record: InventoryTransaction
  onClose: () => void
  onPrint?: () => void
}) {
  const t = useT()
  const typeLabel = (type: string) => {
    const map: Record<string, string> = { stock_in: 'Stock In', stock_out: 'Stock Out', adjustment: 'Adjustment' }
    return map[type] ?? type
  }
  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">{t('transactionHistory')} {t('details')}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{record.transaction_number}</p>
          </div>
          <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-blue-600">{t('transactionHistory')} {t('information')}</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">{t('referenceNumber')}</span><span className="font-mono font-medium text-slate-800">{record.transaction_number}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('transactionType')}</span><StatusBadge status={record.type} /></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('transactionDate')}</span><span className="font-medium text-slate-800">{record.created_at ? new Date(record.created_at).toLocaleString() : '-'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('employeeName')}</span><span className="font-medium text-slate-800">{record.performed_by_name ?? '-'}</span></div>
            </div>
          </section>
          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-600">{t('itemName')} {t('details')}</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">{t('itemName')}</span><span className="font-medium text-slate-800">{record.item?.name ?? '-'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('category')}</span><span className="font-medium text-slate-800">{record.item?.category ?? '-'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('quantity')}</span><span className="font-semibold text-slate-800">{record.quantity}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('unitCost')}</span><span className="font-medium text-slate-800">Rs. {record.unit_cost.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('totalCost')}</span><span className="font-bold text-slate-900">Rs. {record.total_cost.toLocaleString()}</span></div>
            </div>
          </section>
          <hr className="border-slate-100" />

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">{t('information')}</h3>
            <div className="space-y-2.5 text-sm">
              {record.type === 'stock_in' && (
                <div className="flex justify-between"><span className="text-slate-400">{t('supplier')}</span><span className="font-medium text-slate-800">{record.supplier ?? '-'}</span></div>
              )}
              {record.type === 'stock_out' && (
                <>
                  <div className="flex justify-between"><span className="text-slate-400">{t('department')}</span><span className="font-medium text-slate-800">{record.department ?? '-'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">{t('requestedBy')}</span><span className="font-medium text-slate-800">{record.requested_by ?? '-'}</span></div>
                </>
              )}
              <div className="flex justify-between"><span className="text-slate-400">{t('workOrderNumber')}</span><span className="font-medium text-slate-800">{record.work_order_number ?? '-'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">{t('location')}</span><span className="font-medium text-slate-800">{record.location ?? '-'}</span></div>
              {record.remarks && (
                <div className="pt-2">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">{t('remarks')}</span>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">{record.remarks}</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          <div className="flex gap-3">
            <button type="button" onClick={onPrint}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              <Printer className="h-4 w-4" /> {t('print')}
            </button>
            <button type="button" onClick={onPrint}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
              <FileText className="h-4 w-4" /> {t('exportPdf')}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
