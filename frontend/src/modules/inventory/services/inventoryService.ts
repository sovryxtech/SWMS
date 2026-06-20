import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { InventoryItem, InventoryTransaction } from "@/types";

export interface InventoryListParams {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
  stock_status?: string;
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

export interface InventoryStats {
  total_stock_items: number;
  item_count: number;
  low_stock_items: number;
  out_of_stock_items: number;
  stock_value: number;
  issued_assets: number;
  reorder_requests: number;
}

export interface StockInPayload {
  items: { item_id: number; quantity: number; unit_cost?: number }[];
  supplier?: string;
  reference_number?: string;
  location?: string;
  remarks?: string;
}

export interface StockOutPayload {
  items: { item_id: number; quantity: number }[];
  department?: string;
  requested_by?: string;
  work_order_number?: string;
  purpose?: string;
  location?: string;
  remarks?: string;
}

export interface TransactionListParams {
  page?: number;
  per_page?: number;
  type?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
}

const CACHE_TTL = 30_000;
const cache = new Map<string, { data: unknown; expiry: number }>();

function cacheKey(name: string, args: unknown[]): string {
  return `${name}(${args.map((a) => JSON.stringify(a ?? {})).join(",")})`;
}

function withCache<T>(key: string, fn: () => Promise<T>, ttl = CACHE_TTL): Promise<T> {
  const now = Date.now();
  const existing = cache.get(key);
  if (existing && existing.expiry > now) {
    return Promise.resolve(existing.data as T);
  }
  const promise = fn().then((data) => {
    cache.set(key, { data, expiry: now + ttl });
    return data;
  });
  return promise;
}

export function clearCache(prefix?: string) {
  for (const k of cache.keys()) {
    if (!prefix || k.startsWith(prefix)) cache.delete(k);
  }
}

export async function fetchItems(params?: InventoryListParams): Promise<PaginatedResponse<InventoryItem>> {
  const key = cacheKey("fetchItems", [params]);
  return withCache(key, async () => {
    const res = await api.get(endpoints.inventory.list, { params });
    const body = res.data;
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page,
      last_page: body.meta?.last_page,
      per_page: body.meta?.per_page,
      total: body.meta?.total,
      from: body.meta?.from,
      to: body.meta?.to,
    } as PaginatedResponse<InventoryItem>;
  });
}

export async function fetchCategories(): Promise<string[]> {
  return withCache("fetchCategories", async () => {
    const res = await api.get(endpoints.inventory.categories);
    return res.data?.data ?? [];
  });
}

export async function fetchItemStats(): Promise<InventoryStats> {
  return withCache("fetchItemStats", async () => {
    const res = await api.get(endpoints.inventory.stats);
    return res.data?.data ?? res.data;
  });
}

export async function fetchItem(id: number): Promise<InventoryItem> {
  const res = await api.get(endpoints.inventory.show(id));
  return res.data?.data ?? res.data;
}

function clearAllItemCaches() {
  clearCache("fetchItem");
  clearCache("fetchItems");
  clearCache("fetchItemStats");
}

export async function createItem(data: Partial<InventoryItem> | FormData): Promise<InventoryItem> {
  clearAllItemCaches();
  const isFormData = data instanceof FormData;
  const res = await api.post(endpoints.inventory.store, data, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined);
  return res.data?.data ?? res.data;
}

export async function updateItem(id: number, data: Partial<InventoryItem> | FormData): Promise<InventoryItem> {
  clearAllItemCaches();
  if (data instanceof FormData) {
    data.append('_method', 'PUT');
    const res = await api.post(endpoints.inventory.update(id), data, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data?.data ?? res.data;
  }
  const res = await api.put(endpoints.inventory.update(id), data);
  return res.data?.data ?? res.data;
}

export async function deleteItem(id: number): Promise<void> {
  clearAllItemCaches();
  await api.delete(endpoints.inventory.destroy(id));
}

export async function stockIn(data: StockInPayload): Promise<InventoryTransaction[]> {
  clearAllItemCaches();
  clearCache("fetchTransactions");
  const res = await api.post(endpoints.inventory.stockIn, data);
  return res.data?.data ?? [];
}

export async function stockOut(data: StockOutPayload): Promise<InventoryTransaction[]> {
  clearAllItemCaches();
  clearCache("fetchTransactions");
  const res = await api.post(endpoints.inventory.stockOut, data);
  return res.data?.data ?? [];
}

export async function fetchTransactions(params?: TransactionListParams): Promise<PaginatedResponse<InventoryTransaction>> {
  const key = cacheKey("fetchTransactions", [params]);
  return withCache(key, async () => {
    const res = await api.get(endpoints.inventory.transactions, { params });
    const body = res.data;
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page,
      last_page: body.meta?.last_page,
      per_page: body.meta?.per_page,
      total: body.meta?.total,
      from: body.meta?.from,
      to: body.meta?.to,
    } as PaginatedResponse<InventoryTransaction>;
  });
}
