import { useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { DataTable } from '@/components/shared/DataTable'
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
}

export default function InventoryPage() {
  const [tab, setTab] = useState<'inventory' | 'assets'>('inventory')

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
      const { data: res } = await api.get<{ data: Record<string, unknown>[] }>(
        endpoints.inventory.assets
      )
      return res.data ?? []
    },
  })

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory & Assets" subtitle="Stock and asset tracking" />

      <div className="tab-bar rounded-t-lg border border-b-0 border-slate-200">
        {(['inventory', 'assets'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`tab-btn capitalize ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden rounded-t-none border-t-0">
        {tab === 'inventory' ? (
          <DataTable<InventoryItem>
            loading={loadingInv}
            data={inventory ?? []}
            keyField="id"
            columns={[
              { key: 'sku', header: 'SKU' },
              { key: 'name', header: 'Item' },
              { key: 'category', header: 'Category' },
              { key: 'quantity', header: 'Qty' },
              { key: 'unit', header: 'Unit' },
            ]}
          />
        ) : (
          <DataTable
            loading={loadingAssets}
            data={(assets ?? []) as Record<string, unknown>[]}
            keyField="id"
            columns={[
              { key: 'id', header: 'ID' },
              { key: 'name', header: 'Name' },
              { key: 'asset_tag', header: 'Tag' },
              { key: 'status', header: 'Status' },
            ]}
          />
        )}
      </div>
    </div>
  )
}
