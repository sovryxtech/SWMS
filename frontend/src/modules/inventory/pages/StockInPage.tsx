import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Package, DollarSign, MapPin, ClipboardList, AlertCircle, Loader2 } from 'lucide-react'
import {
  FormActions, FormPageLayout, formBtnPrimary, formBtnSecondary, formGrid, formInp, formLbl,
} from '@/components/admin'
import { fetchItems, stockIn, type StockInPayload } from '../services/inventoryService'
import type { InventoryItem } from '@/types'

const req = <span className="text-rose-500"> *</span>

interface LineItem {
  key: string
  item_id: number | ''
  item_name: string
  category: string
  unit: string
  quantity: string
  unit_cost: string
}

export default function StockInPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [supplier, setSupplier] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [location, setLocation] = useState('')
  const [remarks, setRemarks] = useState('')
  const [lines, setLines] = useState<LineItem[]>([{ key: crypto.randomUUID(), item_id: '', item_name: '', category: '', unit: '', quantity: '', unit_cost: '' }])
  const [discount, setDiscount] = useState('')
  const [tax, setTax] = useState('')
  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    fetchItems({ per_page: 200 }).then((r) => setInventory(r.data)).catch(() => {})
  }, [])

  const getItem = (id: number | ''): InventoryItem | undefined => inventory.find((i) => i.id === id)

  const updateLine = (key: string, field: keyof LineItem, value: string) => {
    setLines((prev) => prev.map((l) => {
      if (l.key !== key) return l
      const updated = { ...l, [field]: value }
      if (field === 'item_id') {
        const item = inventory.find((i) => i.id === Number(value))
        updated.item_name = item?.name ?? ''
        updated.category = item?.category ?? ''
        updated.unit = item?.unit ?? ''
        updated.unit_cost = item?.unit_price ? String(item.unit_price) : ''
      }
      return updated
    }))
  }

  const addLine = () => {
    setLines((prev) => [...prev, { key: crypto.randomUUID(), item_id: '', item_name: '', category: '', unit: '', quantity: '', unit_cost: '' }])
  }

  const removeLine = (key: string) => {
    if (lines.length <= 1) return
    setLines((prev) => prev.filter((l) => l.key !== key))
  }

  const subtotal = lines.reduce((sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unit_cost) || 0), 0)
  const discountVal = Number(discount) || 0
  const taxVal = Number(tax) || 0
  const grandTotal = subtotal - discountVal + taxVal

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: string[] = []
    const items: StockInPayload['items'] = []
    for (const l of lines) {
      if (!l.item_id) errs.push('Please select an item for all rows')
      else if (!Number(l.quantity) || Number(l.quantity) < 1) errs.push('Quantity must be at least 1')
      else items.push({ item_id: Number(l.item_id), quantity: Number(l.quantity), unit_cost: Number(l.unit_cost) || undefined })
    }
    if (errs.length) { setErrors(errs); return }
    setErrors([])
    setSubmitting(true)
    try {
      await stockIn({
        items,
        supplier: supplier || undefined,
        reference_number: referenceNumber || undefined,
        location: location || undefined,
        remarks: remarks || undefined,
      })
      setShowSuccess(true)
      setTimeout(() => navigate('/inventory'), 1400)
    } catch { alert('Failed to record stock in') }
    setSubmitting(false)
  }

  return (
    <FormPageLayout
      title="Stock In"
      description="Record inventory purchases and received stock."
      backTo="/inventory"
      maxWidth="6xl"
      success={{ show: showSuccess, message: 'Stock in recorded successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-2.5 mb-4 border-b border-slate-100 pb-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Package size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Stock In Information</h3>
              <p className="text-[11px] text-slate-400">Supplier, invoice, and warehouse details</p>
            </div>
          </div>
          <div className={formGrid}>
            <div>
              <label className={formLbl}>Supplier</label>
              <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="e.g. Nepal Pipes Pvt. Ltd." className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Invoice / Reference Number</label>
              <input value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} placeholder="e.g. INV-2026-0451" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Warehouse / Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Central Store, Rack A" className={formInp} />
            </div>
            <div>
              <label className={formLbl}>Remarks</label>
              <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional notes" className={formInp} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Items Received</span>
            </div>
            <button type="button" onClick={addLine} className="inline-flex h-7 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 text-xs font-semibold text-violet-700 hover:bg-violet-100">
              <Plus className="h-3 w-3" /> Add Item
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item {req}</th>
                  <th>Category</th>
                  <th>Unit</th>
                  <th>Qty {req}</th>
                  <th>Unit Cost</th>
                  <th>Total Cost</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => {
                  const total = (Number(l.quantity) || 0) * (Number(l.unit_cost) || 0)
                  return (
                    <tr key={l.key}>
                      <td>
                        <select value={l.item_id} onChange={(e) => updateLine(l.key, 'item_id', e.target.value)} className={`${formInp} min-w-[180px]`} style={{ cursor: 'pointer' }}>
                          <option value="">Select item</option>
                          {inventory.map((i) => <option key={i.id} value={i.id}>{i.item_code} — {i.name}</option>)}
                        </select>
                      </td>
                      <td className="text-sm text-slate-600">{l.category || '-'}</td>
                      <td className="text-sm text-slate-600">{l.unit || '-'}</td>
                      <td><input type="number" min="1" value={l.quantity} onChange={(e) => updateLine(l.key, 'quantity', e.target.value)} className={`${formInp} w-24 text-center`} /></td>
                      <td><input type="number" min="0" step="0.01" value={l.unit_cost} onChange={(e) => updateLine(l.key, 'unit_cost', e.target.value)} className={`${formInp} w-28`} /></td>
                      <td className="font-semibold text-slate-800">Rs. {total.toLocaleString()}</td>
                      <td>
                        <button type="button" onClick={() => removeLine(l.key)} disabled={lines.length <= 1} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {errors.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errors.map((e, i) => <p key={i} className="flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{e}</p>)}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Summary</h3>
              <div className={formGrid}>
                <div>
                  <label className={formLbl}>Discount (Rs.)</label>
                  <input type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0.00" className={formInp} />
                </div>
                <div>
                  <label className={formLbl}>Tax (Rs.)</label>
                  <input type="number" min="0" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} placeholder="0.00" className={formInp} />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-5 self-start">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Total Summary</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Total Items</span><span className="font-semibold text-slate-800">{lines.length}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total Quantity</span><span className="font-semibold text-slate-800">{lines.reduce((s, l) => s + (Number(l.quantity) || 0), 0)}</span></div>
                <hr className="border-slate-100" />
                <div className="flex justify-between"><span className="text-slate-500">Sub Total</span><span className="font-semibold text-slate-700">Rs. {subtotal.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Discount</span><span className="font-semibold text-emerald-600">- Rs. {discountVal.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Tax</span><span className="font-semibold text-amber-600">+ Rs. {taxVal.toLocaleString()}</span></div>
                <hr className="border-slate-200" />
                <div className="flex justify-between"><span className="font-bold text-slate-800">Grand Total</span><span className="font-bold text-blue-600">Rs. {grandTotal.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        </div>

        <FormActions>
          <button type="button" onClick={() => navigate('/inventory')} className={formBtnSecondary}>Cancel</button>
          <button type="submit" disabled={submitting} className={formBtnPrimary}>
            {submitting ? <><Loader2 className="inline h-4 w-4 animate-spin mr-1" />Processing...</> : <>Complete Stock In</>}
          </button>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
