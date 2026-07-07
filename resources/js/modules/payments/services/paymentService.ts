import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Payment, Bill, Consumer } from "@/types";

export interface PaymentListParams {
  page?: number;
  per_page?: number;
  search?: string;
  consumer_id?: number;
  bill_id?: number;
  payment_method?: string;
  payment_status?: string;
  date_from?: string;
  date_to?: string;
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

export interface ProcessPaymentData {
  bill_id: number;
  amount: number;
  payment_method: string;
  payment_date?: string;
  transaction_id?: string;
  received_by?: string;
  notes?: string;
}

export interface PaymentStats {
  total_collection: number;
  today_collection: number;
  monthly_collection: number;
  outstanding_balance: number;
  pending_count: number;
  verified_count: number;
  rejected_count: number;
  pending_amount: number;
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

export async function fetchPayments(params?: PaymentListParams): Promise<PaginatedResponse<Payment>> {
  const key = cacheKey("fetchPayments", [params])
  return withCache(key, async () => {
    const res = await api.get(endpoints.payments.list, { params });
    const body = res.data;
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page ?? body.current_page,
      last_page: body.meta?.last_page ?? body.last_page,
      per_page: body.meta?.per_page ?? body.per_page,
      total: body.meta?.total ?? body.total,
      from: body.meta?.from ?? body.from,
      to: body.meta?.to ?? body.to,
    } as PaginatedResponse<Payment>;
  })
}

export async function fetchPaymentStats(): Promise<PaymentStats> {
  return withCache("fetchPaymentStats", async () => {
    const res = await api.get(endpoints.payments.stats);
    return res.data?.data ?? res.data;
  })
}

export async function processPayment(data: ProcessPaymentData): Promise<Payment> {
  clearCache("fetchPayments")
  clearCache("fetchPaymentStats")
  const res = await api.post(endpoints.payments.process, data);
  return res.data?.data ?? res.data;
}

export async function verifyPayment(id: number): Promise<Payment> {
  clearCache("fetchPayments")
  clearCache("fetchPaymentStats")
  const res = await api.patch(endpoints.payments.verify(id));
  return res.data?.data ?? res.data;
}

export async function requestInfoPayment(id: number, notes: string): Promise<Payment> {
  clearCache("fetchPayments")
  clearCache("fetchPaymentStats")
  const res = await api.patch(endpoints.payments.requestInfo(id), { notes });
  return res.data?.data ?? res.data;
}

export async function rejectPayment(id: number, notes?: string): Promise<Payment> {
  clearCache("fetchPayments")
  clearCache("fetchPaymentStats")
  const res = await api.patch(endpoints.payments.reject(id), { notes });
  return res.data?.data ?? res.data;
}

export async function fetchConsumerBills(consumerId: number): Promise<Bill[]> {
  return withCache(cacheKey("fetchConsumerBills", [consumerId]), async () => {
    const res = await api.get(endpoints.bills.list, { params: { consumer_id: consumerId, per_page: 50 } });
    return res.data?.data ?? [];
  })
}

export async function searchConsumers(q: string): Promise<Consumer[]> {
  return withCache(cacheKey("searchConsumers", [q]), async () => {
    const res = await api.get(endpoints.consumers.list, { params: { search: q, per_page: 10 } });
    return res.data?.data ?? [];
  })
}
