import { Gauge, RefreshCw } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/shared/DataTable'
import type { MeterReading } from '@/types'

const dummyReadings: MeterReading[] = [
  { id: 1, meter_id: 10, consumer_id: 101, reader_id: 31, previous_reading: 120, current_reading: 145, consumption: 25, reading_date: '2026-05-31', meter_image: null, latitude: 27.7172, longitude: 85.324, is_synced: true, source: 'mobile' },
  { id: 2, meter_id: 11, consumer_id: 102, reader_id: 32, previous_reading: 300, current_reading: 338, consumption: 38, reading_date: '2026-05-31', meter_image: null, latitude: 27.672, longitude: 85.320, is_synced: false, source: 'offline' },
]

export default function MeterReadingPage() {
  const data = dummyReadings
  const initialLoading = false

  const handleSync = () => {
    window.alert('Demo sync completed')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meter Reading"
        subtitle="Field readings and offline sync"
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleSync}>
              <RefreshCw className="h-4 w-4" /> Sync
            </Button>
            <Button variant="primary" size="sm">
              <Gauge className="h-4 w-4" /> New Reading
            </Button>
          </div>
        }
      />

      <div className="card overflow-hidden">
        <DataTable<MeterReading>
          loading={initialLoading}
          data={data ?? []}
          keyField="id"
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'consumer_id', header: 'Consumer' },
            { key: 'previous_reading', header: 'Previous' },
            { key: 'current_reading', header: 'Current' },
            { key: 'consumption', header: 'Units' },
            { key: 'reading_date', header: 'Date' },
            {
              key: 'is_synced',
              header: 'Synced',
              render: (row) => (
                <span className={`badge ${row.is_synced ? 'badge-success' : 'badge-warning'}`}>
                  {row.is_synced ? 'Yes' : 'Pending'}
                </span>
              ),
            },
          ]}
        />
      </div>
    </div>
  )
}
