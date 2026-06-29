import { MapPin } from 'lucide-react'
import { PageHeader } from '@/components/ui'
import { useT } from '@/i18n'
import { usePageData } from '@/hooks/usePageData'
import api from '@/services/api'
import { endpoints } from '@/services/endpoints'

export default function GisPage() {
  const t = useT()
  const { data, loading } = usePageData('gis-map-data', async () => {
    const { data: res } = await api.get<{ data: unknown }>(endpoints.gis.mapData)
    return res.data
  })

  const points = Array.isArray(data) ? data : []

  return (
    <div className="space-y-6">
      <PageHeader title={t('gisMap')} subtitle="Consumer locations and service area data" />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-sky-100 to-cyan-50">
            <div className="text-center">
              <MapPin className="mx-auto h-12 w-12 text-sky-600" />
              <p className="mt-3 font-semibold text-slate-700">Map visualization</p>
              <p className="text-sm text-slate-500">
                {points.length} location{points.length !== 1 ? 's' : ''} loaded from API
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-sm font-bold">Locations</h3>
          </div>
          <div className="max-h-80 overflow-y-auto p-3">
            {loading && <p className="text-sm text-slate-500">Loading…</p>}
            {!loading && !points.length && (
              <p className="text-sm text-slate-500">No map data available.</p>
            )}
            {points.slice(0, 20).map((p: Record<string, unknown>, i) => (
              <div
                key={i}
                className="mb-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <p className="font-semibold text-slate-800">
                  {String(p.name ?? p.consumer_code ?? `Point ${i + 1}`)}
                </p>
                <p className="text-slate-500">
                  {p.latitude != null && p.longitude != null
                    ? `${p.latitude}, ${p.longitude}`
                    : t('mapLocationNotSet')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
