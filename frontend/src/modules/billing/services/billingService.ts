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
  collection_rate: number;
}

export async function fetchBills(params?: BillListParams): Promise<PaginatedResponse<Bill>> {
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
}

export async function fetchBill(id: number): Promise<Bill> {
  const res = await api.get(endpoints.bills.show(id));
  return res.data?.data ?? res.data;
}

export async function deleteBill(id: number): Promise<void> {
  await api.delete(endpoints.bills.destroy(id));
}

export async function fetchBillStats(): Promise<BillStats> {
  const res = await api.get(endpoints.bills.stats);
  return res.data?.data ?? res.data;
}
