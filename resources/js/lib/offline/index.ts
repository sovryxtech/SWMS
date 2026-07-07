import api from '@/api/client'
import { endpoints } from '@/services/endpoints'
import {
  saveConsumersOffline,
  clearConsumersOffline,
  getPendingReadingsOffline,
  savePendingReadingOffline,
  updatePendingReadingOffline,
  deletePendingReadingOffline,
  clearSyncedReadingsOffline,
  getSyncStatusOffline,
  updateSyncStatusOffline,
  countConsumersOffline,
  countPendingReadingsOffline,
  getSettingOffline,
  setSettingOffline,
  type PendingReading,
  type OfflineConsumer,
} from './idb'

export type SyncEvent = 'sync-started' | 'sync-complete' | 'sync-error' | 'download-started' | 'download-complete'
export type SyncListener = (event: SyncEvent, data?: any) => void

class OfflineSyncService {
  private listeners: Set<SyncListener> = new Set()
  private _isSyncing = false
  private _isDownloading = false

  get isSyncing() { return this._isSyncing }
  get isDownloading() { return this._isDownloading }

  on(listener: SyncListener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit(event: SyncEvent, data?: any) {
    this.listeners.forEach((fn) => fn(event, data))
  }

  // ─── Download Consumers ──────────────────────────────────────

  async downloadConsumers(): Promise<{ count: number; downloaded_at: string }> {
    this._isDownloading = true
    this.emit('download-started')

    try {
      const lastSync = await getSyncStatusOffline()
      const params: Record<string, string> = {}
      if (lastSync?.last_download_at) {
        params.since = lastSync.last_download_at
      }

      const res = await api.get(endpoints.meterReader.offlineConsumers, { params })
      const data = res.data?.data ?? res.data

      const consumers: OfflineConsumer[] = data.consumers ?? []
      const downloadedAt = data.downloaded_at ?? new Date().toISOString()

      if (consumers.length > 0) {
        await saveConsumersOffline(consumers)
      }

      await updateSyncStatusOffline({
        last_download_at: downloadedAt,
        downloaded_consumers: consumers.length,
      })

      this.emit('download-complete', { count: consumers.length })
      return { count: consumers.length, downloaded_at: downloadedAt }
    } catch (err) {
      this.emit('sync-error', { phase: 'download', error: err })
      throw err
    } finally {
      this._isDownloading = false
    }
  }

  // ─── Save Reading Locally ────────────────────────────────────

  async saveReadingLocally(reading: Omit<PendingReading, 'id' | 'local_id' | 'created_at' | 'sync_status'>): Promise<PendingReading> {
    const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const record: PendingReading = {
      ...reading,
      local_id: localId,
      created_at: new Date().toISOString(),
      sync_status: 'pending',
    }
    const id = await savePendingReadingOffline(record)
    return { ...record, id: id as number }
  }

  // ─── Upload Pending Readings ─────────────────────────────────

  async syncPendingReadings(): Promise<{ synced: number; failed: number; duplicates: number }> {
    if (this._isSyncing) return { synced: 0, failed: 0, duplicates: 0 }

    this._isSyncing = true
    this.emit('sync-started')

    try {
      const pending = await getPendingReadingsOffline()
      const unsynced = pending.filter((r) => r.sync_status === 'pending' || r.sync_status === 'failed')

      if (unsynced.length === 0) {
        this._isSyncing = false
        this.emit('sync-complete', { synced: 0, failed: 0, duplicates: 0 })
        return { synced: 0, failed: 0, duplicates: 0 }
      }

      // Mark all as syncing
      for (const r of unsynced) {
        await updatePendingReadingOffline(r.id!, { sync_status: 'syncing', last_attempt_at: new Date().toISOString() })
      }

      const readingsPayload = unsynced.map((r) => ({
        consumer_id: r.consumer_id,
        meter_id: r.meter_id,
        previous_reading: r.previous_reading,
        current_reading: r.current_reading,
        reading_date: r.reading_date,
        latitude: r.latitude,
        longitude: r.longitude,
        notes: r.notes,
        meter_image: r.meter_image,
        local_id: r.local_id,
        meter_status: r.meter_status,
      }))

      const res = await api.post(endpoints.meterReader.offlineSync, { readings: readingsPayload })
      const result = res.data?.data ?? res.data

      const syncedLocalIds = new Set<string>()
      const duplicateLocalIds = new Set<string>()

      // Mark synced records
      for (const item of result.synced ?? []) {
        if (item.local_id) {
          syncedLocalIds.add(item.local_id)
          const match = unsynced.find((r) => r.local_id === item.local_id)
          if (match) {
            await updatePendingReadingOffline(match.id!, {
              sync_status: 'synced',
              server_id: item.server_id,
            })
          }
        }
      }

      // Handle duplicates - also mark as synced since they exist on server
      for (const item of result.duplicates ?? []) {
        if (item.local_id) {
          duplicateLocalIds.add(item.local_id)
          const match = unsynced.find((r) => r.local_id === item.local_id)
          if (match) {
            await updatePendingReadingOffline(match.id!, { sync_status: 'synced' })
          }
        }
      }

      // Mark failed records
      for (const item of result.errors ?? []) {
        if (item.local_id) {
          const match = unsynced.find((r) => r.local_id === item.local_id)
          if (match) {
            await updatePendingReadingOffline(match.id!, {
              sync_status: 'failed',
              error_message: item.message,
            })
          }
        }
      }

      // Any records not accounted for remain as failed
      for (const r of unsynced) {
        if (!syncedLocalIds.has(r.local_id) && !duplicateLocalIds.has(r.local_id)) {
          const inError = (result.errors ?? []).some((e: any) => e.local_id === r.local_id) ||
            (result.synced ?? []).some((e: any) => e.local_id === r.local_id)
          if (!inError) {
            await updatePendingReadingOffline(r.id!, { sync_status: 'failed', error_message: 'Unknown error' })
          }
        }
      }

      // Clean up synced records older than 7 days
      const sevenDaysAgo = Date.now() - 7 * 86400_000
      const allRecords = await getPendingReadingsOffline()
      for (const r of allRecords) {
        if (r.sync_status === 'synced' && new Date(r.created_at).getTime() < sevenDaysAgo) {
          await deletePendingReadingOffline(r.id!)
        }
      }

      await updateSyncStatusOffline({
        last_upload_at: new Date().toISOString(),
        pending_count: (await countPendingReadingsOffline()),
      })

      const resultSummary = {
        synced: (result.synced ?? []).length,
        failed: (result.errors ?? []).length,
        duplicates: (result.duplicates ?? []).length,
      }

      this.emit('sync-complete', resultSummary)
      return resultSummary
    } catch (err) {
      // Revert to failed
      const pending = await getPendingReadingsOffline()
      for (const r of pending) {
        if (r.sync_status === 'syncing') {
          await updatePendingReadingOffline(r.id!, { sync_status: 'failed', error_message: 'Connection error' })
        }
      }
      this.emit('sync-error', { phase: 'upload', error: err })
      throw err
    } finally {
      this._isSyncing = false
    }
  }

  // ─── Status ──────────────────────────────────────────────────

  async getOfflineStatus() {
    try {
      const res = await api.get(endpoints.meterReader.offlineStatus)
      return res.data?.data ?? res.data
    } catch {
      // If offline, return local status
      const syncStatus = await getSyncStatusOffline()
      const consumerCount = await countConsumersOffline()
      const pendingReadings = await countPendingReadingsOffline()
      return {
        total_consumers: consumerCount,
        read_today: 0,
        pending_sync: pendingReadings,
        last_download_at: syncStatus?.last_download_at ?? null,
        last_upload_at: syncStatus?.last_upload_at ?? null,
      }
    }
  }

  async getLocalPendingCount(): Promise<number> {
    return countPendingReadingsOffline()
  }

  async getLocalConsumerCount(): Promise<number> {
    return countConsumersOffline()
  }
}

export const offlineSyncService = new OfflineSyncService()
export default offlineSyncService
