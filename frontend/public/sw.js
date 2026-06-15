/* SWMS Service Worker — v3 (cache-bust)
   Dev mode: pass-through only (no caching of JS assets)
   Production: network-first for JS/CSS, cache-first for static assets
*/
const CACHE_NAME = 'swms-shell-v3'
const STATIC_CACHE = 'swms-static-v3'
const PRE_CACHE = ['/', '/index.html', '/favicon.svg', '/manifest.json']

// ─── Helpers ───────────────────────────────────────────────────────────────
function openOutbox() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('swms-db', 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains('outbox'))
        req.result.createObjectStore('outbox', { keyPath: 'id', autoIncrement: true })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
async function readOutbox() {
  const db = await openOutbox()
  return new Promise((resolve, reject) => {
    const req = db.transaction('outbox', 'readonly').objectStore('outbox').getAll()
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
async function clearOutbox() {
  const db = await openOutbox()
  return new Promise((resolve, reject) => {
    const req = db.transaction('outbox', 'readwrite').objectStore('outbox').clear()
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

// ─── Install ───────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRE_CACHE))
      .then(() => self.skipWaiting())
  )
})

// ─── Activate: delete ALL old caches ───────────────────────────────────────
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

// ─── Fetch ──────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)

  // 1. Always pass through API calls
  if (url.pathname.startsWith('/api')) return

  // 2. JS / CSS assets: NETWORK FIRST — never serve stale bundles
  if (url.pathname.match(/\.(js|jsx|ts|tsx|css|mjs)(\?|$)/)) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    )
    return
  }

  // 3. Navigation: network first, fall back to /index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() =>
        caches.match('/index.html')
      )
    )
    return
  }

  // 4. Static assets (images, fonts, icons): cache first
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

// ─── Background Sync ────────────────────────────────────────────────────────
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-outbox') {
    event.waitUntil(
      (async () => {
        try {
          const items = await readOutbox()
          if (!items || items.length === 0) return
          await fetch('/api/meter-reader/bulk-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(items),
          })
          await clearOutbox()
          const clients = await self.clients.matchAll()
          for (const c of clients)
            c.postMessage({ type: 'SYNC_COMPLETE', count: items.length })
        } catch (err) {
          console.error('[SW] Sync failed', err)
          throw err
        }
      })()
    )
  }
})

// ─── Push Notifications ─────────────────────────────────────────────────────
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? { title: 'SWMS', body: 'New notification' }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/favicon.svg',
    })
  )
})
