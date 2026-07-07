import React, { useState, useEffect } from 'react'
import { Download, AlertCircle } from 'lucide-react'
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

const categories = [
  'Pipe',
  'Valve',
  'Meter',
  'Fitting',
  'Consumable',
  'Equipment',
  'Tools',
  'Office Supplies',
]

const units = ['pcs', 'mtr', 'roll', 'kg', 'set']

interface StockInFormProps {
  open: boolean
  onClose: () => void
  inventoryItems: InventoryItem[]
  onSuccess?: () => void
}

export function StockInForm({ open, onClose, inventoryItems, onSuccess }: StockInFormProps) {
  const [mode, setMode] = useState<'select' | 'form'>('select')
  const [form, setForm] = useState({
    item_id: '',
    quantity: '',
    supplier: '',
    purchase_date: new Date().toISOString().split('T')[0],
    unit_price: '',
    remarks: '',
  })

  const [newItemForm, setNewItemForm] = useState({
    item_code: '',
    name: '',
    category: '',
    unit: '',
    quantity: '',
    min_quantity: '10',
    unit_price: '',
    supplier: '',
    purchase_date: new Date().toISOString().split('T')[0],
    stock_location: '',
    remarks: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const selectedItem = inventoryItems.find((item) => String(item.id) === form.item_id)

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [k]: e.target.value }))

  const setNew = (k: keyof typeof newItemForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setNewItemForm((prev) => ({ ...prev, [k]: e.target.value }))

  const validateStockIn = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!form.item_id) newErrors.item_id = 'Please select an item'
    if (!form.quantity) newErrors.quantity = 'Quantity is required'
    if (!form.supplier) newErrors.supplier = 'Supplier is required'

    if (form.quantity) {
      const qty = parseFloat(form.quantity)
      if (isNaN(qty) || qty <= 0) {
        newErrors.quantity = 'Quantity must be greater than 0'
      }
    }

    if (form.unit_price) {
      const price = parseFloat(form.unit_price)
      if (isNaN(price) || price < 0) {
        newErrors.unit_price = 'Unit price must be a valid number'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateNewItem = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!newItemForm.name) newErrors.name = 'Item name is required'
    if (!newItemForm.category) newErrors.category = 'Category is required'
    if (!newItemForm.unit) newErrors.unit = 'Unit is required'
    if (!newItemForm.quantity) newErrors.quantity = 'Quantity is required'
    if (!newItemForm.unit_price) newErrors.unit_price = 'Unit price is required'
    if (!newItemForm.supplier) newErrors.supplier = 'Supplier is required'

    if (newItemForm.quantity) {
      const qty = parseFloat(newItemForm.quantity)
      if (isNaN(qty) || qty <= 0) {
        newErrors.quantity = 'Quantity must be greater than 0'
      }
    }

    if (newItemForm.unit_price) {
      const price = parseFloat(newItemForm.unit_price)
      if (isNaN(price) || price <= 0) {
        newErrors.unit_price = 'Unit price must be greater than 0'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleStockInSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateStockIn()) return

    setIsSubmitting(true)

    try {
      const stockInData = {
        item_id: form.item_id,
        quantity: parseFloat(form.quantity),
        supplier: form.supplier.trim(),
        purchase_date: form.purchase_date,
        unit_price: form.unit_price ? parseFloat(form.unit_price) : undefined,
        remarks: form.remarks.trim() || undefined,
      }

      // Try to post to API
      await api.post(`${endpoints.inventory.list}/stock-in`, stockInData)

      // Update localStorage if available
      try {
        const localDataStr = localStorage.getItem('swms_local_inventory')
        if (localDataStr) {
          const localItems = JSON.parse(localDataStr)
          const updatedItems = localItems.map((item: InventoryItem) => {
            if (String(item.id) === form.item_id) {
              return {
                ...item,
                quantity: item.quantity + parseFloat(form.quantity),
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
        setForm({ item_id: '', quantity: '', supplier: '', purchase_date: new Date().toISOString().split('T')[0], unit_price: '', remarks: '' })
        setMode('select')
        onClose()
        onSuccess?.()
      }, 1500)
    } catch (error) {
      console.error('Stock in submission failed:', error)
      alert('Failed to process stock in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNewItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateNewItem()) return

    setIsSubmitting(true)

    try {
      const finalItemCode = newItemForm.item_code.trim() || `INV-${Math.random().toString(36).substr(2, 8).toUpperCase()}`

      const newItem = {
        id: Date.now(),
        item_code: finalItemCode,
        name: newItemForm.name.trim(),
        category: newItemForm.category,
        unit: newItemForm.unit,
        quantity: parseFloat(newItemForm.quantity),
        min_quantity: parseInt(newItemForm.min_quantity, 10) || 0,
        unit_price: parseFloat(newItemForm.unit_price),
        supplier: newItemForm.supplier.trim(),
        purchase_date: newItemForm.purchase_date,
        stock_location: newItemForm.stock_location.trim() || undefined,
        remarks: newItemForm.remarks.trim() || undefined,
      }

      // Submit to API
      await api.post(endpoints.inventory.list, {
        name: newItem.name,
        category: newItem.category,
        unit: newItem.unit,
        quantity: newItem.quantity,
        min_quantity: newItem.min_quantity,
        unit_price: newItem.unit_price,
        supplier: newItem.supplier,
        description: newItem.remarks || '',
      })

      // Persist in localStorage
      try {
        const localDataStr = localStorage.getItem('swms_local_inventory')
        const localDataList = localDataStr ? JSON.parse(localDataStr) : []
        localDataList.push(newItem)
        localStorage.setItem('swms_local_inventory', JSON.stringify(localDataList))
      } catch (lsError) {
        console.error('LocalStorage write failed:', lsError)
      }

      setShowSuccess(true)
      setTimeout(() => {
        setShowSuccess(false)
        setNewItemForm({
          item_code: '',
          name: '',
          category: '',
          unit: '',
          quantity: '',
          min_quantity: '10',
          unit_price: '',
          supplier: '',
          purchase_date: new Date().toISOString().split('T')[0],
          stock_location: '',
          remarks: '',
        })
        setMode('select')
        onClose()
        onSuccess?.()
      }, 1500)
    } catch (error) {
      console.error('New item creation failed:', error)
      alert('Failed to create new item. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setForm({ item_id: '', quantity: '', supplier: '', purchase_date: new Date().toISOString().split('T')[0], unit_price: '', remarks: '' })
    setNewItemForm({
      item_code: '',
      name: '',
      category: '',
      unit: '',
      quantity: '',
      min_quantity: '10',
      unit_price: '',
      supplier: '',
      purchase_date: new Date().toISOString().split('T')[0],
      stock_location: '',
      remarks: '',
    })
    setErrors({})
    setMode('select')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Stock In Entry"
      description="Record new stock received"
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
            <p className="text-sm font-medium text-slate-900">Stock in recorded successfully</p>
          </div>
        ) : mode === 'select' ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setMode('form')}
              className="w-full p-4 rounded-lg border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition text-left"
            >
              <p className="font-semibold text-slate-900">Stock In to Existing Item</p>
              <p className="text-xs text-slate-500 mt-1">Add quantity to items already in inventory</p>
            </button>
            <button
              type="button"
              onClick={() => setMode('form')}
              className="w-full p-4 rounded-lg border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition text-left"
            >
              <p className="font-semibold text-slate-900">Create New Item with Stock</p>
              <p className="text-xs text-slate-500 mt-1">Add a new item to inventory with initial stock</p>
            </button>
          </div>
        ) : (
          <form onSubmit={mode === 'form' && inventoryItems.length > 0 ? handleStockInSubmit : handleNewItemSubmit} className="space-y-5">
            {/* Stock In to Existing or New Item */}
            {mode === 'form' && inventoryItems.length > 0 ? (
              <>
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
                        {item.item_code || item.sku || `INV-${item.id}`} - {item.name}
                      </option>
                    ))}
                  </select>
                  {errors.item_id && (
                    <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.item_id}
                    </p>
                  )}
                </div>

                {/* Current Stock Info */}
                {selectedItem && (
                  <div className="p-3 rounded-lg border border-blue-200 bg-blue-50">
                    <div className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                        <AlertCircle className="w-3 h-3 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-blue-900">
                          Current Stock: <span className="font-bold">{selectedItem.quantity} {selectedItem.unit}</span>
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
                    Quantity to Add <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.quantity}
                    onChange={set('quantity')}
                    placeholder="0"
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

                {/* Supplier */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Supplier <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.supplier}
                    onChange={set('supplier')}
                    placeholder="e.g., Nepal Pipes Pvt. Ltd."
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                      errors.supplier
                        ? 'border-rose-300 bg-rose-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                  />
                  {errors.supplier && (
                    <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.supplier}
                    </p>
                  )}
                </div>

                {/* Purchase Date */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Purchase Date
                  </label>
                  <input
                    type="date"
                    value={form.purchase_date}
                    onChange={set('purchase_date')}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
                  />
                </div>

                {/* Unit Price */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Unit Price (Rs.)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.unit_price}
                    onChange={set('unit_price')}
                    placeholder="Leave blank to keep current price"
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                      errors.unit_price
                        ? 'border-rose-300 bg-rose-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                  />
                  {errors.unit_price && (
                    <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.unit_price}
                    </p>
                  )}
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Remarks
                  </label>
                  <textarea
                    value={form.remarks}
                    onChange={set('remarks')}
                    placeholder="Add any notes about this stock in (optional)"
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
                  />
                </div>
              </>
            ) : (
              <>
                {/* New Item Form */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Item Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newItemForm.name}
                    onChange={setNew('name')}
                    placeholder="e.g., 15mm PPR Pipe"
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                      errors.name
                        ? 'border-rose-300 bg-rose-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={newItemForm.category}
                      onChange={setNew('category')}
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                        errors.category
                          ? 'border-rose-300 bg-rose-50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700'
                      } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    {errors.category && (
                      <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.category}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Unit <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={newItemForm.unit}
                      onChange={setNew('unit')}
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                        errors.unit
                          ? 'border-rose-300 bg-rose-50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700'
                      } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                    >
                      <option value="">Select unit</option>
                      {units.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                    {errors.unit && (
                      <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.unit}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Quantity <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newItemForm.quantity}
                      onChange={setNew('quantity')}
                      placeholder="0"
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

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                      Unit Price (Rs.) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={newItemForm.unit_price}
                      onChange={setNew('unit_price')}
                      placeholder="0"
                      className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                        errors.unit_price
                          ? 'border-rose-300 bg-rose-50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700'
                      } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                    />
                    {errors.unit_price && (
                      <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.unit_price}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Supplier <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newItemForm.supplier}
                    onChange={setNew('supplier')}
                    placeholder="e.g., Nepal Pipes Pvt. Ltd."
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium transition ${
                      errors.supplier
                        ? 'border-rose-300 bg-rose-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    } outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100`}
                  />
                  {errors.supplier && (
                    <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.supplier}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Purchase Date
                  </label>
                  <input
                    type="date"
                    value={newItemForm.purchase_date}
                    onChange={setNew('purchase_date')}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
                  />
                </div>
              </>
            )}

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
                <Download className="h-4 w-4" /> Confirm Stock In
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}
