import { useState, useEffect, useCallback } from 'react'
import api from '@/api/client'
import type { ApiResponse } from '@/types'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'

interface InventoryItem {
  id: number
  code: string
  name: string
  category: string
  quantity: number
  min_quantity: number
  unit_price: number
  supplier: string | null
  created_at: string
}

interface Asset {
  id: number
  code: string
  name: string
  type: string
  status: string
  location: string | null
  created_at: string
}

const initialItemForm = { code: '', name: '', category: '', quantity: '', min_quantity: '', unit_price: '', supplier: '' }
const initialAssetForm = { code: '', name: '', type: '', status: 'active', location: '' }

export default function InventoryPage() {
  const [tab, setTab] = useState<'items' | 'assets'>('items')
  const [items, setItems] = useState<InventoryItem[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [itemsLoading, setItemsLoading] = useState(true)
  const [assetsLoading, setAssetsLoading] = useState(true)
  const [showItemForm, setShowItemForm] = useState(false)
  const [showAssetForm, setShowAssetForm] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null)
  const [itemForm, setItemForm] = useState(initialItemForm)
  const [assetForm, setAssetForm] = useState(initialAssetForm)
  const [saving, setSaving] = useState(false)

  const fetchItems = useCallback(async () => {
    setItemsLoading(true)
    try {
      const res = await api.get<{ data: InventoryItem[] }>('/inventory')
      setItems(res.data.data)
    } finally {
      setItemsLoading(false)
    }
  }, [])

  const fetchAssets = useCallback(async () => {
    setAssetsLoading(true)
    try {
      const res = await api.get<{ data: Asset[] }>('/assets')
      setAssets(res.data.data)
    } finally {
      setAssetsLoading(false)
    }
  }, [])

  useEffect(() => { fetchItems() }, [fetchItems])
  useEffect(() => { fetchAssets() }, [fetchAssets])

  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        code: itemForm.code,
        name: itemForm.name,
        category: itemForm.category,
        quantity: Number(itemForm.quantity),
        min_quantity: Number(itemForm.min_quantity),
        unit_price: Number(itemForm.unit_price),
        supplier: itemForm.supplier || null,
      }
      if (editingItem) {
        await api.put(`/inventory/${editingItem.id}`, payload)
      } else {
        await api.post('/inventory', payload)
      }
      setShowItemForm(false)
      setEditingItem(null)
      setItemForm(initialItemForm)
      fetchItems()
    } finally {
      setSaving(false)
    }
  }

  const handleAssetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        code: assetForm.code,
        name: assetForm.name,
        type: assetForm.type,
        status: assetForm.status,
        location: assetForm.location || null,
      }
      if (editingAsset) {
        await api.put(`/assets/${editingAsset.id}`, payload)
      } else {
        await api.post('/assets', payload)
      }
      setShowAssetForm(false)
      setEditingAsset(null)
      setAssetForm(initialAssetForm)
      fetchAssets()
    } finally {
      setSaving(false)
    }
  }

  const openEditItem = (item: InventoryItem) => {
    setEditingItem(item)
    setItemForm({
      code: item.code,
      name: item.name,
      category: item.category,
      quantity: String(item.quantity),
      min_quantity: String(item.min_quantity),
      unit_price: String(item.unit_price),
      supplier: item.supplier || '',
    })
    setShowItemForm(true)
  }

  const openEditAsset = (asset: Asset) => {
    setEditingAsset(asset)
    setAssetForm({
      code: asset.code,
      name: asset.name,
      type: asset.type,
      status: asset.status,
      location: asset.location || '',
    })
    setShowAssetForm(true)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === 'items' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setTab('items')}
        >
          Items
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === 'assets' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setTab('assets')}
        >
          Assets
        </button>
      </div>

      {tab === 'items' && (
        <>
          <div className="flex justify-end">
            <Button onClick={() => { setEditingItem(null); setItemForm(initialItemForm); setShowItemForm(true) }}>
              Add Item
            </Button>
          </div>

          {showItemForm && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">{editingItem ? 'Edit Item' : 'Add Item'}</h2>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleItemSubmit} className="grid grid-cols-2 gap-4">
                  <Input label="Code" id="item_code" value={itemForm.code} onChange={(e) => setItemForm({ ...itemForm, code: e.target.value })} required />
                  <Input label="Name" id="item_name" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required />
                  <Input label="Category" id="item_category" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })} required />
                  <Input label="Quantity" id="item_quantity" type="number" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} required />
                  <Input label="Min Quantity" id="item_min_qty" type="number" value={itemForm.min_quantity} onChange={(e) => setItemForm({ ...itemForm, min_quantity: e.target.value })} required />
                  <Input label="Unit Price" id="item_unit_price" type="number" step="0.01" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: e.target.value })} required />
                  <Input label="Supplier" id="item_supplier" value={itemForm.supplier} onChange={(e) => setItemForm({ ...itemForm, supplier: e.target.value })} />
                  <div className="col-span-2 flex justify-end gap-3 pt-2">
                    <Button variant="secondary" type="button" onClick={() => { setShowItemForm(false); setEditingItem(null); setItemForm(initialItemForm) }}>Cancel</Button>
                    <Button type="submit" loading={saving}>{editingItem ? 'Update Item' : 'Save Item'}</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-left">
                      <th className="px-4 py-3 font-medium text-gray-600">Code</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Name</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Category</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Quantity</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Min Qty</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Unit Price</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Supplier</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsLoading ? (
                      <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
                    ) : items.length === 0 ? (
                      <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No items found.</td></tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium">{item.code}</td>
                          <td className="px-4 py-3">{item.name}</td>
                          <td className="px-4 py-3">{item.category}</td>
                          <td className="px-4 py-3">{item.quantity}</td>
                          <td className="px-4 py-3">{item.min_quantity}</td>
                          <td className="px-4 py-3">{item.unit_price}</td>
                          <td className="px-4 py-3">{item.supplier || '-'}</td>
                          <td className="px-4 py-3">
                            {item.quantity <= item.min_quantity ? (
                              <Badge variant="danger">Low Stock</Badge>
                            ) : (
                              <Badge variant="success">In Stock</Badge>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <Button variant="ghost" size="sm" onClick={() => openEditItem(item)}>Edit</Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {tab === 'assets' && (
        <>
          <div className="flex justify-end">
            <Button onClick={() => { setEditingAsset(null); setAssetForm(initialAssetForm); setShowAssetForm(true) }}>
              Add Asset
            </Button>
          </div>

          {showAssetForm && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">{editingAsset ? 'Edit Asset' : 'Add Asset'}</h2>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAssetSubmit} className="grid grid-cols-2 gap-4">
                  <Input label="Code" id="asset_code" value={assetForm.code} onChange={(e) => setAssetForm({ ...assetForm, code: e.target.value })} required />
                  <Input label="Name" id="asset_name" value={assetForm.name} onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })} required />
                  <Input label="Type" id="asset_type" value={assetForm.type} onChange={(e) => setAssetForm({ ...assetForm, type: e.target.value })} required />
                  <div className="space-y-1">
                    <label htmlFor="asset_status" className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      id="asset_status"
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      value={assetForm.status}
                      onChange={(e) => setAssetForm({ ...assetForm, status: e.target.value })}
                    >
                      <option value="active">Active</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="retired">Retired</option>
                    </select>
                  </div>
                  <Input label="Location" id="asset_location" value={assetForm.location} onChange={(e) => setAssetForm({ ...assetForm, location: e.target.value })} />
                  <div className="col-span-2 flex justify-end gap-3 pt-2">
                    <Button variant="secondary" type="button" onClick={() => { setShowAssetForm(false); setEditingAsset(null); setAssetForm(initialAssetForm) }}>Cancel</Button>
                    <Button type="submit" loading={saving}>{editingAsset ? 'Update Asset' : 'Save Asset'}</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-left">
                      <th className="px-4 py-3 font-medium text-gray-600">Code</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Name</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Type</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Location</th>
                      <th className="px-4 py-3 font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assetsLoading ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
                    ) : assets.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No assets found.</td></tr>
                    ) : (
                      assets.map((asset) => (
                        <tr key={asset.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium">{asset.code}</td>
                          <td className="px-4 py-3">{asset.name}</td>
                          <td className="px-4 py-3">{asset.type}</td>
                          <td className="px-4 py-3">
                            <Badge variant={asset.status === 'active' ? 'success' : asset.status === 'maintenance' ? 'warning' : 'default'}>
                              {asset.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">{asset.location || '-'}</td>
                          <td className="px-4 py-3">
                            <Button variant="ghost" size="sm" onClick={() => openEditAsset(asset)}>Edit</Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
