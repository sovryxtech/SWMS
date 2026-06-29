import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Package, DollarSign, MapPin, ClipboardList, AlertCircle, Loader2 } from 'lucide-react'
import {
  FormActions, FormPageLayout, formBtnPrimary, formBtnSecondary, formGrid, formInp, formLbl,
} from '@/components/admin'
import { useT } from '@/i18n'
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
  const t = useT()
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
      if (!l.item_id) errs.push(t('pleaseSelectItem'))
      else if (!Number(l.quantity) || Number(l.quantity) < 1) errs.push(t('qtyMinOne'))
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
    } catch { alert(t('failedRecordStockIn')) }
    setSubmitting(false)
  }

  return (
    <FormPageLayout
      title={t('stockIn')}
      description={t('recordStockIn')}
      backTo="/inventory"
      maxWidth="6xl"
      success={{ show: showSuccess, message: t('stockInRecorded'), tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-2.5 mb-4 border-b border-slate-100 pb-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Package size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t('stockInInformation')}</h3>
              <p className="text-[11px] text-slate-400">{t('supplierInvoiceWarehouse')}</p>
            </div>
          </div>
          <div className={formGrid}>
            <div>
              <label className={formLbl}>{t('supplier')}</label>
              <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder={t('placeholderSupplier')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('invoiceReference')}</label>
              <input value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} placeholder={t('placeholderInvoiceRef')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('warehouseLocation')}</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder={t('placeholderWarehouse')} className={formInp} />
            </div>
            <div>
              <label className={formLbl}>{t('remarks')}</label>
              <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder={t('placeholderNotes')} className={formInp} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{t('itemsReceived')}</span>
            </div>
            <button type="button" onClick={addLine} className="inline-flex h-7 items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 text-xs font-semibold text-violet-700 hover:bg-violet-100">
              <Plus className="h-3 w-3" /> {t('addItem')}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('item')} {req}</th>
                  <th>{t('category')}</th>
                  <th>{t('unit')}</th>
                  <th>{t('qty')} {req}</th>
                  <th>{t('unitCost')}</th>
                  <th>{t('totalCost')}</th>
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
                          <option value="">{t('selectItem')}</option>
                          {inventory.map((i) => <option key={i.id} value={i.id}>{i.item_code} — {i.name}</option>)}
                        </select>
                      </td>
                      <td className="text-sm text-slate-600">{l.category || '-'}</td>
                      <td className="text-sm text-slate-600">{l.unit || '-'}</td>
                      <td><input type="number" min="1" value={l.quantity} onChange={(e) => updateLine(l.key, 'quantity', e.target.value)} className={`${formInp} w-24 text-center`} /></td>
                      <td><input type="number" min="0" step="0.01" value={l.unit_cost} onChange={(e) => updateLine(l.key, 'unit_cost', e.target.value)} className={`${formInp} w-28`} /></td>
                      <td className="font-semibold text-slate-800">{t('currencyRs')} {total.toLocaleString()}</td>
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
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">{t('summary')}</h3>
              <div className={formGrid}>
                <div>
                  <label className={formLbl}>{t('discount')} ({t('currencyRs')})</label>
                  <input type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0.00" className={formInp} />
                </div>
                <div>
                  <label className={formLbl}>{t('tax')} ({t('currencyRs')})</label>
                  <input type="number" min="0" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} placeholder="0.00" className={formInp} />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-5 self-start">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('totalSummary')}</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">{t('totalItems')}</span><span className="font-semibold text-slate-800">{lines.length}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">{t('totalQuantity')}</span><span className="font-semibold text-slate-800">{lines.reduce((s, l) => s + (Number(l.quantity) || 0), 0)}</span></div>
                <hr className="border-slate-100" />
                <div className="flex justify-between"><span className="text-slate-500">{t('subTotal')}</span><span className="font-semibold text-slate-700">{t('currencyRs')} {subtotal.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">{t('discount')}</span><span className="font-semibold text-emerald-600">- {t('currencyRs')} {discountVal.toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">{t('tax')}</span><span className="font-semibold text-amber-600">+ {t('currencyRs')} {taxVal.toLocaleString()}</span></div>
                <hr className="border-slate-200" />
                <div className="flex justify-between"><span className="font-bold text-slate-800">{t('grandTotal')}</span><span className="font-bold text-blue-600">{t('currencyRs')} {grandTotal.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        </div>

        <FormActions>
          <button type="button" onClick={() => navigate('/inventory')} className={formBtnSecondary}>{t('cancel')}</button>
          <button type="submit" disabled={submitting} className={formBtnPrimary}>
            {submitting ? <><Loader2 className="inline h-4 w-4 animate-spin mr-1" />{t('processing')}</> : <>{t('completeStockIn')}</>}
          </button>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
