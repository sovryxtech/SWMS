import { useState, useRef, useEffect } from 'react'
import {
  MapPin,
  Layers,
  ZoomIn,
  ZoomOut,
  Locate,
  ChevronDown,
  Search,
  Filter,
  RotateCcw,
  Edit,
  Wrench,
  History,
  AlertTriangle,
  Plus,
  FileText,
  Map,
  Activity,
  Droplets,
  Settings,
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { StatCard } from '@/components/shared'

// Fix for default marker icons in Leaflet with Vite
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

L.Marker.prototype.options.icon = DefaultIcon

/* ── Map Data & Icons ──────────────────────────────────────────── */

// Default center (example: Kathmandu, Nepal - adjust as needed)
const mapCenter: [number, number] = [27.7172, 85.324]

// Custom icons for different asset types
const createCustomIcon = (color: string, iconText: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        font-weight: bold;
        color: white;
        font-size: 14px;
      ">${iconText}</div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}

// Mock GIS data
const pipelineRoutes = [
  {
    id: 'PL-102',
    name: 'Pipeline #PL-102',
    coordinates: [
      [27.7172, 85.324] as [number, number],
      [27.7182, 85.326] as [number, number],
      [27.7192, 85.328] as [number, number],
      [27.7202, 85.330] as [number, number],
    ],
    type: 'Distribution Line',
    diameter: '150 mm',
    material: 'HDPE',
    length: '850 m',
    status: 'Active',
    ward: 'No. 5',
    zone: 'Zone A',
    installed: 'May 12, 2024',
    inspection: 'May 20, 2024',
    color: '#06b6d4',
  },
  {
    id: 'PL-103',
    name: 'Pipeline #PL-103',
    coordinates: [
      [27.7150, 85.322] as [number, number],
      [27.7165, 85.325] as [number, number],
      [27.7175, 85.327] as [number, number],
    ],
    type: 'Main Line',
    diameter: '200 mm',
    material: 'DI',
    length: '1200 m',
    status: 'Active',
    ward: 'No. 4',
    zone: 'Zone B',
    installed: 'Mar 8, 2024',
    inspection: 'May 15, 2024',
    color: '#0891b2',
  },
]

const waterTanks = [
  { id: 'TK-01', name: 'Tank #TK-01', position: [27.7200, 85.330] as [number, number], capacity: '500 KL', status: 'Operational' },
  { id: 'TK-02', name: 'Tank #TK-02', position: [27.7140, 85.320] as [number, number], capacity: '750 KL', status: 'Operational' },
]

const pumpStations = [
  { id: 'PS-01', name: 'Pump Station #PS-01', position: [27.7160, 85.323] as [number, number], capacity: '200 HP', status: 'Running' },
  { id: 'PS-02', name: 'Pump Station #PS-02', position: [27.7190, 85.329] as [number, number], capacity: '150 HP', status: 'Running' },
]

const valvePoints = [
  { id: 'VL-01', name: 'Valve #VL-01', position: [27.7175, 85.325] as [number, number], type: 'Gate Valve', status: 'Active' },
  { id: 'VL-02', name: 'Valve #VL-02', position: [27.7185, 85.327] as [number, number], type: 'Check Valve', status: 'Active' },
]

const consumerLocations = [
  { id: 'CS-001', name: 'Consumer #CS-001', position: [27.7168, 85.324] as [number, number], code: 'C-12345', status: 'Active' },
  { id: 'CS-002', name: 'Consumer #CS-002', position: [27.7178, 85.326] as [number, number], code: 'C-12346', status: 'Active' },
  { id: 'CS-003', name: 'Consumer #CS-003', position: [27.7188, 85.328] as [number, number], code: 'C-12347', status: 'Active' },
]

const leakageWarnings = [
  { id: 'LK-01', name: 'Leakage Alert #LK-01', position: [27.7195, 85.329] as [number, number], severity: 'High', reported: 'Today' },
]

// Map controller component to handle zoom and center changes
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  
  useEffect(() => {
    map.setView(center, zoom)
  }, [center, zoom, map])
  
  return null
}

/* ── Mock Data ─────────────────────────────────────────────────── */

const statsCards = [
  {
    label: 'Total Pipelines',
    value: '2,450 km',
    icon: Activity,
    variant: 'blue' as const,
    status: 'Active',
  },
  {
    label: 'Water Tanks',
    value: '124',
    icon: Droplets,
    variant: 'cyan' as const,
    status: 'Operational',
  },
  {
    label: 'Pump Stations',
    value: '56',
    icon: Settings,
    variant: 'emerald' as const,
    status: 'Running',
  },
  {
    label: 'Active Meters',
    value: '13,982',
    icon: Activity,
    variant: 'amber' as const,
    status: 'Connected',
  },
  {
    label: 'Valves',
    value: '1,256',
    icon: Settings,
    variant: 'rose' as const,
    status: 'Active',
  },
  {
    label: 'Leakage Reports',
    value: '86',
    icon: AlertTriangle,
    variant: 'purple' as const,
    status: 'Critical',
  },
]

const gisLayers = [
  { id: 'consumers', label: 'Consumers', checked: true, color: '#3b82f6' },
  { id: 'pipelines', label: 'Water Pipelines', checked: true, color: '#06b6d4' },
  { id: 'tanks', label: 'Tanks', checked: true, color: '#10b981' },
  { id: 'pumps', label: 'Pump Stations', checked: true, color: '#f59e0b' },
  { id: 'valves', label: 'Valves', checked: true, color: '#f43f5e' },
  { id: 'meters', label: 'Meters', checked: true, color: '#a855f7' },
  { id: 'complaints', label: 'Complaints', checked: false, color: '#f97316' },
  { id: 'ward', label: 'Ward Boundary', checked: true, color: '#64748b' },
  { id: 'satellite', label: 'Satellite View', checked: false, color: '#9ca3af' },
]

const quickActions = [
  { label: 'Add Consumer Location', icon: MapPin, iconBg: 'bg-blue-500' },
  { label: 'Add Pipeline', icon: Activity, iconBg: 'bg-cyan-500' },
  { label: 'Add Asset', icon: Plus, iconBg: 'bg-emerald-500' },
  { label: 'Report Leakage', icon: AlertTriangle, iconBg: 'bg-rose-500' },
  { label: 'Update Location', icon: Locate, iconBg: 'bg-amber-500' },
]

const gisReports = [
  { label: 'Infrastructure Report', icon: FileText },
  { label: 'Ward Coverage', icon: Map },
  { label: 'Leakage Heatmap', icon: AlertTriangle },
  { label: 'Expansion Planning', icon: Activity },
]

/* ── Component ─────────────────────────────────────────────────── */

export default function GISNetworkPage() {
  const [selectedAsset, setSelectedAsset] = useState<any>(null)
  const [layers, setLayers] = useState(gisLayers)
  const [opacity, setOpacity] = useState(80)
  const [mapCenter, setMapCenter] = useState<[number, number]>([27.7172, 85.324])
  const [mapZoom, setMapZoom] = useState(14)
  const mapRef = useRef<any>(null)

  const toggleLayer = (id: string) => {
    setLayers(layers.map((l) => (l.id === id ? { ...l, checked: !l.checked } : l)))
  }

  const handleZoomIn = () => {
    setMapZoom((prev) => Math.min(prev + 1, 18))
  }

  const handleZoomOut = () => {
    setMapZoom((prev) => Math.max(prev - 1, 10))
  }

  const handleLocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude])
          setMapZoom(16)
        },
        () => {
          alert('Unable to retrieve your location')
        }
      )
    }
  }

  const handleAssetClick = (asset: any) => {
    setSelectedAsset(asset)
  }

  // Check which layers are enabled
  const showConsumers = layers.find((l) => l.id === 'consumers')?.checked
  const showPipelines = layers.find((l) => l.id === 'pipelines')?.checked
  const showTanks = layers.find((l) => l.id === 'tanks')?.checked
  const showPumps = layers.find((l) => l.id === 'pumps')?.checked
  const showValves = layers.find((l) => l.id === 'valves')?.checked
  const showMeters = layers.find((l) => l.id === 'meters')?.checked
  const showComplaints = layers.find((l) => l.id === 'complaints')?.checked

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Geospatial Asset Management</h1>
        <p className="mt-1 text-sm text-slate-500">Manage and visualize water infrastructure</p>
      </div>

      {/* ── Statistics Cards (Moved to Top) ──────────────────────── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {statsCards.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            variant={stat.variant}
            status={stat.status}
          />
        ))}
      </div>

      {/* ── Filter Bar ──────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
            <option>All Wards</option>
            <option>Ward No. 1</option>
            <option>Ward No. 2</option>
            <option>Ward No. 3</option>
            <option>Ward No. 4</option>
            <option>Ward No. 5</option>
          </select>

          <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
            <option>Asset Type</option>
            <option>Pipelines</option>
            <option>Tanks</option>
            <option>Pump Stations</option>
            <option>Valves</option>
            <option>Meters</option>
          </select>

          <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
            <option>Status</option>
            <option>Active</option>
            <option>Inactive</option>
            <option>Maintenance</option>
            <option>Critical</option>
          </select>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search assets on map..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 shadow-sm transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <Filter className="h-4 w-4" />
            Filter
          </button>

          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* ── Map Section ─────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr_320px]">
        {/* Left Panel: GIS Layers */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">GIS Layers</h3>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {layers.map((layer) => (
                <label
                  key={layer.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={layer.checked}
                    onChange={() => toggleLayer(layer.id)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20"
                  />
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="flex-1 text-sm text-slate-700">{layer.label}</span>
                </label>
              ))}
            </div>

            <div className="mt-6">
              <label className="text-xs font-medium text-slate-700">Opacity</label>
              <input
                type="range"
                min="0"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200"
              />
              <div className="mt-1 text-xs text-slate-500">{opacity}%</div>
            </div>
          </div>
        </div>

        {/* Center: Map */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="relative h-[600px]">
            {/* Leaflet Map */}
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: '100%', width: '100%' }}
              ref={mapRef}
              zoomControl={false}
            >
              <MapController center={mapCenter} zoom={mapZoom} />
              
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Pipelines */}
              {showPipelines && pipelineRoutes.map((pipeline) => (
                <Polyline
                  key={pipeline.id}
                  positions={pipeline.coordinates}
                  color={pipeline.color}
                  weight={4}
                  opacity={opacity / 100}
                  eventHandlers={{
                    click: () => handleAssetClick(pipeline),
                  }}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="text-sm font-semibold text-slate-900">{pipeline.name}</h4>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Type:</span>
                          <span className="font-medium">{pipeline.type}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Diameter:</span>
                          <span className="font-medium">{pipeline.diameter}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Material:</span>
                          <span className="font-medium">{pipeline.material}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Length:</span>
                          <span className="font-medium">{pipeline.length}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Status:</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                            {pipeline.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Polyline>
              ))}

              {/* Water Tanks */}
              {showTanks && waterTanks.map((tank) => (
                <Marker
                  key={tank.id}
                  position={tank.position}
                  icon={createCustomIcon('#10b981', 'T')}
                  eventHandlers={{
                    click: () => handleAssetClick(tank),
                  }}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="text-sm font-semibold text-slate-900">{tank.name}</h4>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Capacity:</span>
                          <span className="font-medium">{tank.capacity}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Status:</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                            {tank.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Pump Stations */}
              {showPumps && pumpStations.map((pump) => (
                <Marker
                  key={pump.id}
                  position={pump.position}
                  icon={createCustomIcon('#f59e0b', 'P')}
                  eventHandlers={{
                    click: () => handleAssetClick(pump),
                  }}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="text-sm font-semibold text-slate-900">{pump.name}</h4>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Capacity:</span>
                          <span className="font-medium">{pump.capacity}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Status:</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                            {pump.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Valves */}
              {showValves && valvePoints.map((valve) => (
                <Marker
                  key={valve.id}
                  position={valve.position}
                  icon={createCustomIcon('#f43f5e', 'V')}
                  eventHandlers={{
                    click: () => handleAssetClick(valve),
                  }}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="text-sm font-semibold text-slate-900">{valve.name}</h4>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Type:</span>
                          <span className="font-medium">{valve.type}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Status:</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                            {valve.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Consumers */}
              {showConsumers && consumerLocations.map((consumer) => (
                <Marker
                  key={consumer.id}
                  position={consumer.position}
                  eventHandlers={{
                    click: () => handleAssetClick(consumer),
                  }}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="text-sm font-semibold text-slate-900">{consumer.name}</h4>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Code:</span>
                          <span className="font-medium">{consumer.code}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Status:</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                            {consumer.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Leakage Warnings */}
              {showComplaints && leakageWarnings.map((leak) => (
                <Circle
                  key={leak.id}
                  center={leak.position}
                  radius={50}
                  pathOptions={{
                    color: '#ef4444',
                    fillColor: '#ef4444',
                    fillOpacity: 0.3,
                  }}
                  eventHandlers={{
                    click: () => handleAssetClick(leak),
                  }}
                >
                  <Popup>
                    <div className="p-2">
                      <h4 className="text-sm font-semibold text-rose-900">{leak.name}</h4>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Severity:</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                            {leak.severity}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500">Reported:</span>
                          <span className="font-medium">{leak.reported}</span>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Circle>
              ))}
            </MapContainer>

            {/* Map Controls */}
            <div className="absolute right-4 top-4 z-[1000] flex flex-col gap-2">
              <button
                type="button"
                onClick={handleZoomIn}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <ZoomIn className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <ZoomOut className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <Layers className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleLocate}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <Locate className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel: Asset Details */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Asset Details</h3>
          </div>
          <div className="p-5">
            {selectedAsset ? (
              <>
                <div className="mb-4">
                  <h4 className="text-lg font-semibold text-slate-900">{selectedAsset.name}</h4>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {selectedAsset.status}
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  {selectedAsset.type && (
                    <div>
                      <span className="text-slate-500">Type:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.type}</p>
                    </div>
                  )}
                  {selectedAsset.diameter && (
                    <div>
                      <span className="text-slate-500">Diameter:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.diameter}</p>
                    </div>
                  )}
                  {selectedAsset.material && (
                    <div>
                      <span className="text-slate-500">Material:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.material}</p>
                    </div>
                  )}
                  {selectedAsset.length && (
                    <div>
                      <span className="text-slate-500">Length:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.length}</p>
                    </div>
                  )}
                  {selectedAsset.capacity && (
                    <div>
                      <span className="text-slate-500">Capacity:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.capacity}</p>
                    </div>
                  )}
                  {selectedAsset.code && (
                    <div>
                      <span className="text-slate-500">Consumer Code:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.code}</p>
                    </div>
                  )}
                  {selectedAsset.installed && (
                    <div>
                      <span className="text-slate-500">Installed Date:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.installed}</p>
                    </div>
                  )}
                  {selectedAsset.ward && (
                    <div>
                      <span className="text-slate-500">Ward:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.ward}</p>
                    </div>
                  )}
                  {selectedAsset.zone && (
                    <div>
                      <span className="text-slate-500">Pressure Zone:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.zone}</p>
                    </div>
                  )}
                  {selectedAsset.inspection && (
                    <div>
                      <span className="text-slate-500">Last Inspection:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.inspection}</p>
                    </div>
                  )}
                  {selectedAsset.severity && (
                    <div>
                      <span className="text-slate-500">Severity:</span>
                      <p className="mt-1 font-medium text-rose-900">{selectedAsset.severity}</p>
                    </div>
                  )}
                  {selectedAsset.reported && (
                    <div>
                      <span className="text-slate-500">Reported:</span>
                      <p className="mt-1 font-medium text-slate-900">{selectedAsset.reported}</p>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-2">
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    <Edit className="h-4 w-4" />
                    Edit Asset
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Wrench className="h-4 w-4" />
                    Maintenance
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <History className="h-4 w-4" />
                    View History
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Report Issue
                  </button>
                </div>
              </>
            ) : (
              <div className="py-8 text-center">
                <MapPin className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-4 text-sm text-slate-500">Select an asset on the map to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom Section ──────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                type="button"
                className="flex flex-col items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-center transition hover:border-blue-200 hover:bg-blue-50"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${action.iconBg} shadow-sm`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs font-medium leading-tight text-slate-700">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* GIS Reports */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">GIS Reports</h3>
          </div>
          <div className="divide-y divide-slate-100 p-2">
            {gisReports.map((report) => (
              <button
                key={report.label}
                type="button"
                className="flex w-full items-center gap-4 rounded-lg p-3 text-left transition hover:bg-slate-50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <report.icon className="h-5 w-5 text-blue-600" />
                </div>
                <span className="flex-1 text-sm font-medium text-slate-700">
                  {report.label}
                </span>
                <ChevronDown className="h-4 w-4 -rotate-90 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
