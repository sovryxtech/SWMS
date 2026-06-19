import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { MeterReading } from "@/types";

export interface MeterReadingListParams {
  page?: number;
  per_page?: number;
  meter_id?: number;
  consumer_id?: number;
  reader_id?: number;
  start_date?: string;
  end_date?: string;
  is_synced?: boolean;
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

export async function fetchMeterReadings(
  params?: MeterReadingListParams
): Promise<PaginatedResponse<MeterReading>> {
  const res = await api.get(endpoints.meterReadings.list, { params });
  const body = res.data;
  return {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedResponse<MeterReading>;
}

export async function createMeterReading(
  data: Partial<MeterReading>
): Promise<MeterReading> {
  const res = await api.post(endpoints.meterReadings.create, data);
  return res.data?.data ?? res.data;
}

export async function syncMeterReadings(): Promise<void> {
  await api.post(endpoints.meterReadings.sync);
}
