import { useState } from 'react'
import { AlertTriangle, Download, Package, Plus, RefreshCw, TrendingDown, Upload, Warehouse } from 'lucide-react'
import {
  FilterSelect,
  MetricCard,
  Panel,
  RowActions,
  SearchBox,
  SectionHeader,
  SegmentedTabs,
  TableFooter,
  Toolbar,
} from '@/components/admin'
import { Button } from '@/components/ui'
import { DataTable } from '@/components/shared'
import { StatusBadge } from '@/components/shared'
import { useQuery } from '@/hooks'
import api from '@/services/api'
import { endpoints } from '@/services/endpoints'

interface InventoryItem {
  id: number
  name: string
  sku: string
  quantity: number
  unit: string
  category: string
  reorder_level?: number
  stock_value?: number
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
  { id: 1, sku: 'PIPE-15-PPR', name: '15mm PPR Pipe', category: 'Pipe', quantity: 12, unit: 'mtr', reorder_level: 25, stock_value: 9600, last_updated: 'May 24, 2024', status: 'low_stock' },
  { id: 2, sku: 'VALVE-20-GI', name: '20mm Valve', category: 'Valve', quantity: 5, unit: 'pcs', reorder_level: 18, stock_value: 7500, last_updated: 'May 24, 2024', status: 'low_stock' },
  { id: 3, sku: 'MTR-15-DOM', name: 'Water Meter 15mm', category: 'Meter', quantity: 3, unit: 'pcs', reorder_level: 20, stock_value: 13500, last_updated: 'May 23, 2024', status: 'low_stock' },
  { id: 4, sku: 'PIPE-25-PPR', name: 'PPR Pipe 25mm', category: 'Pipe', quantity: 8, unit: 'mtr', reorder_level: 20, stock_value: 8800, last_updated: 'May 23, 2024', status: 'low_stock' },
  { id: 5, sku: 'MTR-20-COM', name: 'Water Meter 20mm', category: 'Meter', quantity: 47, unit: 'pcs', reorder_level: 15, stock_value: 258500, last_updated: 'May 22, 2024', status: 'available' },
  { id: 6, sku: 'CLAMP-15', name: 'Meter Clamp 15mm', category: 'Fitting', quantity: 84, unit: 'pcs', reorder_level: 30, stock_value: 16800, last_updated: 'May 22, 2024', status: 'available' },
  { id: 7, sku: 'TAPE-PTFE', name: 'PTFE Tape', category: 'Consumable', quantity: 126, unit: 'roll', reorder_level: 40, stock_value: 6300, last_updated: 'May 21, 2024', status: 'available' },
  { id: 8, sku: 'BOX-MTR', name: 'Meter Chamber Box', category: 'Fitting', quantity: 22, unit: 'pcs', reorder_level: 12, stock_value: 57200, last_updated: 'May 20, 2024', status: 'available' },
]

const fallbackAssets: AssetRow[] = [
  { id: 1, name: 'Leak Detection Kit', asset_tag: 'AST-2081-001', category: 'Field Tool', assigned_to: 'Prakash Bhatta', location: 'Ward No. 7', status: 'issued' },
  { id: 2, name: 'Pipe Cutting Machine', asset_tag: 'AST-2081-002', category: 'Workshop', assigned_to: 'Store Room', location: 'Central Store', status: 'available' },
  { id: 3, name: 'Portable Pressure Gauge', asset_tag: 'AST-2081-003', category: 'Field Tool', assigned_to: 'Kiran K.C.', location: 'Ward No. 3', status: 'issued' },
  { id: 4, name: 'Handheld Scanner', asset_tag: 'AST-2081-004', category: 'Device', assigned_to: 'Meter Reader Team', location: 'Field Office', status: 'available' },
]

export default function InventoryPage() {
  const [tab, setTab] = useState<'inventory' | 'assets'>('inventory')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Category')
  const [status, setStatus] = useState('All Status')

  const { data: inventory, initialLoading: loadingInv } = useQuery({
    key: 'inventory-list',
    enabled: tab === 'inventory',
    fetcher: async () => {
      const { data: res } = await api.get<{ data: InventoryItem[] }>(endpoints.inventory.list)
      return res.data ?? []
    },
  })

  const { data: assets, initialLoading: loadingAssets } = useQuery({
    key: 'assets-list',
    enabled: tab === 'assets',
    fetcher: async () => {
      const { data: res } = await api.get<{ data: AssetRow[] }>(endpoints.inventory.assets)
      return res.data ?? []
    },
  })

  const inventoryRows = inventory?.length ? inventory : fallbackInventory
  const assetRows = assets?.length ? assets : fallbackAssets

  const filteredInventory = inventoryRows.filter((item) => {
    const itemStatus = item.status ?? (item.quantity <= (item.reorder_level ?? 10) ? 'low_stock' : 'available')
    const matchesSearch = [item.sku, item.name, item.category].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All Category' || item.category === category
    const matchesStatus = status === 'All Status' || itemStatus === status.toLowerCase().replace(/\s+/g, '_')

    return matchesSearch && matchesCategory && matchesStatus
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
  }

  const footerTotal = tab === 'inventory' ? 542 : 64
  const currentCount = tab === 'inventory' ? filteredInventory.length : filteredAssets.length

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Inventory Control"
        description="Monitor stock levels, asset assignment, and low-stock replenishment."
        actions={
          <>
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" /> Add Item
            </Button>
            <Button variant="secondary" size="sm">
              <Download className="h-4 w-4" /> Stock In
            </Button>
            <Button variant="secondary" size="sm">
              <Upload className="h-4 w-4" /> Stock Out
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total Stock Items" value="542" icon={Package} tone="blue" />
        <MetricCard label="Low Stock Items" value="15" icon={AlertTriangle} tone="rose" />
        <MetricCard label="Stock Value" value="Rs. 42,80,500" icon={Warehouse} tone="emerald" />
        <MetricCard label="Issued Assets" value="28" icon={Upload} tone="violet" />
        <MetricCard label="Reorder Requests" value="9" icon={TrendingDown} tone="amber" />
      </div>

      <Panel
        title={tab === 'inventory' ? 'Stock Register' : 'Asset Register'}
        description={tab === 'inventory' ? 'Track parts, materials, meters, and consumables.' : 'Track field tools, devices, and assigned operational assets.'}
        actions={
          <SegmentedTabs
            value={tab}
            onChange={(value) => {
              setTab(value)
              resetFilters()
            }}
            items={[
              { value: 'inventory', label: 'Inventory', icon: Package },
              { value: 'assets', label: 'Assets', icon: Warehouse },
            ]}
          />
        }
        footer={<TableFooter from={currentCount ? 1 : 0} to={currentCount} total={footerTotal} pages={tab === 'inventory' ? 68 : 8} />}
      >
        <Toolbar>
          <SearchBox value={search} onChange={setSearch} placeholder={tab === 'inventory' ? 'Search by SKU, item or category...' : 'Search by asset, tag, assignee or location...'} />
          <FilterSelect
            value={category}
            onChange={setCategory}
            options={tab === 'inventory' ? ['All Category', 'Pipe', 'Valve', 'Meter', 'Fitting', 'Consumable'] : ['All Category', 'Field Tool', 'Workshop', 'Device']}
          />
          <FilterSelect value={status} onChange={setStatus} options={['All Status', 'Available', 'Low Stock', 'Issued']} />
          <Button variant="secondary" size="sm" onClick={resetFilters}>
            <RefreshCw className="h-4 w-4" /> Reset
          </Button>
        </Toolbar>

        {tab === 'inventory' ? (
          <DataTable<InventoryItem>
            loading={loadingInv && !inventory}
            data={filteredInventory}
            keyField="id"
            columns={[
              { key: 'sku', header: 'SKU' },
              { key: 'name', header: 'Item Name' },
              { key: 'category', header: 'Category' },
              {
                key: 'quantity',
                header: 'Available',
                render: (row) => (
                  <span className="font-semibold text-slate-900">
                    {row.quantity} {row.unit}
                  </span>
                ),
              },
              { key: 'reorder_level', header: 'Reorder Level', render: (row) => `${row.reorder_level ?? 10} ${row.unit}` },
              { key: 'stock_value', header: 'Stock Value', render: (row) => `Rs. ${Number(row.stock_value ?? 0).toLocaleString()}` },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <StatusBadge status={row.status ?? (row.quantity <= (row.reorder_level ?? 10) ? 'low_stock' : 'available')} />,
              },
              { key: 'last_updated', header: 'Updated', render: (row) => row.last_updated ?? '-' },
              {
                key: 'action',
                header: 'Action',
                render: (row) => (
                  <RowActions
                    label={row.name}
                    onView={() => window.alert(`View item ${row.name}`)}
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
              { key: 'asset_tag', header: 'Asset Tag' },
              { key: 'name', header: 'Asset Name' },
              { key: 'category', header: 'Category' },
              { key: 'assigned_to', header: 'Assigned To' },
              { key: 'location', header: 'Location' },
              { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              {
                key: 'action',
                header: 'Action',
                render: (row) => (
                  <RowActions
                    label={row.name}
                    onView={() => window.alert(`View asset ${row.name}`)}
                    onEdit={() => window.alert(`Edit asset ${row.name}`)}
                    onDelete={() => window.confirm(`Delete asset ${row.name}?`) && window.alert('Delete action is not implemented.')}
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
