import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Consumer, ConsumerDetail } from "@/types";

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

export interface ConsumerListParams {
  page?: number;
  per_page?: number;
  search?: string;
  ward?: string;
  connection_type?: string;
  connection_status?: string;
  payment_status?: string;
  province_id?: number;
  district_id?: number;
  palika_id?: number;
  ward_id?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface ConsumerStats {
  total: number;
  active: number;
  inactive: number;
  residential: number;
  commercial: number;
  new_this_month: number;
}

export async function fetchConsumers(params?: ConsumerListParams): Promise<PaginatedResponse<Consumer>> {
  const key = cacheKey('fetchConsumers', params)
  const cached = getCached<PaginatedResponse<Consumer>>(key)
  if (cached) return cached
  const res = await api.get(endpoints.consumers.list, { params });
  const body = res.data;
  const result = {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedResponse<Consumer>;
  setCache(key, result)
  return result
}

export async function fetchConsumerStats(): Promise<ConsumerStats> {
  const key = cacheKey('fetchConsumerStats')
  const cached = getCached<ConsumerStats>(key)
  if (cached) return cached
  const res = await api.get(endpoints.consumers.stats);
  const data = res.data?.data ?? res.data
  setCache(key, data)
  return data
}

export async function fetchConsumer(id: number): Promise<ConsumerDetail> {
  const res = await api.get(endpoints.consumers.show(id));
  return res.data?.data ?? res.data;
}

export async function createConsumer(data: FormData | Partial<Consumer>): Promise<Consumer> {
  const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {}
  const res = await api.post(endpoints.consumers.store, data, { headers })
  clearCache('fetchConsumers')
  clearCache('fetchConsumerStats')
  return res.data?.data ?? res.data
}

export async function updateConsumer(id: number, data: FormData | Partial<Consumer>): Promise<Consumer> {
  if (data instanceof FormData) {
    if (!data.has('_method')) data.append('_method', 'PUT')
    const res = await api.post(endpoints.consumers.update(id), data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    clearCache('fetchConsumers')
    clearCache('fetchConsumerStats')
    return res.data?.data ?? res.data
  }
  const res = await api.put(endpoints.consumers.update(id), data)
  clearCache('fetchConsumers')
  clearCache('fetchConsumerStats')
  return res.data?.data ?? res.data
}

export async function deleteConsumer(id: number): Promise<void> {
  await api.delete(endpoints.consumers.destroy(id));
  clearCache('fetchConsumers')
  clearCache('fetchConsumerStats')
}

export async function searchConsumers(q: string): Promise<Consumer[]> {
  const res = await api.get(endpoints.consumers.search, { params: { q } });
  return res.data?.data ?? res.data;
}

export interface VerificationStats {
  pending: number;
  approved: number;
  rejected: number;
  today: number;
  missingDocs: number;
  total: number;
}

export async function fetchVerificationStats(): Promise<VerificationStats> {
  const key = cacheKey('fetchVerificationStats')
  const cached = getCached<VerificationStats>(key)
  if (cached) return cached
  const res = await api.get(endpoints.consumers.verificationStats);
  const data = res.data?.data ?? res.data
  setCache(key, data)
  return data
}

export async function verifyConsumer(id: number): Promise<Consumer> {
  const res = await api.patch(endpoints.consumers.verify(id));
  clearCache('fetchConsumers')
  clearCache('fetchVerificationStats')
  return res.data?.data ?? res.data;
}

export async function rejectConsumer(id: number): Promise<Consumer> {
  const res = await api.patch(endpoints.consumers.reject(id));
  clearCache('fetchConsumers')
  clearCache('fetchVerificationStats')
  return res.data?.data ?? res.data;
}
