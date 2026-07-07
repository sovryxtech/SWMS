import { openDB, type IDBPDatabase } from 'idb'

const DB_NAME = 'swms-db'
const DB_VERSION = 2

export interface PendingReading {
  id?: number
  consumer_id: number
  consumer_code: string
  meter_id: number
  previous_reading: number
  current_reading: number
  reading_date: string
  remarks: string
  latitude: number | null
  longitude: number | null
  meter_image: string | null
  meter_status: string
  notes: string | null
  created_at: string
  sync_status: 'pending' | 'syncing' | 'synced' | 'failed'
  local_id: string
  server_id?: number
  error_message?: string
  last_attempt_at?: string
}

export interface SyncStatusRow {
  id: 'sync_status'
  last_download_at: string | null
  last_upload_at: string | null
  last_server_sync_at: string | null
  pending_count: number
  downloaded_consumers: number
}

export interface SettingRow {
  key: string
  value: string
}

export interface OfflineConsumer {
  id: number
  consumer_code: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  ward_number: string | null
  municipality: string | null
  district: string | null
  province: string | null
  connection_type: string
  connection_status: string
  latitude: number | null
  longitude: number | null
  area_name: string | null
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_no: number | null
  ward_name: string | null
  outstanding_balance: number
  meters: OfflineMeter[]
  last_reading: OfflineLastReading | null
  updated_at: string
}

export interface OfflineMeter {
  id: number
  meter_number: string
  meter_type: string
  initial_reading: number
  current_reading: number
  installation_date: string | null
  last_reading_date: string | null
  status: string
  location_description: string | null
}

export interface OfflineLastReading {
  id: number
  previous_reading: number
  current_reading: number
  consumption: number
  reading_date: string
  notes: string | null
}

export async function getDB(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      // Version 1 stores (migrate if needed)
      if (oldVersion < 1) {
        if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true })
        if (!db.objectStoreNames.contains('readings')) db.createObjectStore('readings', { keyPath: 'id', autoIncrement: true })
        if (!db.objectStoreNames.contains('payments')) db.createObjectStore('payments', { keyPath: 'id', autoIncrement: true })
        if (!db.objectStoreNames.contains('complaints')) db.createObjectStore('complaints', { keyPath: 'id', autoIncrement: true })
      }

      if (oldVersion < 2) {
        // Remove old stores if they exist
        if (db.objectStoreNames.contains('outbox')) db.deleteObjectStore('outbox')

        // New collections for offline PWA
        if (!db.objectStoreNames.contains('consumers')) {
          const consumerStore = db.createObjectStore('consumers', { keyPath: 'id' })
          consumerStore.createIndex('consumer_code', 'consumer_code', { unique: true })
          consumerStore.createIndex('name', 'name')
          consumerStore.createIndex('ward_number', 'ward_number')
        }

        if (!db.objectStoreNames.contains('pendingReadings')) {
          const pendingStore = db.createObjectStore('pendingReadings', { keyPath: 'id', autoIncrement: true })
          pendingStore.createIndex('sync_status', 'sync_status')
          pendingStore.createIndex('consumer_id', 'consumer_id')
          pendingStore.createIndex('local_id', 'local_id', { unique: true })
          pendingStore.createIndex('created_at', 'created_at')
        }

        if (!db.objectStoreNames.contains('syncStatus')) {
          db.createObjectStore('syncStatus', { keyPath: 'id' })
        }

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' })
        }
      }
    },
  })
}

// ─── Consumers ───────────────────────────────────────────────

export async function saveConsumersOffline(consumers: OfflineConsumer[]) {
  const db = await getDB()
  const tx = db.transaction('consumers', 'readwrite')
  await Promise.all([
    ...consumers.map((c) => tx.store.put(c)),
    tx.done,
  ])
}

export async function getConsumerOffline(id: number): Promise<OfflineConsumer | undefined> {
  const db = await getDB()
  return db.get('consumers', id)
}

export async function getConsumerByCodeOffline(code: string): Promise<OfflineConsumer | undefined> {
  const db = await getDB()
  const index = db.transaction('consumers').store.index('consumer_code')
  return index.get(code)
}

export async function getAllConsumersOffline(): Promise<OfflineConsumer[]> {
  const db = await getDB()
  return db.getAll('consumers')
}

export async function searchConsumersOffline(query: string): Promise<OfflineConsumer[]> {
  const db = await getDB()
  const all = await db.getAll('consumers')
  const q = query.toLowerCase()
  return all.filter(
    (c) =>
      c.consumer_code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      (c.phone && c.phone.includes(q)),
  )
}

export async function countConsumersOffline(): Promise<number> {
  const db = await getDB()
  return db.count('consumers')
}

export async function clearConsumersOffline() {
  const db = await getDB()
  await db.clear('consumers')
}

// ─── Pending Readings ────────────────────────────────────────

export async function savePendingReadingOffline(reading: PendingReading) {
  const db = await getDB()
  return db.add('pendingReadings', reading)
}

export async function updatePendingReadingOffline(id: number, updates: Partial<PendingReading>) {
  const db = await getDB()
  const existing = await db.get('pendingReadings', id)
  if (existing) {
    await db.put('pendingReadings', { ...existing, ...updates })
  }
}

export async function getPendingReadingsOffline(): Promise<PendingReading[]> {
  const db = await getDB()
  return db.getAll('pendingReadings')
}

export async function getPendingReadingsByStatusOffline(status: PendingReading['sync_status']): Promise<PendingReading[]> {
  const db = await getDB()
  const index = db.transaction('pendingReadings').store.index('sync_status')
  return index.getAll(status)
}

export async function countPendingReadingsOffline(): Promise<number> {
  const db = await getDB()
  return db.count('pendingReadings')
}

export async function deletePendingReadingOffline(id: number) {
  const db = await getDB()
  await db.delete('pendingReadings', id)
}

export async function clearSyncedReadingsOffline() {
  const db = await getDB()
  const tx = db.transaction('pendingReadings', 'readwrite')
  const index = tx.store.index('sync_status')
  let cursor = await index.openCursor('synced')
  while (cursor) {
    cursor.delete()
    cursor = await cursor.continue()
  }
  await tx.done
}

// ─── Sync Status ─────────────────────────────────────────────

export async function getSyncStatusOffline(): Promise<SyncStatusRow | undefined> {
  const db = await getDB()
  return db.get('syncStatus', 'sync_status')
}

export async function updateSyncStatusOffline(updates: Partial<SyncStatusRow>) {
  const db = await getDB()
  const existing = await db.get('syncStatus', 'sync_status')
  await db.put('syncStatus', { id: 'sync_status', ...existing, ...updates } as SyncStatusRow)
}

// ─── Settings ────────────────────────────────────────────────

export async function getSettingOffline(key: string): Promise<string | undefined> {
  const db = await getDB()
  const row = await db.get('settings', key)
  return row?.value
}

export async function setSettingOffline(key: string, value: string) {
  const db = await getDB()
  await db.put('settings', { key, value } as SettingRow)
}

// ─── Legacy compatibility ────────────────────────────────────

export async function addToOutbox(item: any) {
  const db = await getDB()
  return db.add('outbox', { ...item, createdAt: Date.now() })
}

export async function getOutbox() {
  const db = await getDB()
  return db.getAll('outbox')
}

export async function clearOutbox() {
  const db = await getDB()
  return db.clear('outbox')
}

export async function saveReading(reading: any) {
  const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return savePendingReadingOffline({
    consumer_id: reading.consumer_id,
    consumer_code: reading.consumer_code || '',
    meter_id: reading.meter_id,
    previous_reading: reading.previous_reading,
    current_reading: reading.current_reading,
    reading_date: reading.reading_date,
    remarks: reading.remarks || '',
    latitude: reading.latitude ?? null,
    longitude: reading.longitude ?? null,
    meter_image: reading.meter_image ?? null,
    meter_status: reading.meter_status || 'Normal',
    notes: reading.notes || null,
    created_at: new Date().toISOString(),
    sync_status: 'pending',
    local_id: localId,
  })
}
