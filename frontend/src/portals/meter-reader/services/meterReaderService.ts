import api from "@/api/client";
import { endpoints } from "@/services/endpoints";

export interface DashboardConsumer {
  id: number;
  consumer_code: string;
  name: string;
  phone: string;
  address: string;
  ward_number: string;
  meter_number: string | null;
  meter_id: number | null;
  reading_taken: boolean;
  current_reading: number | null;
  previous_reading: number | null;
  consumption: number | null;
  last_reading_date?: string | null;
  outstanding_balance?: number;
}

export interface DashboardData {
  stats: {
    total_assigned: number;
    completed: number;
    pending: number;
  };
  consumers: DashboardConsumer[];
  summary: {
    bills_generated: number;
    payments_collected: number;
    pending_collection: number;
    complaints_registered: number;
    complaints_resolved: number;
  };
  recent_activities: Array<{
    type: string;
    icon: string;
    text: string;
    time: string;
  }>;
  notices: Array<{
    id: number;
    title: string;
    message: string;
    type: string;
    time: string;
  }>;
}

export async function fetchDashboard(): Promise<DashboardData> {
  const res = await api.get(endpoints.meterReader.dashboard);
  return res.data?.data ?? res.data;
}

export async function fetchConsumers(params?: { search?: string; page?: number; per_page?: number }) {
  const res = await api.get(endpoints.meterReader.consumers, { params });
  return res.data?.data ?? res.data;
}

export async function fetchPendingCount(): Promise<number> {
  const res = await api.get(endpoints.meterReader.pendingCount);
  const data = res.data?.data ?? res.data;
  return data.count ?? 0;
}

export interface TaskItem {
  id: string;
  task_type: string;
  consumer_code: string;
  consumer_name: string;
  priority: string;
  status: string;
  assigned_date: string;
  due_date: string;
  description: string;
  address?: string;
  assigned_by?: string;
  mobile?: string;
  meter_number?: string;
}

export async function fetchTasks(): Promise<TaskItem[]> {
  const res = await api.get(endpoints.meterReader.tasks);
  return res.data?.data ?? res.data ?? [];
}

export interface SyncStatusData {
  total: number;
  synced: number;
  pending: number;
  failed: number;
  pending_items: {
    readings: number;
    payments: number;
    complaints: number;
  };
  last_sync: string;
  recent_syncs: Array<{
    id: string;
    type: string;
    consumer: string;
    detail: string;
    time: string;
    synced: boolean;
  }>;
}

export async function fetchSyncStatus(): Promise<SyncStatusData> {
  const res = await api.get(endpoints.meterReader.syncStatus);
  return res.data?.data ?? res.data;
}

export async function syncReadings(): Promise<{ synced: number }> {
  const res = await api.post(endpoints.meterReader.syncReadings);
  return res.data?.data ?? res.data;
}
