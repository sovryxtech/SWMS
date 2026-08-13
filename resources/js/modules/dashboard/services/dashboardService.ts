import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type {
  DashboardSummary, MonthlyRevenue, RecentBill, CollectionEfficiency,
  DashboardPayment, DashboardConsumer, DashboardNotification,
} from "./types";

export async function fetchSummary(period?: string): Promise<DashboardSummary> {
  const params = period ? { period } : {};
  const res = await api.get(endpoints.dashboard.summary, { params });
  return res.data?.data ?? res.data;
}

export async function fetchMonthlyRevenue(period?: string): Promise<MonthlyRevenue[]> {
  const params = period ? { period } : {};
  const res = await api.get(endpoints.dashboard.monthlyRevenue, { params });
  return res.data?.data ?? res.data;
}

export interface RecentBillsResponse {
  bills: RecentBill[];
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
}

const billsCache = new Map<string, RecentBillsResponse>();

export function billsCacheKey(period: string | undefined, page: number, perPage: number): string {
  return `${period ?? "__default__"}_${page}_${perPage}`;
}

export function hasCachedBills(period: string | undefined, page: number, perPage: number): boolean {
  return billsCache.has(billsCacheKey(period, page, perPage));
}

export function getCachedBills(period: string | undefined, page: number, perPage: number): RecentBillsResponse | undefined {
  return billsCache.get(billsCacheKey(period, page, perPage));
}

export async function fetchRecentBills(period?: string, page = 1, perPage = 6): Promise<RecentBillsResponse> {
  const key = billsCacheKey(period, page, perPage);
  const cached = billsCache.get(key);
  if (cached) return cached;

  const params: Record<string, string | number> = { page, per_page: perPage };
  if (period) params.period = period;
  const res = await api.get(endpoints.dashboard.recentBills, { params });
  const raw = res.data?.data ?? res.data;
  const result: RecentBillsResponse = {
    bills: raw.data ?? raw,
    currentPage: raw.current_page,
    lastPage: raw.last_page,
    total: raw.total,
    perPage: raw.per_page,
  };
  billsCache.set(key, result);
  return result;
}

export async function fetchCollectionEfficiency(period?: string): Promise<CollectionEfficiency> {
  const params = period ? { period } : {};
  const res = await api.get(endpoints.dashboard.collectionEfficiency, { params });
  return res.data?.data ?? res.data;
}

export async function fetchDashboardPaymentVerification(period?: string): Promise<DashboardPayment[]> {
  const params: Record<string, string> = {};
  if (period) params.period = period;
  const res = await api.get(endpoints.dashboard.paymentVerification, { params });
  return res.data?.data ?? res.data;
}

export async function fetchDashboardNewConsumers(period?: string): Promise<DashboardConsumer[]> {
  const params: Record<string, string> = {};
  if (period) params.period = period;
  const res = await api.get(endpoints.dashboard.newConsumers, { params });
  return res.data?.data ?? res.data;
}

export async function fetchDashboardNotifications(): Promise<DashboardNotification[]> {
  const res = await api.get(endpoints.dashboard.notifications, { params: { per_page: 8 } });
  return res.data?.data ?? res.data;
}
