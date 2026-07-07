import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './css/index.css'

// ─── Service Worker registration ───────────────────────────────────────────
// Always unregister stale service workers first in dev to prevent
// the "duplicate React / useMemo null" crash caused by stale JS caches.
async function initSW() {
  if (!('serviceWorker' in navigator)) return

  if (import.meta.env.DEV) {
    // In development: unregister ALL existing service workers so the browser
    // never serves cached React bundles. The SW is re-registered on each reload.
    const registrations = await navigator.serviceWorker.getRegistrations()
    for (const reg of registrations) {
      await reg.unregister()
    }
    // Also delete all caches left by old SWs
    const cacheKeys = await caches.keys()
    await Promise.all(cacheKeys.map((k) => caches.delete(k)))
    // Now register the updated SW
    try {
      await navigator.serviceWorker.register('/sw.js')
    } catch {
      // non-critical in dev
    }
    return
  }

  // Production: register normally, reload when new SW takes over
  try {
    const reg = await navigator.serviceWorker.register('/sw.js')

    reg.addEventListener('updatefound', () => {
      const incoming = reg.installing
      if (!incoming) return
      incoming.addEventListener('statechange', () => {
        if (incoming.state === 'activated') {
          // New SW activated — reload to flush stale bundles
          window.location.reload()
        }
      })
    })

    console.log('[SW] registered')
  } catch (err) {
    console.warn('[SW] registration failed', err)
  }
}

initSW()

// ─── Service worker message listener for sync events ─────────────────────
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'SYNC_COMPLETE') {
      // Dispatch a custom event so React components can react
      window.dispatchEvent(new CustomEvent('sw-sync-complete', {
        detail: { count: event.data.count, failed: event.data.failed }
      }))
    }
  })
}

// ─── React mount ───────────────────────────────────────────────────────────
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
