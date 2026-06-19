import api from "@/api/client";
import { endpoints } from "@/services/endpoints";

export interface DailyCollectionParams {
  date?: string;
  ward?: string;
}

export interface MonthlyRevenueParams {
  year?: number;
  month?: number;
  ward?: string;
}

export interface OutstandingParams {
  ward?: string;
  as_of?: string;
}

export interface ConsumerReportParams {
  ward?: string;
  connection_type?: string;
  from?: string;
  to?: string;
}

export interface ComplaintReportParams {
  ward?: string;
  status?: string;
  from?: string;
  to?: string;
}

export interface DailyCollectionItem {
  date: string;
  cash: number;
  online: number;
  total: number;
}

export interface MonthlyRevenueItem {
  month: string;
  year: number;
  billed: number;
  collected: number;
  outstanding: number;
}

export interface OutstandingItem {
  consumer_name: string;
  consumer_id: number;
  ward: string;
  total_billed: number;
  total_paid: number;
  balance: number;
}

export interface ConsumerReportItem {
  consumer_name: string;
  consumer_id: number;
  ward: string;
  connection_type: string;
  status: string;
  total_billed: number;
  total_paid: number;
  balance: number;
}

export interface ComplaintReportItem {
  ticket: string;
  consumer_name: string;
  ward: string;
  category: string;
  status: string;
  created_at: string;
  resolved_at: string | null;
}

export async function fetchDailyCollection(params?: DailyCollectionParams): Promise<DailyCollectionItem[]> {
  const res = await api.get(endpoints.reports.dailyCollection, { params });
  return res.data?.data ?? res.data;
}

export async function fetchMonthlyRevenueReport(params?: MonthlyRevenueParams): Promise<MonthlyRevenueItem[]> {
  const res = await api.get(endpoints.reports.monthlyRevenue, { params });
  return res.data?.data ?? res.data;
}

export async function fetchOutstandingReport(params?: OutstandingParams): Promise<OutstandingItem[]> {
  const res = await api.get(endpoints.reports.outstanding, { params });
  return res.data?.data ?? res.data;
}

export async function fetchConsumerReport(params?: ConsumerReportParams): Promise<ConsumerReportItem[]> {
  const res = await api.get(endpoints.reports.consumers, { params });
  return res.data?.data ?? res.data;
}

export async function fetchComplaintReport(params?: ComplaintReportParams): Promise<ComplaintReportItem[]> {
  const res = await api.get(endpoints.reports.complaints, { params });
  return res.data?.data ?? res.data;
}
