import React, { useState, useEffect } from 'react'
import { Upload, AlertCircle } from 'lucide-react'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import api from '@/services/api'
import { endpoints } from '@/services/endpoints'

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

const stockOutReasons = [
  'Field Installation',
  'Maintenance & Repair',
  'Customer Supply',
  'Waste/Damage',
  'Internal Use',
  'Testing',
  'Other',
]

interface StockOutFormProps {
  open: boolean
  onClose: () => void
  inventoryItems: InventoryItem[]
  onSuccess?: () => void
}

export function StockOutForm({ open, onClose, inventoryItems, onSuccess }: StockOutFormProps) {
  const [form, setForm] = useState({
    item_id: '',
    quantity: '',
    reason: '',
    remarks: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const selectedItem = inventoryItems.find((item) => String(item.id) === form.item_id)

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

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
      setTimeout(() => {
        setShowSuccess(false)
        setForm({ item_id: '', quantity: '', reason: '', remarks: '' })
        onClose()
        onSuccess?.()
      }, 1500)
    } catch (error) {
      console.error('Stock out submission failed:', error)
      alert('Failed to process stock out. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setForm({ item_id: '', quantity: '', reason: '', remarks: '' })
    setErrors({})
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Stock Out"
      description="Record items removed from inventory"
      className="max-w-2xl"
    >
      <div className="space-y-6 py-4">
        {showSuccess ? (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-emerald-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-900">Stock out recorded successfully</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Item Selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Select Item <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.item_id}
                onChange={set('item_id')}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                  errors.item_id
                    ? 'border-rose-300 bg-rose-50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700'
                } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
              >
                <option value="">Choose an inventory item</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.item_code || item.sku || `INV-${item.id}`} - {item.name} (Available:{' '}
                    {item.quantity} {item.unit})
                  </option>
                ))}
              </select>
              {errors.item_id && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.item_id}
                </p>
              )}
            </div>

            {/* Available Quantity Info */}
            {selectedItem && (
              <div className="p-3 rounded-lg border border-blue-200 bg-blue-50">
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
                  </div>
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Quantity to Remove <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.quantity}
                onChange={set('quantity')}
                placeholder={selectedItem ? `Max: ${selectedItem.quantity}` : '0'}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                  errors.quantity
                    ? 'border-rose-300 bg-rose-50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700'
                } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
              />
              {errors.quantity && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.quantity}
                </p>
              )}
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Reason <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.reason}
                onChange={set('reason')}
                className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                  errors.reason
                    ? 'border-rose-300 bg-rose-50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700'
                } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
              >
                <option value="">Select a reason</option>
                {stockOutReasons.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
              {errors.reason && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.reason}
                </p>
              )}
            </div>

            {/* Remarks */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Additional Remarks
              </label>
              <textarea
                value={form.remarks}
                onChange={set('remarks')}
                placeholder="Add any additional notes (optional)"
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2.5 justify-end pt-4 border-t border-slate-100">
              <Button variant="ghost" size="sm" onClick={handleClose} type="button">
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                disabled={isSubmitting}
                loading={isSubmitting}
              >
                <Upload className="h-4 w-4" /> Confirm Stock Out
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}
