import api from '@/api/client'
import { endpoints } from '@/services/endpoints'
import type { MapData, Asset } from '@/types'

export async function fetchMapData(type = 'all'): Promise<MapData> {
  const res = await api.get(endpoints.gis.mapData, { params: { type } })
  return res.data?.data ?? { consumers: [], assets: [] }
}

export async function createAsset(data: Partial<Asset>): Promise<Asset> {
  const res = await api.post(endpoints.inventory.assetStore, data)
  return res.data?.data ?? res.data
}

export async function updateAsset(id: number, data: Partial<Asset>): Promise<Asset> {
  const res = await api.put(endpoints.inventory.assetUpdate(id), data)
  return res.data?.data ?? res.data
}

export async function deleteAsset(id: number): Promise<void> {
  await api.delete(endpoints.inventory.assetDestroy(id))
}
