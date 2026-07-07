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

export interface CreateComplaintPayload {
  consumer_id: number;
  subject: string;
  description: string;
  category?: string;
  priority?: string;
  province_id?: number | null;
  district_id?: number | null;
  palika_id?: number | null;
  ward_no?: number | null;
  ward_id?: number | null;
}

export interface UpdateComplaintPayload {
  subject?: string;
  description?: string;
  category?: string;
  priority?: string;
  status?: string;
  province_id?: number | null;
  district_id?: number | null;
  palika_id?: number | null;
  ward_no?: number | null;
  ward_id?: number | null;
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

export async function createComplaint(data: CreateComplaintPayload): Promise<Complaint> {
  const res = await api.post(endpoints.complaints.store, data);
  return res.data?.data ?? res.data;
}

export async function updateComplaint(id: number, data: UpdateComplaintPayload): Promise<Complaint> {
  const res = await api.put(endpoints.complaints.update(id), data);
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
  const res = await api.put(endpoints.complaints.assign(id), { assigned_to: userId });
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
