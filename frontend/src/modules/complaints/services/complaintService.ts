import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Complaint } from "@/types";

export interface ComplaintListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
  consumer_id?: number;
  assigned_to?: number;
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

export interface ComplaintStats {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
  closed: number;
  overdue?: number;
}

export async function fetchComplaints(params?: ComplaintListParams): Promise<PaginatedResponse<Complaint>> {
  const res = await api.get(endpoints.complaints.list, { params });
  const body = res.data;
  return {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedResponse<Complaint>;
}

export async function fetchComplaint(id: number): Promise<Complaint> {
  const res = await api.get(endpoints.complaints.show(id));
  return res.data?.data ?? res.data;
}

export async function deleteComplaint(id: number): Promise<void> {
  await api.delete(endpoints.complaints.destroy(id));
}

export async function fetchComplaintStats(): Promise<ComplaintStats> {
  const res = await api.get(endpoints.complaints.stats);
  return res.data?.data ?? res.data;
}

export async function assignComplaint(id: number, userId: number): Promise<Complaint> {
  const res = await api.put(endpoints.complaints.assign(id), { user_id: userId });
  return res.data?.data ?? res.data;
}

export async function resolveComplaint(id: number, notes: string): Promise<Complaint> {
  const res = await api.put(endpoints.complaints.resolve(id), { resolution_notes: notes });
  return res.data?.data ?? res.data;
}

export async function closeComplaint(id: number): Promise<Complaint> {
  const res = await api.put(endpoints.complaints.close(id));
  return res.data?.data ?? res.data;
}
