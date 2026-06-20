import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Consumer, ConsumerDetail } from "@/types";

export interface ConsumerListParams {
  page?: number;
  per_page?: number;
  search?: string;
  ward?: string;
  connection_type?: string;
  connection_status?: string;
  payment_status?: string;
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

export interface ConsumerStats {
  total: number;
  active: number;
  inactive: number;
  residential: number;
  commercial: number;
  new_this_month: number;
}

export async function fetchConsumers(params?: ConsumerListParams): Promise<PaginatedResponse<Consumer>> {
  const res = await api.get(endpoints.consumers.list, { params });
  const body = res.data;
  return {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedResponse<Consumer>;
}

export async function fetchConsumerStats(): Promise<ConsumerStats> {
  const res = await api.get(endpoints.consumers.stats);
  return res.data?.data ?? res.data;
}

export async function fetchConsumer(id: number): Promise<ConsumerDetail> {
  const res = await api.get(endpoints.consumers.show(id));
  return res.data?.data ?? res.data;
}

export async function createConsumer(data: FormData | Partial<Consumer>): Promise<Consumer> {
  const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {}
  const res = await api.post(endpoints.consumers.store, data, { headers })
  return res.data?.data ?? res.data
}

export async function updateConsumer(id: number, data: FormData | Partial<Consumer>): Promise<Consumer> {
  if (data instanceof FormData) {
    if (!data.has('_method')) data.append('_method', 'PUT')
    const res = await api.post(endpoints.consumers.update(id), data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? res.data
  }
  const res = await api.put(endpoints.consumers.update(id), data)
  return res.data?.data ?? res.data
}

export async function deleteConsumer(id: number): Promise<void> {
  await api.delete(endpoints.consumers.destroy(id));
}

export async function searchConsumers(q: string): Promise<Consumer[]> {
  const res = await api.get(endpoints.consumers.search, { params: { q } });
  return res.data?.data ?? res.data;
}

export interface VerificationStats {
  pending: number;
  approved: number;
  rejected: number;
  today: number;
  missingDocs: number;
  total: number;
}

export async function fetchVerificationStats(): Promise<VerificationStats> {
  const res = await api.get(endpoints.consumers.verificationStats);
  return res.data?.data ?? res.data;
}

export async function verifyConsumer(id: number): Promise<Consumer> {
  const res = await api.patch(endpoints.consumers.verify(id));
  return res.data?.data ?? res.data;
}

export async function rejectConsumer(id: number): Promise<Consumer> {
  const res = await api.patch(endpoints.consumers.reject(id));
  return res.data?.data ?? res.data;
}
