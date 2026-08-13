import { useState, useEffect, useRef, useCallback } from "react";

const cache = new Map<string, unknown>();

export function clearPageCache(key?: string) {
  if (key) cache.delete(key);
  else cache.clear();
}

/**
 * Fetches and caches page data keyed by `cacheKey`.
 *
 * Stale-while-revalidate behaviour:
 *  - On first load for a key with no cache → loading=true, data=null
 *  - When the key changes to one that has no cache, the PREVIOUS data is kept
 *    visible (loading=true, data=<previous>) so there is no blank flash.
 *  - When the key changes to one that already has a cache entry the data
 *    switches instantly (loading=false) with no network round-trip.
 */
export function usePageData<T>(
  cacheKey: string,
  fetcher: () => Promise<T>,
): { data: T | null; loading: boolean; error: string | null; refresh: () => void } {
  const [data, setData] = useState<T | null>(() => {
    const hit = cache.get(cacheKey) as T | undefined;
    return hit ?? null;
  });
  const [loading, setLoading] = useState(() => !cache.has(cacheKey));
  const [error, setError] = useState<string | null>(null);

  // Keep a stable ref to the fetcher so the effect dependency is just cacheKey
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const mountedRef = useRef(false);

  const run = useCallback(
    async (key: string) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current();
        cache.set(key, result);
        if (mountedRef.current) {
          setData(result);
          setError(null);
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Request failed";
        if (mountedRef.current) {
          setError(msg);
        }
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    mountedRef.current = true;

    const hit = cache.get(cacheKey) as T | undefined;
    if (hit !== undefined) {
      // Instant switch from cache – no spinner, no blank flash
      setData(hit);
      setLoading(false);
    } else {
      // No cache for this key: start fetching but keep current data visible
      // so the UI doesn't go blank (stale-while-revalidate)
      run(cacheKey);
    }

    return () => {
      mountedRef.current = false;
    };
  }, [cacheKey, run]);

  const refresh = useCallback(() => {
    cache.delete(cacheKey);
    run(cacheKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, run]);

  return { data, loading, error, refresh };
}
