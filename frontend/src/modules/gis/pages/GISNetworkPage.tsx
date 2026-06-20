import { useState, useRef, useEffect } from 'react'
import {
  MapPin, ZoomIn, ZoomOut, Locate, ChevronDown, Search, Filter, RotateCcw,
  Edit, Wrench, History, AlertTriangle, Plus, FileText, Map, Activity,
  Droplets, Settings, Loader2, Trash2, CheckCircle2, X, Crosshair,
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { StatCard } from '@/components/shared'
import { fetchMapData, createAsset, deleteAsset } from '../services/gisService'
import type { Consumer, Asset } from '@/types'

import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

const DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] })
L.Marker.prototype.options.icon = DefaultIcon

const createCustomIcon = (color: string, iconText: string) =>
  L.divIcon({
    className: 'custom-marker',
    html: `<div style="background-color:${color};width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);font-weight:bold;color:white;font-size:14px">${iconText}</div>`,
    iconSize: [32, 32], iconAnchor: [16, 16],
  })

const userIcon = L.divIcon({
  className: 'user-location-marker',
  html: `<div style="width:20px;height:20px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 0 0 3px rgba(59,130,246,0.4)"></div>`,
  iconSize: [20, 20], iconAnchor: [10, 10],
})

const pipelineRoutes = [
  { id: 'PL-102', name: 'Pipeline #PL-102', coordinates: [[27.7172, 85.324],[27.7182,85.326],[27.7192,85.328],[27.7202,85.330]] as [number,number][], type: 'Distribution Line', diameter: '150 mm', material: 'HDPE', length: '850 m', status: 'Active', color: '#06b6d4' },
  { id: 'PL-103', name: 'Pipeline #PL-103', coordinates: [[27.7150,85.322],[27.7165,85.325],[27.7175,85.327]] as [number,number][], type: 'Main Line', diameter: '200 mm', material: 'DI', length: '1200 m', status: 'Active', color: '#0891b2' },
]

const toPosition = (lat: number | null, lng: number | null): [number, number] | null =>
  lat != null && lng != null ? [lat, lng] : null

const gisLayers = [
  { id: 'consumers', label: 'Consumers', checked: true, color: '#3b82f6' },
  { id: 'pipelines', label: 'Water Pipelines', checked: true, color: '#06b6d4' },
  { id: 'tanks', label: 'Tanks', checked: true, color: '#10b981' },
  { id: 'pumps', label: 'Pump Stations', checked: true, color: '#f59e0b' },
  { id: 'valves', label: 'Valves', checked: true, color: '#f43f5e' },
  { id: 'complaints', label: 'Complaints', checked: false, color: '#f97316' },
]

const gisReports = [
  { label: 'Infrastructure Report', icon: FileText },
  { label: 'Ward Coverage', icon: Map },
  { label: 'Leakage Heatmap', icon: AlertTriangle },
  { label: 'Expansion Planning', icon: Activity },
]

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => { map.setView(center, zoom) }, [center, zoom, map])
  return null
}

function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng.lat, e.latlng.lng) })
  return null
}

function UserLocationMarker({ position }: { position: [number, number] | null }) {
  if (!position) return null
  return <Marker position={position} icon={userIcon} />
}

function isAsset(item: any): item is Asset {
  return item && 'asset_code' in item
}

function isConsumer(item: any): item is Consumer {
  return item && 'consumer_code' in item && !('asset_code' in item)
}

export default function GISNetworkPage() {
  const [selectedAsset, setSelectedAsset] = useState<any>(null)
  const [layers, setLayers] = useState(gisLayers)
  const [opacity, setOpacity] = useState(80)
  const [mapCenter, setMapCenter] = useState<[number, number]>([27.7172, 85.324])
  const [mapZoom, setMapZoom] = useState(14)
  const [consumers, setConsumers] = useState<Consumer[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Add Asset modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [addName, setAddName] = useState('')
  const [addType, setAddType] = useState('Tank')
  const [addLat, setAddLat] = useState('')
  const [addLng, setAddLng] = useState('')
  const [addStatus, setAddStatus] = useState('active')
  const [addDescription, setAddDescription] = useState('')
  const [addLocation, setAddLocation] = useState('')
  const [adding, setAdding] = useState(false)

  const loadData = () => {
    setLoading(true)
    fetchMapData()
      .then((data) => { setConsumers(data.consumers ?? []); setAssets(data.assets ?? []) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  const tanks = assets.filter((a) => a.type.toLowerCase().includes('tank'))
  const pumpStations = assets.filter((a) => a.type.toLowerCase().includes('pump'))
  const valvePoints = assets.filter((a) => a.type.toLowerCase().includes('valve'))

  const withCoords = <T extends Consumer | Asset>(items: T[]): T[] =>
    items.filter((i) => i.latitude != null && i.longitude != null)

  const toggleLayer = (id: string) => setLayers(layers.map((l) => l.id === id ? { ...l, checked: !l.checked } : l))

  const handleZoomIn = () => setMapZoom((p) => Math.min(p + 1, 18))
  const handleZoomOut = () => setMapZoom((p) => Math.max(p - 1, 10))

  const handleLocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const p: [number, number] = [pos.coords.latitude, pos.coords.longitude]
          setMapCenter(p); setMapZoom(16); setUserPosition(p)
        },
        () => alert('Unable to retrieve your location'),
      )
    }
  }

  const handleAssetClick = (item: any) => setSelectedAsset(item)

  const handleDeleteAsset = async () => {
    if (!isAsset(selectedAsset) || !window.confirm(`Delete "${selectedAsset.name}"? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await deleteAsset(selectedAsset.id)
      setSelectedAsset(null)
      loadData()
    } catch { alert('Failed to delete asset') }
    setDeleting(false)
  }

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addName || !addType) return
    setAdding(true)
    try {
      await createAsset({
        name: addName,
        type: addType,
        status: addStatus,
        latitude: Number(addLat) || null,
        longitude: Number(addLng) || null,
        description: addDescription || undefined,
        location: addLocation || undefined,
      })
      setShowAddModal(false)
      setAddName(''); setAddType('Tank'); setAddLat(''); setAddLng(''); setAddStatus('active'); setAddDescription(''); setAddLocation('')
      loadData()
    } catch { alert('Failed to create asset') }
    setAdding(false)
  }

  const handleMapClick = (lat: number, lng: number) => {
    if (!showAddModal) return
    setAddLat(lat.toFixed(6))
    setAddLng(lng.toFixed(6))
  }

  const sL = (id: string) => layers.find((l) => l.id === id)?.checked
  const showConsumers = sL('consumers')
  const showPipelines = sL('pipelines')
  const showTanks = sL('tanks')
  const showPumps = sL('pumps')
  const showValves = sL('valves')
  const showComplaints = sL('complaints')

  const visibleConsumers = withCoords(consumers)
  const visibleTanks = withCoords(tanks)
  const visiblePumps = withCoords(pumpStations)
  const visibleValves = withCoords(valvePoints)

  return (
    <div className="space-y-6">
      {loading && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading map data...
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Geospatial Asset Management</h1>
        <p className="mt-1 text-sm text-slate-500">Manage and visualize water infrastructure</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Consumers" value={visibleConsumers.length.toLocaleString()} icon={MapPin} variant="blue" status="Located" />
        <StatCard label="Pipelines" value={pipelineRoutes.length.toString()} icon={Activity} variant="cyan" status="Active" />
        <StatCard label="Tanks" value={visibleTanks.length.toString()} icon={Droplets} variant="emerald" status={visibleTanks.length ? 'Operational' : 'N/A'} />
        <StatCard label="Pump Stations" value={visiblePumps.length.toString()} icon={Settings} variant="amber" status={visiblePumps.length ? 'Running' : 'N/A'} />
        <StatCard label="Valves" value={visibleValves.length.toString()} icon={Settings} variant="rose" status={visibleValves.length ? 'Active' : 'N/A'} />
        <StatCard label="Leakage Reports" value="0" icon={AlertTriangle} variant="purple" status="N/A" />
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={() => { setShowAddModal(true); setAddLat(''); setAddLng('') }}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Asset
        </button>
        <button type="button" onClick={handleLocate}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
          <Crosshair className="h-4 w-4" /> My Location
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr_320px]">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">GIS Layers</h3>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {layers.map((layer) => (
                <label key={layer.id} className="flex cursor-pointer items-center gap-3 rounded-lg p-2 hover:bg-slate-50">
                  <input type="checkbox" checked={layer.checked} onChange={() => toggleLayer(layer.id)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20" />
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: layer.color }} />
                  <span className="flex-1 text-sm text-slate-700">{layer.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-6">
              <label className="text-xs font-medium text-slate-700">Opacity</label>
              <input type="range" min="0" max="100" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200" />
              <div className="mt-1 text-xs text-slate-500">{opacity}%</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="relative h-[600px]">
            <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: '100%', width: '100%' }}
              zoomControl={false} key={`${mapCenter[0]}-${mapCenter[1]}-${mapZoom}`}>
              <MapController center={mapCenter} zoom={mapZoom} />
              {showAddModal && <MapClickHandler onMapClick={handleMapClick} />}
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {showPipelines && pipelineRoutes.map((p) => (
                <Polyline key={p.id} positions={p.coordinates} color={p.color} weight={4} opacity={opacity / 100}
                  eventHandlers={{ click: () => handleAssetClick(p) }}>
                  <Popup><div className="p-2"><h4 className="text-sm font-semibold">{p.name}</h4><div className="mt-1 space-y-1 text-xs text-slate-600"><span>Type: {p.type}</span><br /><span>Diameter: {p.diameter}</span><br /><span>Status: {p.status}</span></div></div></Popup>
                </Polyline>
              ))}

              {showTanks && visibleTanks.map((t) => { const p = toPosition(t.latitude, t.longitude); if (!p) return null; return (
                <Marker key={`t-${t.id}`} position={p} icon={createCustomIcon('#10b981', 'T')}
                  eventHandlers={{ click: () => handleAssetClick(t) }}>
                  <Popup><div className="p-2"><h4 className="text-sm font-semibold">{t.name}</h4><div className="mt-1 text-xs text-slate-600">Code: {t.asset_code}<br />Status: {t.status}</div></div></Popup>
                </Marker>
              )})}

              {showPumps && visiblePumps.map((p) => { const pos = toPosition(p.latitude, p.longitude); if (!pos) return null; return (
                <Marker key={`pu-${p.id}`} position={pos} icon={createCustomIcon('#f59e0b', 'P')}
                  eventHandlers={{ click: () => handleAssetClick(p) }}>
                  <Popup><div className="p-2"><h4 className="text-sm font-semibold">{p.name}</h4><div className="mt-1 text-xs text-slate-600">Code: {p.asset_code}<br />Status: {p.status}</div></div></Popup>
                </Marker>
              )})}

              {showValves && visibleValves.map((v) => { const pos = toPosition(v.latitude, v.longitude); if (!pos) return null; return (
                <Marker key={`v-${v.id}`} position={pos} icon={createCustomIcon('#f43f5e', 'V')}
                  eventHandlers={{ click: () => handleAssetClick(v) }}>
                  <Popup><div className="p-2"><h4 className="text-sm font-semibold">{v.name}</h4><div className="mt-1 text-xs text-slate-600">Code: {v.asset_code}<br />Status: {v.status}</div></div></Popup>
                </Marker>
              )})}

              {showConsumers && visibleConsumers.map((c) => { const p = toPosition(c.latitude, c.longitude); if (!p) return null; return (
                <Marker key={`c-${c.id}`} position={p}
                  eventHandlers={{ click: () => handleAssetClick(c) }}>
                  <Popup><div className="p-2"><h4 className="text-sm font-semibold">{c.name}</h4><div className="mt-1 text-xs text-slate-600">Code: {c.consumer_code}<br />Type: {c.connection_type}<br />Ward: {c.ward_number ?? c.ward_no ?? '-'}</div></div></Popup>
                </Marker>
              )})}

              <UserLocationMarker position={userPosition} />
            </MapContainer>

            <div className="absolute right-4 top-4 z-[1000] flex flex-col gap-2">
              <button type="button" onClick={handleZoomIn}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50"><ZoomIn className="h-5 w-5" /></button>
              <button type="button" onClick={handleZoomOut}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50"><ZoomOut className="h-5 w-5" /></button>
              <button type="button" onClick={handleLocate}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50"><Locate className="h-5 w-5" /></button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Details</h3>
          </div>
          <div className="p-5">
            {selectedAsset ? (
              <>
                <div className="mb-4">
                  <h4 className="text-lg font-semibold text-slate-900">{selectedAsset.name}</h4>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{selectedAsset.status ?? selectedAsset.connection_status}</span>
                </div>
                <div className="space-y-3 text-sm">
                  {(selectedAsset.type || selectedAsset.connection_type) && (
                    <div><span className="text-slate-500">Type:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.type ?? selectedAsset.connection_type}</p></div>
                  )}
                  {selectedAsset.asset_code && <div><span className="text-slate-500">Asset Code:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.asset_code}</p></div>}
                  {selectedAsset.consumer_code && <div><span className="text-slate-500">Consumer Code:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.consumer_code}</p></div>}
                  {selectedAsset.description && <div><span className="text-slate-500">Description:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.description}</p></div>}
                  {selectedAsset.location && <div><span className="text-slate-500">Location:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.location}</p></div>}
                  {selectedAsset.address && <div><span className="text-slate-500">Address:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.address}</p></div>}
                  {selectedAsset.ward_number && <div><span className="text-slate-500">Ward:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.ward_number}</p></div>}
                  {selectedAsset.manufacturer && <div><span className="text-slate-500">Manufacturer:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.manufacturer}</p></div>}
                  {selectedAsset.model && <div><span className="text-slate-500">Model:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.model}</p></div>}
                  {selectedAsset.installation_date && <div><span className="text-slate-500">Installed:</span><p className="mt-1 font-medium text-slate-900">{selectedAsset.installation_date}</p></div>}
                  {selectedAsset.latitude != null && selectedAsset.longitude != null && (
                    <div><span className="text-slate-500">Coordinates:</span><p className="mt-1 font-mono text-xs text-slate-900">{selectedAsset.latitude}, {selectedAsset.longitude}</p></div>
                  )}
                </div>

                <div className="mt-6 space-y-2">
                  {isAsset(selectedAsset) && (
                    <button type="button" onClick={handleDeleteAsset} disabled={deleting}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50">
                      {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      Delete Asset
                    </button>
                  )}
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

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">GIS Reports</h3>
          </div>
          <div className="divide-y divide-slate-100 p-2">
            {gisReports.map((r) => (
              <button key={r.label} type="button" className="flex w-full items-center gap-4 rounded-lg p-3 text-left hover:bg-slate-50">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100"><r.icon className="h-5 w-5 text-blue-600" /></div>
                <span className="flex-1 text-sm font-medium text-slate-700">{r.label}</span>
                <ChevronDown className="h-4 w-4 -rotate-90 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Add Asset Modal ── */}
      {showAddModal && (
        <>
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Add Asset</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Click on the map to set coordinates, or enter them manually</p>
                </div>
                <button type="button" onClick={() => setShowAddModal(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleAddAsset} className="px-5 py-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Name <span className="text-rose-500">*</span></label>
                    <input required value={addName} onChange={(e) => setAddName(e.target.value)}
                      placeholder="e.g. Main Tank 1" className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Type</label>
                    <select value={addType} onChange={(e) => setAddType(e.target.value)}
                      className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                      <option>Tank</option>
                      <option>Pump Station</option>
                      <option>Valve</option>
                      <option>Pipeline</option>
                      <option>Meter</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Status</label>
                    <select value={addStatus} onChange={(e) => setAddStatus(e.target.value)}
                      className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Latitude</label>
                    <input type="number" step="any" value={addLat} onChange={(e) => setAddLat(e.target.value)}
                      placeholder="e.g. 27.7172" className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Longitude</label>
                    <input type="number" step="any" value={addLng} onChange={(e) => setAddLng(e.target.value)}
                      placeholder="e.g. 85.3240" className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Location Description</label>
                    <input value={addLocation} onChange={(e) => setAddLocation(e.target.value)}
                      placeholder="e.g. Central Warehouse, Rack 3" className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">Description</label>
                    <textarea value={addDescription} onChange={(e) => setAddDescription(e.target.value)} rows={2}
                      placeholder="Optional details about this asset" className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none resize-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
                  </div>
                </div>
                {addLat && addLng && (
                  <div className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-700">
                    Coordinates set: {addLat}, {addLng} (click on map to change)
                  </div>
                )}
                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)}
                    className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                  <button type="submit" disabled={adding}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60">
                    {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                    Save Asset
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
