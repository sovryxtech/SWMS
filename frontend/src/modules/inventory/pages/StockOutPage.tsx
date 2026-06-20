import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Upload, AlertCircle, Printer, Loader2, ClipboardList } from 'lucide-react'
import {
  FormActions, FormPageLayout, formBtnPrimary, formBtnSecondary, formGrid, formInp, formLbl,
} from '@/components/admin'
import { fetchItems, stockOut, type StockOutPayload } from '../services/inventoryService'
import type { InventoryItem } from '@/types'

const req = <span className="text-rose-500"> *</span>

interface LineItem {
  key: string
  item_id: number | ''
  item_name: string
  category: string
  unit: string
  available: number
  quantity: string
  unit_cost: number
}

export default function StockOutPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [department, setDepartment] = useState('')
  const [requestedBy, setRequestedBy] = useState('')
  const [workOrder, setWorkOrder] = useState('')
  const [purpose, setPurpose] = useState('')
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10))
  const [location, setLocation] = useState('')
  const [remarks, setRemarks] = useState('')
  const [lines, setLines] = useState<LineItem[]>([{ key: crypto.randomUUID(), item_id: '', item_name: '', category: '', unit: '', available: 0, quantity: '', unit_cost: 0 }])
  const [stockErrors, setStockErrors] = useState<string[]>([])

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
        updated.available = item?.quantity ?? 0
        updated.unit_cost = item?.unit_price ?? 0
      }
      return updated
    }))
  }

  const addLine = () => {
    setLines((prev) => [...prev, { key: crypto.randomUUID(), item_id: '', item_name: '', category: '', unit: '', available: 0, quantity: '', unit_cost: 0 }])
  }

  const removeLine = (key: string) => {
    if (lines.length <= 1) return
    setLines((prev) => prev.filter((l) => l.key !== key))
  }

  const validate = (): StockOutPayload['items'] | null => {
    const errs: string[] = []
    const items: StockOutPayload['items'] = []
    for (const l of lines) {
      if (!l.item_id) { errs.push('Select an item for all rows'); break }
      const qty = Number(l.quantity) || 0
      if (qty < 1) errs.push(`Invalid quantity for "${l.item_name}"`)
      else if (qty > l.available) errs.push(`Insufficient stock for "${l.item_name}": available ${l.available}, requested ${qty}`)
      else items.push({ item_id: Number(l.item_id), quantity: qty })
    }
    setStockErrors(errs)
    return errs.length ? null : items
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const items = validate()
    if (!items) return
    setSubmitting(true)
    try {
      await stockOut({
        items,
        department: department || undefined,
        requested_by: requestedBy || undefined,
        work_order_number: workOrder || undefined,
        purpose: purpose || undefined,
        location: location || undefined,
        remarks: remarks || undefined,
      })
      setShowSuccess(true)
      setTimeout(() => navigate('/inventory'), 1400)
    } catch { alert('Failed to record stock out') }
    setSubmitting(false)
  }

  const handlePrintSlip = async () => {
    const items = validate()
    if (!items) return
    const w = window.open('', '_blank', 'width=500,height=700')
    if (!w) return
    w.document.write(`
      <!DOCTYPE html><html><head><meta charset="utf-8"><title>Issue Slip</title>
      <style>body{font-family:sans-serif;padding:20px;}
      h2{text-align:center;margin-bottom:4px;}h3{text-align:center;color:#666;margin-top:0;font-weight:400;font-size:14px;}
      table{width:100%;border-collapse:collapse;margin-top:16px;}
      th,td{border:1px solid #ddd;padding:8px;text-align:left;font-size:13px;}
      th{background:#f5f5f5;font-size:12px;}
      .info{display:flex;justify-content:space-between;font-size:13px;margin-top:12px;}
      .footer{text-align:center;margin-top:24px;font-size:12px;color:#999;border-top:1px dashed #ccc;padding-top:12px;}
      @media print{body{padding:10px;}}</style></head><body>
      <h2>WATER SUPPLY OFFICE</h2>
      <h3>Material Issue Slip</h3>
      <div class="info"><span><strong>Date:</strong> ${issueDate}</span><span><strong>Dept:</strong> ${department || '-'}</span></div>
      <div class="info"><span><strong>Requested By:</strong> ${requestedBy || '-'}</span><span><strong>W/O #:</strong> ${workOrder || '-'}</span></div>
      <table><thead><tr><th>Item</th><th>Category</th><th>Unit</th><th>Qty</th><th>Unit Cost</th><th>Total</th></tr></thead><tbody>
      ${lines.filter(l => l.item_id).map(l => `<tr><td>${l.item_name}</td><td>${l.category}</td><td>${l.unit}</td><td>${l.quantity}</td><td>Rs. ${l.unit_cost.toLocaleString()}</td><td>Rs. ${((Number(l.quantity)||0)*l.unit_cost).toLocaleString()}</td></tr>`).join('')}
      </tbody></table>
      <div class="info"><span><strong>Total Items:</strong> ${items.length}</span><span><strong>Total Qty:</strong> ${items.reduce((s,i) => s+i.quantity, 0)}</span></div>
      <div class="info"><span><strong>Purpose:</strong> ${purpose || '-'}</span><span><strong>Location:</strong> ${location || '-'}</span></div>
      ${remarks ? `<div class="info"><span><strong>Remarks:</strong> ${remarks}</span></div>` : ''}
      <div class="footer">This is a system-generated issue slip | SWMS Inventory Module</div>
      </body></html>`)
    w.document.close()
    setTimeout(() => { w.focus(); w.print() }, 300)
  }

  const subtotal = lines.reduce((s, l) => s + ((Number(l.quantity) || 0) * l.unit_cost), 0)

  return (
    <FormPageLayout
      title="Stock Out"
      description="Issue inventory to field staff, maintenance teams, and projects."
      backTo="/inventory"
      maxWidth="6xl"
      success={{ show: showSuccess, message: 'Stock out recorded successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-2.5 mb-4 border-b border-slate-100 pb-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Upload size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Stock Out Information</h3>
              <p className="text-[11px] text-slate-400">Department, work order, and purpose details</p>
            </div>
          </div>
          <div className={formGrid}>
            <div><label className={formLbl}>Requested By</label><input value={requestedBy} onChange={(e) => setRequestedBy(e.target.value)} placeholder="e.g. Prakash Bhatta" className={formInp} /></div>
            <div><label className={formLbl}>Department</label><input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Field Operations" className={formInp} /></div>
            <div><label className={formLbl}>Work Order Number</label><input value={workOrder} onChange={(e) => setWorkOrder(e.target.value)} placeholder="e.g. WO-2026-0142" className={formInp} /></div>
            <div><label className={formLbl}>Project / Purpose</label><input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Ward 1 pipeline repair" className={formInp} /></div>
            <div><label className={formLbl}>Issue Date{req}</label><input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={formInp} /></div>
            <div><label className={formLbl}>Location</label><input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Field Site - Ward 3" className={formInp} /></div>
          </div>
          <div className="mt-4">
            <label className={formLbl}>Remarks</label>
            <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional notes about this issue" rows={2} className={`${formInp} resize-none`} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Items To Be Issued</span>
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
                  <th>Available</th>
                  <th>Issue Qty {req}</th>
                  <th>Unit Cost</th>
                  <th>Total Cost</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => {
                  const qty = Number(l.quantity) || 0
                  const total = qty * l.unit_cost
                  const overstock = qty > l.available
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
                      <td className={`font-semibold ${l.available <= 0 ? 'text-rose-600' : 'text-slate-800'}`}>{l.available}</td>
                      <td>
                        <input type="number" min="0" value={l.quantity} onChange={(e) => updateLine(l.key, 'quantity', e.target.value)}
                          className={`${formInp} w-24 text-center ${overstock ? 'border-rose-300 bg-rose-50' : ''}`} />
                        {overstock && <p className="text-[11px] text-rose-600 mt-0.5">Exceeds available stock!</p>}
                      </td>
                      <td className="text-sm text-slate-600">Rs. {l.unit_cost.toLocaleString()}</td>
                      <td className="font-semibold text-slate-800">Rs. {total.toLocaleString()}</td>
                      <td>
                        <button type="button" onClick={() => removeLine(l.key)} disabled={lines.length <= 1}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30">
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

        {stockErrors.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {stockErrors.map((e, i) => <p key={i} className="flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{e}</p>)}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2" />
          <div className="lg:sticky lg:top-5 self-start">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Summary</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Total Items</span><span className="font-semibold text-slate-800">{lines.filter(l => l.item_id).length}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total Issued Qty</span><span className="font-semibold text-slate-800">{lines.reduce((s, l) => s + (Number(l.quantity) || 0), 0)}</span></div>
                <hr className="border-slate-100" />
                <div className="flex justify-between"><span className="font-semibold text-slate-700">Total Cost</span><span className="font-bold text-blue-600">Rs. {subtotal.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        </div>

        <FormActions>
          <button type="button" onClick={() => navigate('/inventory')} className={formBtnSecondary}>Cancel</button>
          <button type="button" onClick={handlePrintSlip} className={formBtnSecondary}>
            <Printer className="h-4 w-4" /> Print Issue Slip
          </button>
          <button type="submit" disabled={submitting} className={formBtnPrimary}>
            {submitting ? <><Loader2 className="inline h-4 w-4 animate-spin mr-1" />Processing...</> : <><Upload className="h-4 w-4" /> Issue Stock</>}
          </button>
        </FormActions>
      </form>
    </FormPageLayout>
  )
}
