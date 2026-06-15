import { openDB } from 'idb'

const DB_NAME = 'swms-db'
const DB_VERSION = 1

export async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true })
      if (!db.objectStoreNames.contains('readings')) db.createObjectStore('readings', { keyPath: 'id', autoIncrement: true })
      if (!db.objectStoreNames.contains('payments')) db.createObjectStore('payments', { keyPath: 'id', autoIncrement: true })
      if (!db.objectStoreNames.contains('complaints')) db.createObjectStore('complaints', { keyPath: 'id', autoIncrement: true })
    }
  })
}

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
  const db = await getDB()
  await db.add('readings', { ...reading, createdAt: Date.now() })
  // also add to outbox for syncing
  await db.add('outbox', { type: 'reading', payload: reading, createdAt: Date.now() })
}

export async function savePayment(payment: any) {
  const db = await getDB()
  await db.add('payments', { ...payment, createdAt: Date.now() })
  await db.add('outbox', { type: 'payment', payload: payment, createdAt: Date.now() })
}

export async function saveComplaint(complaint: any) {
  const db = await getDB()
  await db.add('complaints', { ...complaint, createdAt: Date.now() })
  await db.add('outbox', { type: 'complaint', payload: complaint, createdAt: Date.now() })
}
