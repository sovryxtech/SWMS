/* SWMS Service Worker — v5 (offline PWA)
   Dev mode: pass-through only (no caching of JS assets)
   Production: network-first for JS/CSS, cache-first for static assets
   Background sync: uses offline-sync endpoint for pending readings
*/
const CACHE_NAME = 'swms-shell-v6'
const STATIC_CACHE = 'swms-static-v6'
const PRE_CACHE = ['/', '/index.html', '/favicon.svg', '/manifest.json']
const DB_NAME = 'swms-db'
const DB_VERSION = 2

// ─── IndexedDB helpers (v2 schema) ──────────────────────────────────
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('pendingReadings')) {
        const store = db.createObjectStore('pendingReadings', { keyPath: 'id', autoIncrement: true })
        store.createIndex('sync_status', 'sync_status')
        store.createIndex('local_id', 'local_id', { unique: true })
      }
      if (!db.objectStoreNames.contains('syncStatus')) {
        db.createObjectStore('syncStatus', { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function getPendingReadings() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pendingReadings', 'readonly')
    const store = tx.objectStore('pendingReadings')
    const index = store.index('sync_status')
    const req = index.getAll(['pending', 'failed'])
    req.onsuccess = () => {
      const results = req.result || []
      resolve(results.filter(r => r.sync_status === 'pending' || r.sync_status === 'failed'))
    }
    req.onerror = () => reject(req.error)
  })
}

async function updateReadingStatus(id, status, errorMessage) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pendingReadings', 'readwrite')
    const store = tx.objectStore('pendingReadings')
    const req = store.get(id)
    req.onsuccess = () => {
      const record = req.result
      if (record) {
        record.sync_status = status
        if (errorMessage) record.error_message = errorMessage
        record.last_attempt_at = new Date().toISOString()
        store.put(record)
      }
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function deleteReading(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pendingReadings', 'readwrite')
    tx.objectStore('pendingReadings').delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function updateSyncTimestamp() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('syncStatus', 'readwrite')
    const store = tx.objectStore('syncStatus')
    const getReq = store.get('sync_status')
    getReq.onsuccess = () => {
      const record = getReq.result || { id: 'sync_status' }
      record.last_upload_at = new Date().toISOString()
      store.put(record)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// ─── Install ──────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRE_CACHE))
      .then(() => self.skipWaiting())
  )
})

// ─── Activate: delete ALL old caches ─────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== STATIC_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  )
})

// ─── Fetch ─────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  if (!req.url.startsWith('http')) return

  const url = new URL(req.url)

  // 1. Always pass through API calls
  if (url.pathname.startsWith('/api')) return

  // 2. NEVER intercept Vite dev server requests (localhost:5173)
  if (url.hostname === 'localhost' && url.port === '5173') return
  if (url.hostname === '127.0.0.1' && url.port === '5173') return
  if (url.hostname === '[::1]' && url.port === '5173') return

  // 3. Vite dev modules: always pass through
  if (url.pathname.match(/\/src\/.*\.(ts|tsx)(\?|$)/)) return
  if (url.pathname.includes('@vite')) return
  if (url.pathname.includes('@react-refresh')) return

  // 4. JS / CSS assets: network first
  if (url.pathname.match(/\.(js|jsx|css|mjs)(\?|$)/)) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    )
    return
  }

  // 5. Navigation: network first, fall back to /index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() =>
        caches.match('/index.html')
      )
    )
    return
  }

  // 6. Static assets: cache first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached
      return fetch(req).then((res) => {
        const clone = res.clone()
        caches.open(STATIC_CACHE).then((c) => c.put(req, clone))
        return res
      })
    })
  )
})

// ─── Background Sync ─────────────────────────────────────────────────
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-outbox' || event.tag === 'sync-pending-readings') {
    event.waitUntil(
      (async () => {
        try {
          const items = await getPendingReadings()
          if (!items || items.length === 0) return

          const payload = items.map(r => ({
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

          const res = await fetch('/api/meter-reader/offline-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ readings: payload }),
          })

          if (!res.ok) throw new Error(`Sync failed: ${res.status}`)

          const result = await res.json()
          const data = result.data || result

          // Mark synced records
          for (const item of data.synced || []) {
            const match = items.find(r => r.local_id === item.local_id)
            if (match) {
              await updateReadingStatus(match.id, 'synced')
            }
          }

          // Mark duplicates as synced
          for (const item of data.duplicates || []) {
            const match = items.find(r => r.local_id === item.local_id)
            if (match) {
              await updateReadingStatus(match.id, 'synced')
            }
          }

          // Mark failed
          for (const item of data.errors || []) {
            const match = items.find(r => r.local_id === item.local_id)
            if (match) {
              await updateReadingStatus(match.id, 'failed', item.message)
            }
          }

          // Clean up synced records older than 7 days
          const sevenDaysAgo = Date.now() - 7 * 86400_000
          for (const r of items) {
            if (r.sync_status === 'synced' && new Date(r.created_at).getTime() < sevenDaysAgo) {
              await deleteReading(r.id)
            }
          }

          await updateSyncTimestamp()

          // Notify clients
          const clients = await self.clients.matchAll()
          for (const c of clients) {
            c.postMessage({
              type: 'SYNC_COMPLETE',
              count: (data.synced || []).length,
              failed: (data.errors || []).length,
            })
          }
        } catch (err) {
          console.error('[SW] Background sync failed', err)
          // Revert pending items to failed
          try {
            const items = await getPendingReadings()
            for (const r of items) {
              if (r.sync_status === 'syncing') {
                await updateReadingStatus(r.id, 'failed', 'Connection error')
              }
            }
          } catch {}
          throw err
        }
      })()
    )
  }
})

// ─── Push Notifications ───────────────────────────────────────────────
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? { title: 'SWMS', body: 'New notification' }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/favicon.svg',
    })
  )
})

// ─── Listen for messages from the app ─────────────────────────────────
self.addEventListener('message', (event) => {
  if (event.data?.type === 'TRIGGER_SYNC') {
    self.registration.sync.register('sync-pending-readings')
  }
})
