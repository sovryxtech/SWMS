import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { Consumer } from '@/types'

const dummyConsumers: Consumer[] = [
  { id: 1, consumer_code: 'C-1001', name: 'Sita Rai', citizenship_number: '12-01-001', phone: '9800001001', email: 'sita@example.com', address: 'Ward 3, Kathmandu', ward_number: '3', municipality: 'Kathmandu Metro', district: 'Kathmandu', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'active', connection_date: '2026-01-10', latitude: 27.7172, longitude: 85.324, bills_count: 6, total_billed: 8200, total_paid: 7800, created_at: '2026-01-10' },
  { id: 2, consumer_code: 'C-1002', name: 'Ramesh Gurung', citizenship_number: '12-01-002', phone: '9800001002', email: 'ramesh@example.com', address: 'Ward 4, Lalitpur', ward_number: '4', municipality: 'Lalitpur Metro', district: 'Lalitpur', province: 'Bagmati', connection_type: 'Commercial', connection_status: 'pending', connection_date: '2026-02-18', latitude: 27.672, longitude: 85.320, bills_count: 4, total_billed: 11250, total_paid: 6500, created_at: '2026-02-18' },
  { id: 3, consumer_code: 'C-1003', name: 'Anita Shrestha', citizenship_number: '12-01-003', phone: '9800001003', email: 'anita@example.com', address: 'Ward 7, Bhaktapur', ward_number: '7', municipality: 'Bhaktapur Metro', district: 'Bhaktapur', province: 'Bagmati', connection_type: 'Domestic', connection_status: 'overdue', connection_date: '2025-11-20', latitude: 27.671, longitude: 85.429, bills_count: 8, total_billed: 15600, total_paid: 11000, created_at: '2025-11-20' },
]

export default function ConsumersPage() {
  const [search, setSearch] = useState('')
  const filtered = dummyConsumers.filter((c) =>
    [c.name, c.consumer_code, c.phone, c.ward_number].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consumers"
        subtitle="Register and manage water connection profiles"
        action={
          <Button variant="primary" size="sm">
            <Plus className="h-4 w-4" /> Add Consumer
          </Button>
        }
      />

      <div className="card overflow-hidden">
        <div className="filter-bar">
          <div className="flex flex-1 items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <label className="filter-label">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  className="filter-input w-full pl-9"
                  placeholder="Name, code, phone…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && setSearch(search)}
                />
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => undefined}>
              Search
            </Button>
          </div>
        </div>

        <DataTable<Consumer>
          loading={false}
          data={filtered}
          keyField="id"
          columns={[
            { key: 'consumer_code', header: 'Code' },
            { key: 'name', header: 'Name' },
            { key: 'phone', header: 'Phone' },
            { key: 'ward_number', header: 'Ward' },
            {
              key: 'connection_status',
              header: 'Status',
              render: (row) => <StatusBadge status={row.connection_status} />,
            },
            { key: 'connection_type', header: 'Type' },
          ]}
        />
      </div>
    </div>
  )
}
