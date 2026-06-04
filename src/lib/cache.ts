/**
 * Simple in-memory stale-while-revalidate cache.
 * - First load: fetches and caches.
 * - Subsequent loads: returns cached data immediately, revalidates in background.
 * - Cache entries expire after `ttl` ms (default 5 min). Expired entries still
 *   show stale data while revalidating so the UI never flashes a loading state.
 */

interface CacheEntry<T> {
  data: T
  fetchedAt: number
}

const store = new Map<string, CacheEntry<unknown>>()
const TTL = 5 * 60 * 1000 // 5 minutes

export function getCached<T>(key: string): T | undefined {
  return (store.get(key) as CacheEntry<T> | undefined)?.data
}

export function setCached<T>(key: string, data: T): void {
  store.set(key, { data, fetchedAt: Date.now() })
}

export function isStale(key: string, ttl = TTL): boolean {
  const entry = store.get(key)
  if (!entry) return true
  return Date.now() - entry.fetchedAt > ttl
}

export function invalidate(key: string): void {
  store.delete(key)
}

export function invalidatePrefix(prefix: string): void {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key)
  }
}

export function clearAll(): void {
  store.clear()
}
