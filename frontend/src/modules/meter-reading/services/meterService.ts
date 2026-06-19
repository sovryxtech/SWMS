import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Meter } from "@/types";

export interface MeterListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  meter_type?: string;
  year?: string;
  province_id?: number;
  district_id?: number;
  palika_id?: number;
  ward_id?: number;
}

export interface PaginatedMeters {
  data: Meter[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface MeterStats {
  total: number;
  active: number;
  inactive: number;
  under_maintenance: number;
}

export async function fetchMeters(
  params?: MeterListParams
): Promise<PaginatedMeters> {
  const res = await api.get(endpoints.meters.list, { params });
  const body = res.data;
  return {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedMeters;
}

export async function fetchMeterStats(): Promise<MeterStats> {
  const res = await api.get(endpoints.meters.stats);
  return res.data?.data ?? res.data;
}

export async function fetchMeter(id: number): Promise<Meter> {
  const res = await api.get(endpoints.meters.show(id));
  return res.data?.data ?? res.data;
}

export async function createMeter(data: Partial<Meter>): Promise<Meter> {
  const res = await api.post(endpoints.meters.store, data);
  return res.data?.data ?? res.data;
}

export async function updateMeter(
  id: number,
  data: Partial<Meter>
): Promise<Meter> {
  const res = await api.put(endpoints.meters.update(id), data);
  return res.data?.data ?? res.data;
}

export async function deleteMeter(id: number): Promise<void> {
  await api.delete(endpoints.meters.destroy(id));
}
