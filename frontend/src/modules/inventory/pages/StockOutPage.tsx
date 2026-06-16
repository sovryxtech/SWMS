import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, AlertCircle } from 'lucide-react'
import api from '@/services/api'
import { endpoints } from '@/services/endpoints'
import {
  FormPageLayout,
  formBtnPrimary,
  formBtnSecondary,
  formGrid,
  formInp,
  formLbl,
} from '@/components/admin'

const req = <span className="text-rose-500"> *</span>

const stockOutReasons = [
  'Field Installation',
  'Maintenance & Repair',
  'Customer Supply',
  'Waste/Damage',
  'Internal Use',
  'Testing',
  'Other',
]

interface InventoryItem {
  id: number
  item_code?: string
  sku?: string
  name: string
  category: string
  quantity: number
  unit: string
  reorder_level?: number
  min_quantity?: number
  unit_price?: number
  unit_cost?: number
  stock_value?: number
  total_cost?: number
  supplier?: string
  purchase_date?: string
  stock_location?: string
  remarks?: string
  description?: string
  last_updated?: string
  status?: string
}

const fallbackInventory: InventoryItem[] = [
  { id: 1, item_code: 'PIPE-15-PPR', sku: 'PIPE-15-PPR', name: '15mm PPR Pipe', category: 'Pipe', quantity: 12, unit: 'mtr', min_quantity: 25, unit_price: 800, supplier: 'Nepal Pipes Pvt. Ltd.', purchase_date: '2026-05-24', stock_location: 'Rack A-2', remarks: 'For Ward 1 extension' },
  { id: 2, item_code: 'VALVE-20-GI', sku: 'VALVE-20-GI', name: '20mm Valve', category: 'Valve', quantity: 5, unit: 'pcs', min_quantity: 18, unit_price: 1500, supplier: 'Swastik Traders', purchase_date: '2026-05-24', stock_location: 'Shelf B-1', remarks: 'Heavy duty brass valves' },
  { id: 3, item_code: 'MTR-15-DOM', sku: 'MTR-15-DOM', name: 'Water Meter 15mm', category: 'Meter', quantity: 3, unit: 'pcs', min_quantity: 20, unit_price: 4500, supplier: 'National Meters', purchase_date: '2026-05-23', stock_location: 'Central Room', remarks: 'Residential usage meters' },
  { id: 4, item_code: 'PIPE-25-PPR', sku: 'PIPE-25-PPR', name: 'PPR Pipe 25mm', category: 'Pipe', quantity: 8, unit: 'mtr', min_quantity: 20, unit_price: 1100, supplier: 'Nepal Pipes Pvt. Ltd.', purchase_date: '2026-05-23', stock_location: 'Rack A-3', remarks: 'Main line joints' },
  { id: 5, item_code: 'MTR-20-COM', sku: 'MTR-20-COM', name: 'Water Meter 20mm', category: 'Meter', quantity: 47, unit: 'pcs', min_quantity: 15, unit_price: 5500, supplier: 'National Meters', purchase_date: '2026-05-22', stock_location: 'Central Room', remarks: 'Commercial usage meters' },
  { id: 6, item_code: 'CLAMP-15', sku: 'CLAMP-15', name: 'Meter Clamp 15mm', category: 'Fitting', quantity: 84, unit: 'pcs', min_quantity: 30, unit_price: 200, supplier: 'Swastik Traders', purchase_date: '2026-05-22', stock_location: 'Bin 4', remarks: 'Galvanized iron clamps' },
  { id: 7, item_code: 'TAPE-PTFE', sku: 'TAPE-PTFE', name: 'PTFE Tape', category: 'Consumable', quantity: 126, unit: 'roll', min_quantity: 40, unit_price: 50, supplier: 'Hardware Junction', purchase_date: '2026-05-21', stock_location: 'Bin 12', remarks: 'Standard thread seal tape' },
  { id: 8, item_code: 'BOX-MTR', sku: 'BOX-MTR', name: 'Meter Chamber Box', category: 'Fitting', quantity: 22, unit: 'pcs', min_quantity: 12, unit_price: 2600, supplier: 'Duraplast Industry', purchase_date: '2026-05-20', stock_location: 'Yard Yard 1', remarks: 'Outdoor protective boxes' },
]

export default function StockOutPage() {
  const navigate = useNavigate()
  const [showSuccess, setShowSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(fallbackInventory)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)

  const [form, setForm] = useState({
    item_id: '',
    quantity: '',
    reason: '',
    remarks: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Load inventory items
  useEffect(() => {
    const loadInventory = async () => {
      try {
        const { data: res } = await api.get<{ data: InventoryItem[] }>(endpoints.inventory.list)
        if (res.data) {
          setInventoryItems(res.data)
        }
      } catch (err) {
        console.error('Failed to load inventory:', err)
        // Use fallback and local items
        try {
          const localDataStr = localStorage.getItem('swms_local_inventory')
          if (localDataStr) {
            const localItems = JSON.parse(localDataStr)
            setInventoryItems([...fallbackInventory, ...localItems])
          }
        } catch {
          setInventoryItems(fallbackInventory)
        }
      }
    }

    loadInventory()
  }, [])

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value
      setForm((prev) => ({ ...prev, [k]: value }))

      // Update selected item when item_id changes
      if (k === 'item_id') {
        const item = inventoryItems.find((i) => String(i.id) === value)
        setSelectedItem(item || null)
      }
    }

  const handleReset = () => {
    setForm({
      item_id: '',
      quantity: '',
      reason: '',
      remarks: '',
    })
    setSelectedItem(null)
    setErrors({})
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!form.item_id) newErrors.item_id = 'Please select an item'
    if (!form.quantity) newErrors.quantity = 'Quantity is required'
    if (!form.reason) newErrors.reason = 'Reason is required'

    if (form.quantity) {
      const qty = parseFloat(form.quantity)
      if (isNaN(qty) || qty <= 0) {
        newErrors.quantity = 'Quantity must be greater than 0'
      } else if (selectedItem && qty > selectedItem.quantity) {
        newErrors.quantity = `Cannot exceed available quantity (${selectedItem.quantity} ${selectedItem.unit})`
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setIsSubmitting(true)

    try {
      const stockOutData = {
        item_id: form.item_id,
        quantity: parseFloat(form.quantity),
        reason: form.reason,
        remarks: form.remarks.trim() || undefined,
        date: new Date().toISOString().split('T')[0],
      }

      // Try to post to API
      await api.post(`${endpoints.inventory.list}/stock-out`, stockOutData)

      // Update localStorage if available
      try {
        const localDataStr = localStorage.getItem('swms_local_inventory')
        if (localDataStr) {
          const localItems = JSON.parse(localDataStr)
          const updatedItems = localItems.map((item: InventoryItem) => {
            if (String(item.id) === form.item_id) {
              return {
                ...item,
                quantity: item.quantity - parseFloat(form.quantity),
              }
            }
            return item
          })
          localStorage.setItem('swms_local_inventory', JSON.stringify(updatedItems))
        }
      } catch (lsError) {
        console.warn('LocalStorage update failed:', lsError)
      }

      setShowSuccess(true)
      setIsSubmitting(false)
      setTimeout(() => {
        navigate('/inventory')
      }, 1400)
    } catch (error) {
      console.error('Stock out submission failed:', error)
      alert('Failed to process stock out. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <FormPageLayout
      title="Stock Out"
      description="Record items removed from inventory."
      backTo="/inventory"
      maxWidth="4xl"
      success={{ show: showSuccess, message: 'Stock out recorded successfully', tone: 'emerald' }}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Section 1: Stock Out Details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-2.5 mb-4 border-b border-slate-100 pb-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Upload size={16} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Stock Out Details</h3>
              <p className="text-[11px] text-slate-400">Select item and quantity to remove</p>
            </div>
          </div>

          <div className={formGrid}>
            <div>
              <label className={formLbl}>
                Select Item{req}
              </label>
              <select
                name="item_id"
                required
                value={form.item_id}
                onChange={set('item_id')}
                className={formInp}
                style={{ cursor: 'pointer' }}
              >
                <option value="">Choose an inventory item</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.item_code || item.sku || `INV-${item.id}`} - {item.name} (Available: {item.quantity} {item.unit})
                  </option>
                ))}
              </select>
              {errors.item_id && (
                <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.item_id}
                </p>
              )}
            </div>
          </div>

          {/* Current Stock Info */}
          {selectedItem && (
            <div className="mt-4 p-3 rounded-lg border border-blue-200 bg-blue-50">
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertCircle className="w-3 h-3 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-blue-900">
                    Available Quantity: <span className="font-bold">{selectedItem.quantity} {selectedItem.unit}</span>
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Unit Cost: Rs. {Number(selectedItem.unit_price ?? selectedItem.unit_cost ?? 0).toLocaleString()}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Stock Location: {selectedItem.stock_location || '-'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className={`${formGrid} mt-4`}>
            <div>
              <label className={formLbl}>
                Quantity to Remove{req}
              </label>
              <input
                name="quantity"
                type="number"
                step="0.01"
                min="0"
                required
                value={form.quantity}
                onChange={set('quantity')}
                placeholder={selectedItem ? `Max: ${selectedItem.quantity}` : '0'}
                className={formInp}
              />
              {errors.quantity && (
                <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.quantity}
                </p>
              )}
            </div>

            <div>
              <label className={formLbl}>
                Reason{req}
              </label>
              <select
                name="reason"
                required
                value={form.reason}
                onChange={set('reason')}
                className={formInp}
                style={{ cursor: 'pointer' }}
              >
                <option value="">Select a reason</option>
                {stockOutReasons.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              {errors.reason && (
                <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.reason}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Additional Information */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-2.5 mb-4 border-b border-slate-100 pb-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <AlertCircle size={16} className="text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Additional Information</h3>
              <p className="text-[11px] text-slate-400">Optional notes and remarks</p>
            </div>
          </div>

          <div>
            <label className={formLbl}>Remarks</label>
            <textarea
              name="remarks"
              value={form.remarks}
              onChange={set('remarks')}
              placeholder="Add any additional notes about this stock out (optional)"
              rows={4}
              className={formInp}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button type="reset" onClick={handleReset} className={formBtnSecondary}>
            Reset
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={formBtnPrimary}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing...
              </>
            ) : (
              <>
                <Upload size={16} /> Confirm Stock Out
              </>
            )}
          </button>
        </div>
      </form>
    </FormPageLayout>
  )
}
