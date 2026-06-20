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
import { DataTable, StatCard, StatusBadge } from '@/components/shared'
import { usePageData } from '@/hooks/usePageData'
import { fetchItems, fetchItemStats, fetchCategories, deleteItem, createItem, updateItem, clearCache as clearInventoryCache, type InventoryStats } from '../services/inventoryService'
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

interface FormState {
  name: string; category: string; unit: string; unit_price: string
  min_quantity: string; supplier: string; stock_location: string; description: string
  photo: File | string | null
}

const PER_PAGE = 15
const CATEGORIES = ['Pipe', 'Valve', 'Meter', 'Fitting', 'Consumable', 'Equipment', 'Tools', 'Office Supplies']
const UNITS = ['pcs', 'mtr', 'roll', 'kg', 'set', 'box', 'pack']
const req = <span className="text-rose-500"> *</span>
const emptyForm = (): FormState => ({ name: '', category: '', unit: '', unit_price: '', min_quantity: '10', supplier: '', stock_location: '', description: '', photo: null })

export default function StockRegisterPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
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

  const cacheKey = `inventory:${search}:${category}:${status}:${page}`

  const { data, loading, refresh } = usePageData<PageData>(cacheKey, async () => {
    const params: Record<string, unknown> = { page, per_page: PER_PAGE }
    if (search) params.search = search
    if (category) params.category = category
    if (status) params.stock_status = status.toLowerCase().replace(/\s+/g, '_')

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

  const resetFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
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

  // ── Add Item modal ─────────────────────────────────────────────────────────────
  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState<FormState>(emptyForm())
  const [adding, setAdding] = useState(false)

  const resetAddForm = () => setAddForm(emptyForm())

  const toPayload = (form: FormState) => {
    if (form.photo instanceof File) {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('category', form.category)
      fd.append('unit', form.unit)
      fd.append('quantity', '0')
      fd.append('unit_price', form.unit_price)
      fd.append('min_quantity', String(Number(form.min_quantity) || 0))
      if (form.supplier) fd.append('supplier', form.supplier)
      if (form.stock_location) fd.append('stock_location', form.stock_location)
      if (form.description) fd.append('description', form.description)
      fd.append('photo', form.photo)
      return fd
    }
    return {
      name: form.name,
      category: form.category,
      unit: form.unit,
      quantity: 0,
      unit_price: Number(form.unit_price),
      min_quantity: Number(form.min_quantity) || 0,
      supplier: form.supplier || undefined,
      stock_location: form.stock_location || undefined,
      description: form.description || undefined,
    }
  }

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.name || !addForm.category || !addForm.unit || !addForm.unit_price) return
    setAdding(true)
    try {
      await createItem(toPayload(addForm) as Partial<InventoryItem>)
      clearInventoryCache()
      resetAddForm()
      setShowAddModal(false)
      refresh()
      loadStats()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]>; exception?: string } }; message?: string }
      const data = axiosErr.response?.data
      const all = data?.errors ? Object.values(data.errors).flat().join('\n') : (data?.message ?? axiosErr.message ?? 'Failed to create item')
      alert(all)
    }
    setAdding(false)
  }

  // ── Edit Item modal ────────────────────────────────────────────────────────────
  const [showEditModal, setShowEditModal] = useState(false)
  const [editItem, setEditItem] = useState<InventoryItem | null>(null)
  const [editForm, setEditForm] = useState<FormState>(emptyForm())
  const [editing, setEditing] = useState(false)

  const openEdit = (item: InventoryItem) => {
    setEditItem(item)
    setEditForm({
      name: item.name, category: item.category, unit: item.unit,
      unit_price: item.unit_price.toString(), min_quantity: (item.min_quantity ?? 0).toString(),
      supplier: item.supplier ?? '', stock_location: item.stock_location ?? '',
      description: item.description ?? '', photo: item.photo ?? null,
    })
    setShowEditModal(true)
  }

  const handleEditItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editItem) return
    setEditing(true)
    try {
      const payload = toPayload(editForm)
      if (payload instanceof FormData) {
        payload.append('quantity', String(editItem.quantity))
      } else {
        (payload as Record<string, unknown>).quantity = editItem.quantity
      }
      await updateItem(editItem.id, payload as Partial<InventoryItem> | FormData)
      clearInventoryCache()
      setShowEditModal(false)
      setEditItem(null)
      refresh()
      loadStats()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
      const data = axiosErr.response?.data
      const all = data?.errors ? Object.values(data.errors).flat().join('\n') : (data?.message ?? axiosErr.message ?? 'Failed to update item')
      alert(all)
    }
    setEditing(false)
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
            { key: 'photo', header: 'Photo', render: (row) => row.photo ? <img src={row.photo} alt="" className="h-9 w-9 rounded-lg border border-slate-200 object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} /> : <div className="h-9 w-9 rounded-lg bg-slate-100" /> },
            { key: 'item_code', header: 'Item ID', render: (row) => row.item_code ?? `INV-${row.id}` },
            { key: 'name', header: 'Item Name' },
            { key: 'category', header: 'Category' },
            { key: 'unit', header: 'Unit' },
            { key: 'quantity', header: 'Available Qty', render: (row) => <span className="font-semibold text-slate-900">{row.quantity}</span> },
            { key: 'unit_price', header: 'Unit Cost', render: (row) => `Rs. ${(row.unit_price ?? 0).toLocaleString()}` },
            { key: 'total_cost', header: 'Total Value', render: (row) => `Rs. ${((row.quantity ?? 0) * (row.unit_price ?? 0)).toLocaleString()}` },

            { key: 'stock_status', header: 'Stock Status', render: (row) => <StatusBadge status={row.stock_status ?? (row.quantity <= 0 ? 'out_of_stock' : row.quantity <= (row.min_quantity ?? 0) ? 'low_stock' : 'in_stock')} /> },
            {
              key: 'action', header: 'Action',
              render: (row) => (
                <RowActions
                  label={row.name}
                  onEdit={() => openEdit(row)}
                  onDelete={() => handleDelete(row.id, row.name)}
                />
              ),
            },
          ]}
        />
      </Panel>

      {/* ── Add Item Modal ── */}
      {showAddModal && (
        <ModalOverlay onClose={() => setShowAddModal(false)}>
          <ModalHeader title="Add Inventory Item" subtitle="Create a new master item for Stock In / Out" onClose={() => setShowAddModal(false)} />
          <ModalBody onSubmit={handleAddItem}>
            <ModalFields form={addForm} setForm={setAddForm} categoryOptions={categoryOptions} />
            <ModalFooter loading={adding} label="Save Item" onCancel={() => setShowAddModal(false)} />
          </ModalBody>
        </ModalOverlay>
      )}

      {/* ── Edit Item Modal ── */}
      {showEditModal && editItem && (
        <ModalOverlay onClose={() => setShowEditModal(false)}>
          <ModalHeader title={`Edit: ${editItem.name}`} subtitle={editItem.item_code} onClose={() => setShowEditModal(false)} />
          <ModalBody onSubmit={handleEditItem}>
            <ModalFields form={editForm} setForm={setEditForm} categoryOptions={categoryOptions} />
            <ModalFooter loading={editing} label="Update Item" onCancel={() => setShowEditModal(false)} />
          </ModalBody>
        </ModalOverlay>
      )}
    </div>
  )
}

// ── Shared Modal components ─────────────────────────────────────────────────────

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20">
          {children}
        </div>
      </div>
    </>
  )
}

function ModalHeader({ title, subtitle, onClose }: { title: string; subtitle?: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <button type="button" onClick={onClose} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

function ModalBody({ children, onSubmit }: { children: React.ReactNode; onSubmit: (e: React.FormEvent) => void }) {
  return (
    <form onSubmit={onSubmit} className="px-5 py-4 space-y-4 max-h-[65vh] overflow-y-auto">
      {children}
    </form>
  )
}

function ModalFooter({ loading, label, onCancel }: { loading: boolean; label: string; onCancel: () => void }) {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
      <button type="button" onClick={onCancel} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</button>
      <button type="submit" disabled={loading}
        className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {label}
      </button>
    </div>
  )
}

function ModalFields({ form, setForm, categoryOptions }: { form: FormState; setForm: (v: FormState | ((prev: FormState) => FormState)) => void; categoryOptions: string[] }) {
  const upd = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }))
  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, photo: e.target.files?.[0] ?? p.photo }))

  return (
    <>
      <div className={formGrid}>
        <div className="md:col-span-2">
          <label className={formLbl}>Item Name{req}</label>
          <input required value={form.name} onChange={upd('name')} placeholder="e.g. 15mm PPR Pipe" className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Category{req}</label>
          <input required value={form.category} onChange={upd('category')} list="cat-suggestions" placeholder="Type or pick existing..." className={formInp} />
          <datalist id="cat-suggestions">
            {categoryOptions.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <label className={formLbl}>Unit{req}</label>
          <select required value={form.unit} onChange={upd('unit')} className={formInp} style={{ cursor: 'pointer' }}>
            <option value="">Select</option>
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label className={formLbl}>Unit Price (Rs.){req}</label>
          <input required type="number" min="0" step="0.01" value={form.unit_price} onChange={upd('unit_price')} placeholder="e.g. 850" className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Min Quantity</label>
          <input type="number" min="0" value={form.min_quantity} onChange={upd('min_quantity')} placeholder="e.g. 10" className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Supplier</label>
          <input value={form.supplier} onChange={upd('supplier')} placeholder="e.g. Nepal Pipes" className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Stock Location (Rack/Bin)</label>
          <input value={form.stock_location} onChange={upd('stock_location')} placeholder="e.g. Rack A-2" className={formInp} />
        </div>
        <div>
          <label className={formLbl}>Photo</label>
          <input type="file" accept="image/jpeg,image/png,image/jpg,image/gif,image/webp" onChange={handlePhoto}
            className="block w-full text-sm text-slate-500 file:mr-3 file:h-9 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
          {form.photo && typeof form.photo === 'string' && (
            <img src={form.photo} alt="Preview" className="mt-2 h-16 w-16 rounded-lg border border-slate-200 object-cover" />
          )}
        </div>
      </div>

      <div>
        <label className={formLbl}>Description / Remarks</label>
        <textarea value={form.description} onChange={upd('description')} placeholder="Optional notes about this item" rows={2} className={`${formInp} resize-none`} />
      </div>
    </>
  )
}
