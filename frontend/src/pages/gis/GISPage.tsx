import { useState, useEffect } from 'react'
import api from '@/api/client'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface ConsumerLocation {
  id: number
  consumer_code: string
  name: string
  address: string | null
  ward_number: string | null
  latitude: number | null
  longitude: number | null
}

export default function GISPage() {
  const [consumers, setConsumers] = useState<ConsumerLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await api.get<{ data: ConsumerLocation[] }>('/map-data', { params: { type: 'consumers' } })
      setConsumers(res.data.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleUpdateLocation = async (consumerId: number) => {
    setSaving(true)
    try {
      await api.put(`/consumers/${consumerId}`, {
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
      })
      setUpdatingId(null)
      setLat('')
      setLng('')
      fetchData()
    } finally {
      setSaving(false)
    }
  }

  const startUpdate = (c: ConsumerLocation) => {
    setUpdatingId(c.id)
    setLat(String(c.latitude ?? ''))
    setLng(String(c.longitude ?? ''))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">GIS - Consumer Locations</h1>
        <Button variant="secondary" onClick={fetchData} disabled={loading}>Refresh</Button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Consumer List</h2>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-gray-500">Loading...</div>
          ) : consumers.length === 0 ? (
            <div className="p-6 text-gray-500">No consumer location data found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left">
                    <th className="px-4 py-3 font-medium text-gray-600">Code</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Name</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Address</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Ward</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Latitude</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Longitude</th>
                    <th className="px-4 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {consumers.map((c) => (
                    <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{c.consumer_code}</td>
                      <td className="px-4 py-3">{c.name}</td>
                      <td className="px-4 py-3">{c.address || '-'}</td>
                      <td className="px-4 py-3">{c.ward_number || '-'}</td>
                      <td className="px-4 py-3">{c.latitude ?? '-'}</td>
                      <td className="px-4 py-3">{c.longitude ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Button variant="ghost" size="sm" onClick={() => startUpdate(c)}>Update Location</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {updatingId && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Update Location</h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Latitude" id="lat" type="number" step="0.000001" value={lat} onChange={(e) => setLat(e.target.value)} required />
              <Input label="Longitude" id="lng" type="number" step="0.000001" value={lng} onChange={(e) => setLng(e.target.value)} required />
              <div className="col-span-2 flex justify-end gap-3 pt-2">
                <Button variant="secondary" type="button" onClick={() => { setUpdatingId(null); setLat(''); setLng('') }}>Cancel</Button>
                <Button type="button" loading={saving} onClick={() => handleUpdateLocation(updatingId)}>Save Location</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
