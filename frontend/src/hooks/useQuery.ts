/**
 * useQuery — lightweight stale-while-revalidate cache hook.
 *
 * - Returns cached data instantly on revisit (no loading flash).
 * - Revalidates in the background; updates UI when fresh data arrives.
 * - Cache TTL: 60 seconds by default. Pass `ttl: 0` to always revalidate.
 * - Call `invalidate(key)` to bust a specific cache entry (e.g. after a mutation).
 */

import { useEffect, useRef, useState, useCallback } from "react";

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

// Module-level cache — survives component unmount/remount (page navigation)
const cache = new Map<string, CacheEntry<unknown>>();

export function invalidateCache(key: string) {
  cache.delete(key);
}

export function invalidateCachePrefix(prefix: string) {
  for (const k of cache.keys()) {
    if (k.startsWith(prefix)) cache.delete(k);
  }
}

interface UseQueryOptions {
  /** Cache TTL in ms. Default 60_000 (1 min). Set 0 to always revalidate. */
  ttl?: number;
  /** Skip fetching entirely when false. */
  enabled?: boolean;
}

interface UseQueryResult<T> {
  data: T | null;
  loading: boolean;
  /** True only on the very first fetch (no cached data yet). */
  initialLoading: boolean;
  /** True when revalidating in background (cached data already shown). */
  refreshing: boolean;
  error: string | null;
  refetch: () => void;
}

export function useQuery<T>(
  keyOrOptions:
    | string
    | {
        key: string;
        fetcher: () => Promise<T>;
        ttl?: number;
        enabled?: boolean;
      },
  fetcher?: () => Promise<T>,
  options: UseQueryOptions = {},
): UseQueryResult<T> {
  // Support both call signatures:
  //   useQuery('key', fetcher, options?)
  //   useQuery({ key, fetcher, ...options })
  let key: string;
  let fn: () => Promise<T>;
  let ttl: number;
  let enabled: boolean;

  if (typeof keyOrOptions === "object") {
    key = keyOrOptions.key;
    fn = keyOrOptions.fetcher;
    ttl = keyOrOptions.ttl ?? 60_000;
    enabled = keyOrOptions.enabled ?? true;
  } else {
    key = keyOrOptions;
    fn = fetcher!;
    ttl = options.ttl ?? 60_000;
    enabled = options.enabled ?? true;
  }

  const cached = cache.get(key) as CacheEntry<T> | undefined;

  const [data, setData] = useState<T | null>(cached?.data ?? null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitial] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  // Keep fetcher ref stable
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  }, [fn]);

  const run = useCallback(
    async (force = false) => {
      if (!enabled) return;

      const entry = cache.get(key) as CacheEntry<T> | undefined;
      const stale = !entry || (ttl > 0 && Date.now() - entry.fetchedAt > ttl);

      // Serve cache immediately
      if (entry) {
        setData(entry.data);
        setInitial(false);
      }

      // Skip network if fresh and not forced
      if (!force && !stale) return;

      // Background revalidation vs initial load
      if (entry) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const result = await fnRef.current();
        cache.set(key, { data: result, fetchedAt: Date.now() });
        setData(result);
        setInitial(false);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Request failed";
        setError(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [key, ttl, enabled],
  );

  useEffect(() => {
    const t = setTimeout(() => run(), 0);
    return () => clearTimeout(t);
  }, [run]);

  const refetch = useCallback(() => {
    invalidateCache(key);
    run(true);
  }, [key, run]);

  return { data, loading, initialLoading, refreshing, error, refetch };
}
