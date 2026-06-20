import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Meter } from "@/types";

const cache = new Map<string, { data: unknown; expiry: number }>()
const TTL = 30_000

function cacheKey(name: string, params?: unknown): string {
  return `${name}::${JSON.stringify(params ?? {})}`
}

function getCached<T>(key: string): T | null {
  const hit = cache.get(key)
  if (hit && hit.expiry > Date.now()) return hit.data as T
  cache.delete(key)
  return null
}

function setCache(key: string, data: unknown): void {
  cache.set(key, { data, expiry: Date.now() + TTL })
}

function clearCache(prefix?: string) {
  if (!prefix) { cache.clear(); return }
  for (const k of cache.keys()) {
    if (k.startsWith(prefix)) cache.delete(k)
  }
}

export interface MeterListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  meter_type?: string;
  year?: string;
  province_id?: number;
  district_id?: number;
  palika_id?: number;
  ward_id?: number;
}

export interface PaginatedMeters {
  data: Meter[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface MeterStats {
  total: number;
  active: number;
  inactive: number;
  under_maintenance: number;
}

export async function fetchMeters(params?: MeterListParams): Promise<PaginatedMeters> {
  const key = cacheKey('fetchMeters', params)
  const cached = getCached<PaginatedMeters>(key)
  if (cached) return cached
  const res = await api.get(endpoints.meters.list, { params });
  const body = res.data;
  const result = {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedMeters;
  setCache(key, result)
  return result
}

export async function fetchMeterStats(): Promise<MeterStats> {
  const key = cacheKey('fetchMeterStats')
  const cached = getCached<MeterStats>(key)
  if (cached) return cached
  const res = await api.get(endpoints.meters.stats);
  const data = res.data?.data ?? res.data
  setCache(key, data)
  return data
}

export async function fetchMeter(id: number): Promise<Meter> {
  const res = await api.get(endpoints.meters.show(id));
  return res.data?.data ?? res.data;
}

export async function createMeter(data: Partial<Meter>): Promise<Meter> {
  const res = await api.post(endpoints.meters.store, data);
  clearCache('fetchMeters')
  clearCache('fetchMeterStats')
  return res.data?.data ?? res.data;
}

export async function updateMeter(id: number, data: Partial<Meter>): Promise<Meter> {
  const res = await api.put(endpoints.meters.update(id), data);
  clearCache('fetchMeters')
  clearCache('fetchMeterStats')
  return res.data?.data ?? res.data;
}

export async function deleteMeter(id: number): Promise<void> {
  await api.delete(endpoints.meters.destroy(id));
  clearCache('fetchMeters')
  clearCache('fetchMeterStats')
}
