import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Download, Package, Plus, TrendingDown, Upload, Warehouse } from 'lucide-react'
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  SegmentedTabs,
  TableFooter,
} from '@/components/admin'
import { Button, Dropdown } from '@/components/ui'
import { DataTable, StatCard, Copyright, LocationFilter } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import { useT } from '@/i18n/hooks'
import { usePageData } from '@/hooks/usePageData'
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
  province_id?: number | null
  district_id?: number | null
  palika_id?: number | null
  ward_id?: number | null
  remarks?: string
  description?: string
  last_updated?: string
  status?: string
}

interface AssetRow {
  id: number
  name: string
  asset_tag: string
  category: string
  assigned_to: string
  location: string
  status: string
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

const fallbackAssets: AssetRow[] = [
  { id: 1, name: 'Leak Detection Kit', asset_tag: 'AST-2081-001', category: 'Field Tool', assigned_to: 'Prakash Bhatta', location: 'Ward No. 7', status: 'issued' },
  { id: 2, name: 'Pipe Cutting Machine', asset_tag: 'AST-2081-002', category: 'Workshop', assigned_to: 'Store Room', location: 'Central Store', status: 'available' },
  { id: 3, name: 'Portable Pressure Gauge', asset_tag: 'AST-2081-003', category: 'Field Tool', assigned_to: 'Kiran K.C.', location: 'Ward No. 3', status: 'issued' },
  { id: 4, name: 'Handheld Scanner', asset_tag: 'AST-2081-004', category: 'Device', assigned_to: 'Meter Reader Team', location: 'Field Office', status: 'available' },
]

export default function InventoryPage() {
  const navigate = useNavigate()
  const { t } = useT()
  const [tab, setTab] = useState<'inventory' | 'assets'>('inventory')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Category')
  const [status, setStatus] = useState('All Status')
  const [location, setLocation] = useState({ province_id: null as number | null, district_id: null as number | null, palika_id: null as number | null, ward_id: null as number | null })
  const locationRef = useRef(location)
  useEffect(() => { locationRef.current = location }, [location])

  const buildLocationParams = () => {
    const l = locationRef.current
    const params: Record<string, string | number> = {}
    if (l.province_id) params.province_id = l.province_id
    if (l.district_id) params.district_id = l.district_id
    if (l.palika_id) params.palika_id = l.palika_id
    if (l.ward_id) params.ward_id = l.ward_id
    return params
  }

  const { data: inventory, loading: loadingInv, refresh: refreshInventory } = usePageData<InventoryItem[]>(
    'inventory',
    async () => {
      try {
        const { data: res } = await api.get<{ data: InventoryItem[] }>(endpoints.inventory.list, { params: buildLocationParams() })
        return res.data ?? []
      } catch (err) {
        console.error(err)
        return []
      }
    },
  )

  const { data: assets, loading: loadingAssets, refresh: refreshAssets } = usePageData<AssetRow[]>(
    'assets',
    async () => {
      try {
        const { data: res } = await api.get<{ data: AssetRow[] }>(endpoints.inventory.assets, { params: buildLocationParams() })
        return res.data ?? []
      } catch (err) {
        console.error(err)
        return []
      }
    },
  )

  useEffect(() => {
    refreshInventory()
    refreshAssets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location])

  // Load custom added items from localStorage for local persistence
  const [localItems] = useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('swms_local_inventory')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const inventoryRows = [...(inventory?.length ? inventory : fallbackInventory), ...localItems]
  const assetRows = assets?.length ? assets : fallbackAssets

  const filteredInventory = inventoryRows.filter((item) => {
    const minQty = item.min_quantity ?? item.reorder_level ?? 10
    const calculatedStatus = item.quantity === 0 ? 'out_of_stock' : (item.quantity <= minQty ? 'low_stock' : 'available')
    const itemStatus = item.status ?? calculatedStatus

    const matchesSearch = [
      item.item_code,
      item.sku,
      item.name,
      item.category,
      item.supplier,
      item.stock_location,
      item.remarks,
      item.description
    ].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())

    const matchesCategory = category === 'All Category' || item.category === category
    const matchesStatus = status === 'All Status' || itemStatus === status.toLowerCase().replace(/\s+/g, '_')
    const matchesLocation =
      (!location.province_id || item.province_id === location.province_id) &&
      (!location.district_id || item.district_id === location.district_id) &&
      (!location.palika_id || item.palika_id === location.palika_id) &&
      (!location.ward_id || item.ward_id === location.ward_id)

    return matchesSearch && matchesCategory && matchesStatus && matchesLocation
  })

  const filteredAssets = assetRows.filter((asset) => {
    const matchesSearch = [asset.name, asset.asset_tag, asset.assigned_to, asset.location].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All Category' || asset.category === category
    const matchesStatus = status === 'All Status' || asset.status === status.toLowerCase().replace(/\s+/g, '_')

    return matchesSearch && matchesCategory && matchesStatus
  })

  const resetFilters = () => {
    setSearch('')
    setCategory('All Category')
    setStatus('All Status')
    setLocation({ province_id: null, district_id: null, palika_id: null, ward_id: null })
  }

  // Calculate dynamic KPIs from the merged inventory register
  const totalStockItemsCount = inventoryRows.reduce((acc, curr) => acc + curr.quantity, 0)
  const lowStockItemsCount = inventoryRows.filter((item) => {
    const minQty = item.min_quantity ?? item.reorder_level ?? 10
    return item.quantity <= minQty
  }).length
  const totalStockValue = inventoryRows.reduce((acc, curr) => acc + (curr.quantity * (curr.unit_price ?? curr.unit_cost ?? 0)), 0)

  const footerTotal = tab === 'inventory' ? inventoryRows.length : assetRows.length
  const currentCount = tab === 'inventory' ? filteredInventory.length : filteredAssets.length

  return (
    <div className="space-y-4">
      <SectionHeader
        title={t('inventory')}
        description={t('monitorStockLevels')}
        actions={
          <>
            <Dropdown
              label={t('stockIn')}
              icon={<Download className="h-4 w-4" />}
              variant="secondary"
              size="sm"
              items={[
                {
                  label: t('stockInEntry'),
                  icon: <Download className="h-4 w-4" />,
                  onClick: () => navigate('/add-inventory'),
                },
              ]}
            />
            <Button variant="secondary" size="sm" onClick={() => navigate('/stock-out')}>
              <Upload className="h-4 w-4" /> {t('stockOut')}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label={t('totalStockItems')} value={totalStockItemsCount.toLocaleString()} icon={Package} variant="blue" status={t('inStock')} />
        <StatCard label={t('lowStockItems')} value={lowStockItemsCount.toString()} icon={AlertTriangle} variant="rose" status={t('critical')} />
        <StatCard label={t('stockValue')} value={`${t('currencyRs')} ${totalStockValue.toLocaleString()}`} icon={Warehouse} variant="emerald" status={t('assets')} />
        <StatCard label={t('issuedAssets')} value="28" icon={Upload} variant="purple" status={t('deployed')} />
        <StatCard label={t('reorderRequests')} value={lowStockItemsCount.toString()} icon={TrendingDown} variant="amber" status={t('pending')} />
      </div>

      <FilterPanel
        title={tab === 'inventory' ? t('searchInventory') : t('searchAssets')}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={tab === 'inventory' ? t('searchInventoryPlaceholder') : t('searchAssetsPlaceholder')}
        onReset={resetFilters}
        filters={
          <>
            <FilterPanelSelect
              label={t('category')}
              value={category}
              onChange={setCategory}
              options={tab === 'inventory' ? ['All Category', 'Pipe', 'Valve', 'Meter', 'Fitting', 'Consumable', 'Equipment', 'Tools', 'Office Supplies'] : ['All Category', 'Field Tool', 'Workshop', 'Device']}
            />
            <FilterPanelSelect
              label={t('status')}
              value={status}
              onChange={setStatus}
              options={tab === 'inventory' ? ['All Status', 'Available', 'Low Stock', 'Out Of Stock'] : ['All Status', 'Available', 'Low Stock', 'Issued']}
            />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{t('location')}</span>
              <LocationFilter value={location} onChange={setLocation} />
            </div>
          </>
        }
      />

      <Panel
        title={tab === 'inventory' ? t('stockRegister') : t('assetRegister')}
        description={tab === 'inventory' ? t('trackPartsMaterials') : t('trackFieldDevices')}
        actions={
          <SegmentedTabs
            value={tab}
            onChange={(value) => {
              setTab(value)
              resetFilters()
            }}
            items={[
              { value: 'inventory', label: t('inventory'), icon: Package },
              { value: 'assets', label: t('assets'), icon: Warehouse },
            ]}
          />
        }
        footer={<TableFooter from={currentCount ? 1 : 0} to={currentCount} total={footerTotal} pages={tab === 'inventory' ? Math.ceil(footerTotal / 15) : 8} />}
      >

        {tab === 'inventory' ? (
          <DataTable<InventoryItem>
            loading={loadingInv && !inventory}
            data={filteredInventory}
            keyField="id"
            columns={[
              { 
                key: 'item_code', 
                header: t('itemId'),
                render: (row) => row.item_code || row.sku || `INV-${row.id}`
              },
              { key: 'name', header: t('itemName') },
              { key: 'category', header: t('category') },
              { key: 'unit', header: t('unit') },
              {
                key: 'quantity',
                header: t('quantity'),
                render: (row) => (
                  <span className="font-semibold text-slate-900">
                    {row.quantity}
                  </span>
                ),
              },
              { 
                key: 'unit_price', 
                header: t('unitCost'), 
                render: (row) => `${t('currencyRs')} ${Number(row.unit_price ?? row.unit_cost ?? 0).toLocaleString()}` 
              },
              { 
                key: 'total_cost', 
                header: t('totalCost'), 
                render: (row) => {
                  const qty = row.quantity ?? 0
                  const price = row.unit_price ?? row.unit_cost ?? 0
                  const total = qty * price
                  return `${t('currencyRs')} ${total.toLocaleString()}`
                } 
              },
              { key: 'supplier', header: t('supplierName'), render: (row) => row.supplier ?? '-' },
              { key: 'purchase_date', header: t('dateOfPurchase'), render: (row) => row.purchase_date || row.last_updated || '-' },
              { key: 'stock_location', header: t('stockLocation'), render: (row) => row.stock_location ?? '-' },
              {
                key: 'status',
                header: t('stockStatus'),
                render: (row) => {
                  const minQty = row.min_quantity ?? row.reorder_level ?? 10
                  const calculatedStatus = row.quantity === 0 ? 'out_of_stock' : (row.quantity <= minQty ? 'low_stock' : 'available')
                  const finalStatus = row.status ?? calculatedStatus
                  return <StatusBadge status={finalStatus} />
                },
              },
              { key: 'remarks', header: t('remarks'), render: (row) => row.remarks || row.description || '-' },
              {
                key: 'action',
                header: t('action'),
                render: (row) => (
                  <RowActions
                    label={row.name}
                    onView={() => window.alert(`Item details:\n\nID: ${row.item_code || row.sku || row.id}\nName: ${row.name}\nCategory: ${row.category}\nUnit: ${row.unit}\nQuantity: ${row.quantity}\nUnit Cost: Rs. ${row.unit_price ?? 0}\nTotal Cost: Rs. ${(row.quantity * (row.unit_price ?? 0)).toLocaleString()}\nSupplier: ${row.supplier ?? '-'}\nDate of Purchase: ${row.purchase_date ?? '-'}\nStock Location: ${row.stock_location ?? '-'}\nRemarks: ${row.remarks ?? '-'}`)}
                    onEdit={() => window.alert(`Edit item ${row.name}`)}
                    onDelete={() => window.confirm(`Delete item ${row.name}?`) && window.alert('Delete action is not implemented.')}
                  />
                ),
              },
            ]}
          />
        ) : (
          <DataTable<AssetRow>
            loading={loadingAssets && !assets}
            data={filteredAssets}
            keyField="id"
            columns={[
              { key: 'asset_tag', header: t('assetTag') },
              { key: 'name', header: t('assetName') },
              { key: 'category', header: t('category') },
              { key: 'assigned_to', header: t('assignedTo') },
              { key: 'location', header: t('location') },
              { key: 'status', header: t('status'), render: (row) => <StatusBadge status={row.status} /> },
              {
                key: 'action',
                header: t('action'),
                render: (row) => (
                  <RowActions
                    label={row.name}
                    onView={() => window.alert(`${t('viewAsset')} ${row.name}`)}
                    onEdit={() => window.alert(`${t('editAsset')} ${row.name}`)}
                    onDelete={() => window.confirm(`${t('deleteAssetConfirm')} ${row.name}?`) && window.alert(t('deleteNotImplemented'))}
                  />
                ),
              },
            ]}
          />
        )}

      </Panel>
    </div>
  )
}
