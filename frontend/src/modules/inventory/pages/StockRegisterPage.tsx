import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Download, Package, Plus, TrendingDown, Upload, Warehouse, Loader2, X, CheckCircle2 } from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
  formInp,
  formLbl,
  formGrid,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable, LocationFilter, StatCard, StatusBadge } from '@/components/shared'
import { usePageData } from '@/hooks/usePageData'
import { fetchItems, fetchItemStats, fetchCategories, deleteItem, createItem, type InventoryStats } from '../services/inventoryService'
import type { InventoryItem } from '@/types'

interface PageData {
  items: InventoryItem[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

const PER_PAGE = 15
const CATEGORIES = ['Pipe', 'Valve', 'Meter', 'Fitting', 'Consumable', 'Equipment', 'Tools', 'Office Supplies']
const UNITS = ['pcs', 'mtr', 'roll', 'kg', 'set', 'box', 'pack']
const req = <span className="text-rose-500"> *</span>

export default function StockRegisterPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [location, setLocation] = useState({ province_id: null as number | null, district_id: null as number | null, palika_id: null as number | null, ward_id: null as number | null })
  const [page, setPage] = useState(1)
  const [stats, setStats] = useState<InventoryStats | null>(null)
  const [categoryOptions, setCategoryOptions] = useState<string[]>(CATEGORIES)
  const statsLoaded = useRef(false)

  const loadStats = useCallback(async () => {
    try {
      const s = await fetchItemStats()
      setStats(s)
      statsLoaded.current = true
    } catch {}
  }, [])

  useEffect(() => {
    if (!statsLoaded.current) loadStats()
    fetchCategories().then((cats) => { if (cats.length) setCategoryOptions(cats) }).catch(() => {})
  }, [loadStats])

  const cacheKey = `inventory:${search}:${category}:${status}:${JSON.stringify(location)}:${page}`

  const { data, loading, refresh } = usePageData<PageData>(cacheKey, async () => {
    const params: Record<string, unknown> = { page, per_page: PER_PAGE }
    if (search) params.search = search
    if (category) params.category = category
    if (status) params.stock_status = status.toLowerCase().replace(/\s+/g, '_')
    if (location.province_id) params.province_id = location.province_id
    if (location.district_id) params.district_id = location.district_id
    if (location.palika_id) params.palika_id = location.palika_id
    if (location.ward_id) params.ward_id = location.ward_id

    const res = await fetchItems(params)
    return {
      items: res.data,
      current_page: res.current_page,
      last_page: res.last_page,
      per_page: res.per_page,
      total: res.total,
      from: res.from,
      to: res.to,
    }
  })

  const setSearchAndReset = (v: string) => { setSearch(v); setPage(1) }
  const setCategoryAndReset = (v: string) => { setCategory(v === 'All Category' ? '' : v); setPage(1) }
  const setStatusAndReset = (v: string) => { setStatus(v === 'All Status' ? '' : v); setPage(1) }
  const setLocationAndReset = (v: typeof location) => { setLocation(v); setPage(1) }

  const resetFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
    setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null })
    setPage(1)
  }

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    try {
      await deleteItem(id)
      refresh()
      loadStats()
    } catch { alert('Failed to delete item') }
  }

  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', category: '', unit: '', unit_price: '', min_quantity: '10', supplier: '', stock_location: '', description: '' })
  const [adding, setAdding] = useState(false)

  const resetAddForm = () => setAddForm({ name: '', category: '', unit: '', unit_price: '', min_quantity: '10', supplier: '', stock_location: '', description: '' })

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.name || !addForm.category || !addForm.unit || !addForm.unit_price) return
    setAdding(true)
    try {
      await createItem({
        name: addForm.name,
        category: addForm.category,
        unit: addForm.unit,
        unit_price: Number(addForm.unit_price),
        min_quantity: Number(addForm.min_quantity) || 0,
        supplier: addForm.supplier || undefined,
        stock_location: addForm.stock_location || undefined,
        description: addForm.description || undefined,
      })
      resetAddForm()
      setShowAddModal(false)
      refresh()
      loadStats()
    } catch { alert('Failed to create item') }
    setAdding(false)
  }

  const items = data?.items ?? []
  const totalPages = data?.last_page ?? 0
  const s = stats ?? {} as InventoryStats

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Stock Register"
        description="Monitor stock levels, track inventory items, and manage reorders."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => { resetAddForm(); setShowAddModal(true) }}>
              <Plus className="h-4 w-4" /> Add Item
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/inventory/stock-in')}>
              <Download className="h-4 w-4" /> Stock In
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/inventory/stock-out')}>
              <Upload className="h-4 w-4" /> Stock Out
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total Stock Items" value={(s.total_stock_items ?? 0).toLocaleString()} icon={Package} variant="blue" status="In Stock" />
        <StatCard label="Low Stock Items" value={(s.low_stock_items ?? 0).toString()} icon={AlertTriangle} variant="rose" status="Critical" />
        <StatCard label="Stock Value" value={`Rs. ${(s.stock_value ?? 0).toLocaleString()}`} icon={Warehouse} variant="emerald" status="Assets" />
        <StatCard label="Issued Assets" value={(s.issued_assets ?? 0).toString()} icon={Upload} variant="purple" status="Deployed" />
        <StatCard label="Reorder Requests" value={(s.reorder_requests ?? 0).toString()} icon={TrendingDown} variant="amber" status="Pending" />
      </div>

      <FilterPanel
        title="Search Inventory"
        searchValue={search}
        onSearchChange={setSearchAndReset}
        searchPlaceholder="Search by item name, code, supplier, or location..."
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect label="Category" value={category || 'All Category'} onChange={setCategoryAndReset}
              options={['All Category', ...categoryOptions]} />
            <FilterPanelSelect label="Stock Status" value={status || 'All Status'} onChange={setStatusAndReset}
              options={['All Status', 'In Stock', 'Low Stock', 'Out Of Stock']} />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Location</span>
              <LocationFilter value={location} onChange={setLocationAndReset} />
            </div>
          </>
        }
      />

      <Panel
        title="Stock Register"
        description="Track parts, materials, meters, and consumables."
        footer={
          data && data.total > 0 ? (
            <TableFooter
              from={data.from} to={data.to} total={data.total}
              page={page} pages={totalPages} onPageChange={setPage}
            />
          ) : null
        }
      >
        <DataTable<InventoryItem>
          loading={loading && !data}
          data={items}
          keyField="id"
          columns={[
            { key: 'item_code', header: 'Item ID', render: (row) => row.item_code ?? `INV-${row.id}` },
            { key: 'name', header: 'Item Name' },
            { key: 'category', header: 'Category' },
            { key: 'unit', header: 'Unit' },
            { key: 'quantity', header: 'Available Qty', render: (row) => <span className="font-semibold text-slate-900">{row.quantity}</span> },
            { key: 'unit_price', header: 'Unit Cost', render: (row) => `Rs. ${(row.unit_price ?? 0).toLocaleString()}` },
            { key: 'total_cost', header: 'Total Value', render: (row) => `Rs. ${((row.quantity ?? 0) * (row.unit_price ?? 0)).toLocaleString()}` },
            { key: 'stock_location', header: 'Stock Location', render: (row) => row.stock_location ?? '-' },
            { key: 'stock_status', header: 'Stock Status', render: (row) => <StatusBadge status={row.stock_status ?? (row.quantity <= 0 ? 'out_of_stock' : row.quantity <= (row.min_quantity ?? 0) ? 'low_stock' : 'in_stock')} /> },
            { key: 'description', header: 'Remarks', render: (row) => row.description ?? '-' },
            {
              key: 'action', header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.name}
                  onView={() => navigate(`/inventory/${row.id}`)}
                  onEdit={() => navigate(`/inventory/${row.id}/edit`)}
                  onDelete={() => handleDelete(row.id, row.name)}
                />
              ),
            },
          ]}
        />
      </Panel>

      {showAddModal && (
        <>
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Add Inventory Item</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Create a new master item for Stock In / Out</p>
                </div>
                <button type="button" onClick={() => setShowAddModal(false)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleAddItem} className="px-5 py-4 space-y-4 max-h-[65vh] overflow-y-auto">
                <div className={formGrid}>
                  <div className="md:col-span-2">
                    <label className={formLbl}>Item Name{req}</label>
                    <input required value={addForm.name} onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. 15mm PPR Pipe" className={formInp} />
                  </div>
                  <div>
                    <label className={formLbl}>Category{req}</label>
                    <input required value={addForm.category} onChange={(e) => setAddForm((p) => ({ ...p, category: e.target.value }))} list="cat-suggestions" placeholder="Type or pick existing..." className={formInp} />
                    <datalist id="cat-suggestions">
                      {categoryOptions.map((c) => <option key={c} value={c} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className={formLbl}>Unit{req}</label>
                    <select required value={addForm.unit} onChange={(e) => setAddForm((p) => ({ ...p, unit: e.target.value }))} className={formInp} style={{ cursor: 'pointer' }}>
                      <option value="">Select</option>
                      {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={formLbl}>Unit Price (Rs.){req}</label>
                    <input required type="number" min="0" step="0.01" value={addForm.unit_price} onChange={(e) => setAddForm((p) => ({ ...p, unit_price: e.target.value }))} placeholder="e.g. 850" className={formInp} />
                  </div>
                  <div>
                    <label className={formLbl}>Min Quantity</label>
                    <input type="number" min="0" value={addForm.min_quantity} onChange={(e) => setAddForm((p) => ({ ...p, min_quantity: e.target.value }))} placeholder="e.g. 10" className={formInp} />
                  </div>
                  <div>
                    <label className={formLbl}>Supplier</label>
                    <input value={addForm.supplier} onChange={(e) => setAddForm((p) => ({ ...p, supplier: e.target.value }))} placeholder="e.g. Nepal Pipes" className={formInp} />
                  </div>
                  <div>
                    <label className={formLbl}>Stock Location</label>
                    <input value={addForm.stock_location} onChange={(e) => setAddForm((p) => ({ ...p, stock_location: e.target.value }))} placeholder="e.g. Rack A-2" className={formInp} />
                  </div>
                </div>
                <div>
                  <label className={formLbl}>Description / Remarks</label>
                  <textarea value={addForm.description} onChange={(e) => setAddForm((p) => ({ ...p, description: e.target.value }))} placeholder="Optional notes about this item" rows={2} className={`${formInp} resize-none`} />
                </div>
                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button>
                  <button type="submit" disabled={adding}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60">
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Save Item
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
