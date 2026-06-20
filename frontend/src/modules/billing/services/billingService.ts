import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Bill } from "@/types";

export interface BillListParams {
  page?: number;
  per_page?: number;
  search?: string;
  consumer_id?: number;
  status?: string;
  ward?: string;
  date_from?: string;
  date_to?: string;
  has_meter_reading?: boolean;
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

export interface BillStats {
  total_bills: number;
  total_amount: number;
  total_collected: number;
  total_outstanding: number;
  overdue_count: number;
  overdue_amount: number;
  collection_rate: number;
}

const CACHE_TTL = 30_000
const cache = new Map<string, { data: unknown; expiry: number }>()

function cacheKey(name: string, args: unknown[]): string {
  return `${name}(${args.map((a) => JSON.stringify(a ?? {})).join(",")})`
}

function withCache<T>(key: string, fn: () => Promise<T>, ttl = CACHE_TTL): Promise<T> {
  const now = Date.now()
  const existing = cache.get(key)
  if (existing && existing.expiry > now) {
    return Promise.resolve(existing.data as T)
  }
  const promise = fn().then((data) => {
    cache.set(key, { data, expiry: now + ttl })
    return data
  })
  return promise
}

function clearCache(prefix?: string) {
  if (prefix) {
    for (const k of cache.keys()) {
      if (k.startsWith(prefix)) cache.delete(k)
    }
  } else {
    cache.clear()
  }
}

export async function fetchBills(params?: BillListParams): Promise<PaginatedResponse<Bill>> {
  const key = cacheKey("fetchBills", [params])
  return withCache(key, async () => {
    const res = await api.get(endpoints.bills.list, { params });
    const body = res.data;
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page,
      last_page: body.meta?.last_page,
      per_page: body.meta?.per_page,
      total: body.meta?.total,
      from: body.meta?.from,
      to: body.meta?.to,
    } as PaginatedResponse<Bill>;
  })
}

export async function fetchBill(id: number): Promise<Bill> {
  const key = cacheKey("fetchBill", [id])
  return withCache(key, async () => {
    const res = await api.get(endpoints.bills.show(id));
    return res.data?.data ?? res.data;
  })
}

export async function deleteBill(id: number): Promise<void> {
  clearCache("fetchBills")
  clearCache("fetchBillStats")
  await api.delete(endpoints.bills.destroy(id));
}

export async function fetchBillStats(params?: { has_meter_reading?: boolean }): Promise<BillStats> {
  return withCache("fetchBillStats", async () => {
    const res = await api.get(endpoints.bills.stats, { params });
    return res.data?.data ?? res.data;
  })
}
