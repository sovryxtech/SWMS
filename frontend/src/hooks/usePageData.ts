import { useState, useEffect, useRef } from "react";

const cache = new Map<string, unknown>();

export function clearPageCache(key?: string) {
  if (key) cache.delete(key);
  else cache.clear();
}

export function usePageData<T>(
  cacheKey: string,
  fetcher: () => Promise<T>,
): { data: T | null; loading: boolean; refresh: () => void } {
  const cached = cache.get(cacheKey) as T | undefined;
  const [data, setData] = useState<T | null>(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const mountedRef = useRef(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const result = await fetcher();
      cache.set(cacheKey, result);
      if (mountedRef.current) setData(result);
    } catch { /* ignore */ }
    if (mountedRef.current) setLoading(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    if (!cached) fetch();
    else setLoading(false);
    return () => { mountedRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  return { data, loading, refresh: fetch };
}
