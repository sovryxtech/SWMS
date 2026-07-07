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
import { useT } from '@/i18n'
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
}

const PER_PAGE = 15
const CATEGORIES = ['Pipe', 'Valve', 'Meter', 'Fitting', 'Consumable', 'Equipment', 'Tools', 'Office Supplies']
const UNITS = ['pcs', 'mtr', 'roll', 'kg', 'set', 'box', 'pack']
const req = <span className="text-rose-500"> *</span>
const emptyForm = (): FormState => ({ name: '', category: '', unit: '', unit_price: '', min_quantity: '10', supplier: '', stock_location: '', description: '' })

export default function StockRegisterPage() {
  const t = useT()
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
  const setCategoryAndReset = (v: string) => { setCategory(v === t('allCategories') ? '' : v); setPage(1) }
  const setStatusAndReset = (v: string) => { setStatus(v === t('allStatus') ? '' : v); setPage(1) }

  const resetFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
    setPage(1)
  }

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(t('confirmDelete'))) return
    try {
      await deleteItem(id)
      await Promise.all([refresh(), loadStats()])
    } catch { alert(t('failedToDelete')) }
  }

  // ── Add Item modal ─────────────────────────────────────────────────────────────
  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState<FormState>(emptyForm())
  const [adding, setAdding] = useState(false)

  const resetAddForm = () => setAddForm(emptyForm())

  const toPayload = (form: FormState) => {
    const fd = new FormData()
    fd.append('name', form.name)
    fd.append('category', form.category)
    fd.append('unit', form.unit)
    fd.append('unit_price', form.unit_price)
    fd.append('min_quantity', String(Number(form.min_quantity) || 0))
    if (form.supplier) fd.append('supplier', form.supplier)
    if (form.stock_location) fd.append('stock_location', form.stock_location)
    if (form.description) fd.append('description', form.description)
    return fd
  }

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addForm.name || !addForm.category || !addForm.unit || !addForm.unit_price) return
    setAdding(true)
    try {
      const payload = toPayload(addForm)
      payload.append('quantity', '0')
      await createItem(payload)
      clearInventoryCache()
      resetAddForm()
      setShowAddModal(false)
      await Promise.all([refresh(), loadStats()])
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]>; exception?: string } }; message?: string }
      const data = axiosErr.response?.data
      const all = data?.errors ? Object.values(data.errors).flat().join('\n') : (data?.message ?? axiosErr.message ?? t('failedToCreateItem'))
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
      description: item.description ?? '',
    })
    setShowEditModal(true)
  }

  const handleEditItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editItem) return
    setEditing(true)
    try {
      const payload = toPayload(editForm)
      payload.append('quantity', String(editItem.quantity))
      await updateItem(editItem.id, payload)
      clearInventoryCache()
      setShowEditModal(false)
      setEditItem(null)
      await Promise.all([refresh(), loadStats()])
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }
      const data = axiosErr.response?.data
      const all = data?.errors ? Object.values(data.errors).flat().join('\n') : (data?.message ?? axiosErr.message ?? t('failedToUpdate'))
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
        title={t('stockRegister')}
        description={t('monitorStockLevels')}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => { resetAddForm(); setShowAddModal(true) }}>
              <Plus className="h-4 w-4" /> {t('addItem')}
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/inventory/stock-in')}>
              <Download className="h-4 w-4" /> {t('stockIn')}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/inventory/stock-out')}>
              <Upload className="h-4 w-4" /> {t('stockOut')}
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label={t('inventory')} value={(s.total_stock_items ?? 0).toLocaleString()} icon={Package} variant="blue" status={t('inStock')} />
        <StatCard label={t('lowStock')} value={(s.low_stock_items ?? 0).toString()} icon={AlertTriangle} variant="rose" status={t('critical')} />
        <StatCard label={t('stockValue')} value={`${t('currencyRs')} ${(s.stock_value ?? 0).toLocaleString()}`} icon={Warehouse} variant="emerald" status={t('assets')} />
        <StatCard label={t('issuedAssets')} value={(s.issued_assets ?? 0).toString()} icon={Upload} variant="purple" status={t('issued')} />
        <StatCard label={t('reorderRequests')} value={(s.reorder_requests ?? 0).toString()} icon={TrendingDown} variant="amber" status={t('pending')} />
      </div>

      <FilterPanel
        title={t('searchInventory')}
        searchValue={search}
        onSearchChange={setSearchAndReset}
        searchPlaceholder={t('searchInventoryPlaceholder')}
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect label={t('category')} value={category || t('allCategories')} onChange={setCategoryAndReset}
              options={[t('allCategories'), ...categoryOptions]} />
            <FilterPanelSelect label={t('stockStatus')} value={status || t('allStatus')} onChange={setStatusAndReset}
              options={[t('allStatus'), t('inStock'), t('lowStock'), t('outOfStock')]} />
          </>
        }
      />

      <Panel
        title={t('stockRegister')}
        description={t('trackPartsMaterials')}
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
            { key: 'item_code', header: t('itemId'), render: (row) => row.item_code ?? `INV-${row.id}` },
            { key: 'name', header: t('itemName') },
            { key: 'category', header: t('category') },
            { key: 'unit', header: t('unit') },
            { key: 'quantity', header: t('quantity'), render: (row) => <span className="font-semibold text-slate-900">{row.quantity}</span> },
            { key: 'unit_price', header: t('unitCost'), render: (row) => `${t('currencyRs')} ${(row.unit_price ?? 0).toLocaleString()}` },
            { key: 'total_cost', header: t('totalCost'), render: (row) => `${t('currencyRs')} ${(row.total_cost ?? 0).toLocaleString()}` },

            { key: 'stock_status', header: t('stockStatus'), render: (row) => <StatusBadge status={row.stock_status ?? (row.quantity <= 0 ? 'out_of_stock' : row.quantity <= (row.min_quantity ?? 0) ? 'low_stock' : 'in_stock')} /> },
            {
              key: 'action', header: t('actions'),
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
          <ModalHeader title={t('addItem')} subtitle={t('createMasterItem')} onClose={() => setShowAddModal(false)} />
          <ModalBody onSubmit={handleAddItem}>
            <ModalFields form={addForm} setForm={setAddForm} categoryOptions={categoryOptions} />
            <ModalFooter loading={adding} label={t('save')} onCancel={() => setShowAddModal(false)} />
          </ModalBody>
        </ModalOverlay>
      )}

      {/* ── Edit Item Modal ── */}
      {showEditModal && editItem && (
        <ModalOverlay onClose={() => setShowEditModal(false)}>
          <ModalHeader title={`${t('edit')}: ${editItem.name}`} subtitle={editItem.item_code} onClose={() => setShowEditModal(false)} />
          <ModalBody onSubmit={handleEditItem}>
            <ModalFields form={editForm} setForm={setEditForm} categoryOptions={categoryOptions} />
            <ModalFooter loading={editing} label={t('update')} onCancel={() => setShowEditModal(false)} />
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
  const t = useT()
  return (
    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
      <button type="button" onClick={onCancel} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">{t('cancel')}</button>
      <button type="submit" disabled={loading}
        className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} {label}
      </button>
    </div>
  )
}

function ModalFields({ form, setForm, categoryOptions }: { form: FormState; setForm: (v: FormState | ((prev: FormState) => FormState)) => void; categoryOptions: string[] }) {
  const t = useT()
  const upd = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }))

  return (
    <>
      <div className={formGrid}>
        <div className="md:col-span-2">
          <label className={formLbl}>{t('itemName')}{req}</label>
          <input required value={form.name} onChange={upd('name')} placeholder={t('placeholderItemName')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>{t('category')}{req}</label>
          <input required value={form.category} onChange={upd('category')} list="cat-suggestions" placeholder={t('placeholderCategory')} className={formInp} />
          <datalist id="cat-suggestions">
            {categoryOptions.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <label className={formLbl}>{t('unit')}{req}</label>
          <select required value={form.unit} onChange={upd('unit')} className={formInp} style={{ cursor: 'pointer' }}>
            <option value="">{t('select')}</option>
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div>
          <label className={formLbl}>{t('unitPrice')} ({t('currencyRs')}){req}</label>
          <input required type="number" min="0" step="0.01" value={form.unit_price} onChange={upd('unit_price')} placeholder={t('placeholderUnitPrice')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>{t('minQuantity')}</label>
          <input type="number" min="0" value={form.min_quantity} onChange={upd('min_quantity')} placeholder={t('placeholderMinQty')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>{t('supplier')}</label>
          <input value={form.supplier} onChange={upd('supplier')} placeholder={t('placeholderSupplier')} className={formInp} />
        </div>
        <div>
          <label className={formLbl}>{t('stockLocation')}</label>
          <input value={form.stock_location} onChange={upd('stock_location')} placeholder={t('placeholderStockLocation')} className={formInp} />
        </div>
      </div>

      <div>
        <label className={formLbl}>{t('description')} / {t('remarks')}</label>
        <textarea value={form.description} onChange={upd('description')} placeholder={t('placeholderNotes')} rows={2} className={`${formInp} resize-none`} />
      </div>
    </>
  )
}
