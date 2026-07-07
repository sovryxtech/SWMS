import { useState, useEffect, useCallback } from 'react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  getAllConsumersOffline,
  searchConsumersOffline,
  getConsumerByCodeOffline,
  type OfflineConsumer,
} from '@/lib/offline/idb'
import { fetchConsumers } from '@/portals/meter-reader/services/meterReaderService'
import type { Consumer } from '@/types'

function mapOfflineToConsumer(offline: OfflineConsumer): Consumer {
  const meter = offline.meters?.[0] ?? null
  return {
    id: offline.id,
    consumer_code: offline.consumer_code,
    name: offline.name,
    citizenship_number: null,
    connection_date: null,
    phone: offline.phone,
    email: offline.email,
    address: offline.address,
    ward_number: offline.ward_number,
    municipality: offline.municipality,
    district: offline.district,
    province: offline.province,
    connection_type: offline.connection_type,
    connection_status: offline.connection_status,
    latitude: offline.latitude,
    longitude: offline.longitude,
    profile_photo: null,
    province_id: offline.province_id,
    district_id: offline.district_id,
    palika_id: offline.palika_id,
    ward_no: offline.ward_no,
    ward_id: null,
    ward_name: offline.ward_name,
    area_name: offline.area_name,
    meters: meter ? [{
      id: meter.id,
      meter_number: meter.meter_number,
      consumer_id: offline.id,
      meter_type: meter.meter_type,
      initial_reading: meter.initial_reading,
      current_reading: meter.current_reading,
      installation_date: meter.installation_date,
      last_reading_date: meter.last_reading_date,
      status: meter.status,
      location_description: meter.location_description,
      province_id: null,
      district_id: null,
      palika_id: null,
      ward_no: null,
      ward_id: null,
      ward_name: null,
      created_at: '',
    }] : [],
    created_at: '',
  }
}

export function useOfflineConsumers() {
  const online = useOnlineStatus()
  const [consumers, setConsumers] = useState<Consumer[]>([])
  const [loading, setLoading] = useState(true)

  const loadFromOffline = useCallback(async () => {
    setLoading(true)
    try {
      const all = await getAllConsumersOffline()
      setConsumers(all.map(mapOfflineToConsumer))
    } catch {
      setConsumers([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFromOffline()
  }, [loadFromOffline])

  return { consumers, loading, reload: loadFromOffline }
}

export function useOfflineConsumerSearch() {
  const online = useOnlineStatus()

  const search = useCallback(async (query: string): Promise<Consumer[]> => {
    if (online) {
      try {
        const results = await fetchConsumers({ search: query, per_page: 50 })
        const data = Array.isArray(results) ? results : results.data ?? []
        return data as Consumer[]
      } catch {
        const offline = await searchConsumersOffline(query)
        return offline.map(mapOfflineToConsumer)
      }
    } else {
      const offline = await searchConsumersOffline(query)
      return offline.map(mapOfflineToConsumer)
    }
  }, [online])

  const getByCode = useCallback(async (code: string): Promise<Consumer | null> => {
    if (online) {
      try {
        const results = await fetchConsumers({ search: code, per_page: 20 })
        const data = Array.isArray(results) ? results : results.data ?? []
        const found = data.find(
          (c: any) => c.consumer_code?.toLowerCase() === code.toLowerCase()
        )
        if (found) return found as Consumer
      } catch {}
    }
    const offline = await getConsumerByCodeOffline(code)
    return offline ? mapOfflineToConsumer(offline) : null
  }, [online])

  return { search, getByCode }
}
