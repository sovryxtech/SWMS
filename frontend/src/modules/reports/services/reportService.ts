import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Bill } from "@/types";
import type { Employee } from "@/modules/employees/services/employeeService";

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

export interface DateRangeParams {
  date_from?: string
  date_to?: string
}

export interface DailyCollectionParams extends DateRangeParams {
  ward?: string;
}
export interface MonthlyRevenueParams extends DateRangeParams { year?: number }
export interface OutstandingParams extends DateRangeParams { ward?: string }
export interface ConsumerReportParams extends DateRangeParams { ward?: string; connection_type?: string }
export interface ComplaintReportParams extends DateRangeParams { ward?: string; status?: string }
export interface PaymentReportParams extends DateRangeParams { status?: string }
export interface BillReportParams extends DateRangeParams { status?: string }
export interface InventoryReportParams { category?: string; stock_status?: string }
export interface EmployeeReportParams { department?: string; role?: string; status?: string }

export interface DailyCollectionItem { date: string; cash: number; online: number; total: number }
export interface MonthlyRevenueItem { month: string; year: number; billed: number; collected: number; outstanding: number }
export interface OutstandingItem { consumer_name: string; consumer_id: number; ward: string; total_billed: number; total_paid: number; balance: number }
export interface ConsumerReportItem { consumer_name: string; consumer_id: number; ward: string; connection_type: string; status: string; total_billed: number; total_paid: number; balance: number }
export interface ComplaintReportItem { ticket: string; consumer_name: string; ward: string; category: string; status: string; created_at: string; resolved_at: string | null }

async function fetchCached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = getCached<T>(key)
  if (cached) return cached
  const data = await fetcher()
  setCache(key, data)
  return data
}

export async function fetchDailyCollection(params?: DailyCollectionParams): Promise<DailyCollectionItem[]> {
  return fetchCached(cacheKey('fetchDailyCollection', params), async () => {
    const res = await api.get(endpoints.reports.dailyCollection, { params })
    return res.data?.data ?? res.data
  })
}

export async function fetchMonthlyRevenueReport(params?: MonthlyRevenueParams): Promise<MonthlyRevenueItem[]> {
  return fetchCached(cacheKey('fetchMonthlyRevenueReport', params), async () => {
    const res = await api.get(endpoints.reports.monthlyRevenue, { params })
    return res.data?.data ?? res.data
  })
}

export async function fetchOutstandingReport(params?: OutstandingParams): Promise<OutstandingItem[]> {
  return fetchCached(cacheKey('fetchOutstandingReport', params), async () => {
    const res = await api.get(endpoints.reports.outstanding, { params })
    return res.data?.data ?? res.data
  })
}

export async function fetchConsumerReport(params?: ConsumerReportParams): Promise<ConsumerReportItem[]> {
  return fetchCached(cacheKey('fetchConsumerReport', params), async () => {
    const res = await api.get(endpoints.reports.consumers, { params })
    return res.data?.data ?? res.data
  })
}

export async function fetchComplaintReport(params?: ComplaintReportParams): Promise<ComplaintReportItem[]> {
  return fetchCached(cacheKey('fetchComplaintReport', params), async () => {
    const res = await api.get(endpoints.reports.complaints, { params })
    return res.data?.data ?? res.data
  })
}

export async function fetchPaymentReport(params?: PaymentReportParams): Promise<{id: number; consumer_name: string; amount: number; payment_method: string; status: string; payment_date: string}[]> {
  return fetchCached(cacheKey('fetchPaymentReport', params), async () => {
    const res = await api.get(endpoints.payments.list, { params })
    const body = res.data?.data ?? res.data
    return Array.isArray(body) ? body : body.data ?? []
  })
}

export async function fetchBillReport(params?: BillReportParams): Promise<Bill[]> {
  return fetchCached(cacheKey('fetchBillReport', params), async () => {
    const res = await api.get(endpoints.bills.list, { params })
    const body = res.data?.data ?? res.data
    return Array.isArray(body) ? body : body.data ?? []
  })
}

export async function fetchInventoryReport(params?: InventoryReportParams): Promise<{id: number; name: string; category: string; quantity: number; unit_price: number; stock_status: string}[]> {
  return fetchCached(cacheKey('fetchInventoryReport', params), async () => {
    const res = await api.get(endpoints.inventory.list, { params })
    const body = res.data?.data ?? res.data
    return Array.isArray(body) ? body : body.data ?? []
  })
}

export async function fetchEmployeeReport(params?: EmployeeReportParams): Promise<Employee[]> {
  return fetchCached(cacheKey('fetchEmployeeReport', params), async () => {
    const res = await api.get(endpoints.employees.list, { params })
    const body = res.data?.data ?? res.data
    return Array.isArray(body) ? body : body.data ?? []
  })
}

export function clearReportCache(): void {
  cache.clear()
}
