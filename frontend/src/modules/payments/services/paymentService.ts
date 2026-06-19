import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Payment } from "@/types";

export interface PaymentListParams {
  page?: number;
  per_page?: number;
  search?: string;
  consumer_id?: number;
  bill_id?: number;
  payment_method?: string;
  payment_status?: string;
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

export interface ProcessPaymentData {
  bill_id: number;
  amount: number;
  payment_method: string;
  payment_date?: string;
  transaction_id?: string;
}

export async function fetchPayments(params?: PaymentListParams): Promise<PaginatedResponse<Payment>> {
  const res = await api.get(endpoints.payments.list, { params });
  const body = res.data;
  return {
    data: body.data ?? [],
    current_page: body.meta?.current_page,
    last_page: body.meta?.last_page,
    per_page: body.meta?.per_page,
    total: body.meta?.total,
    from: body.meta?.from,
    to: body.meta?.to,
  } as PaginatedResponse<Payment>;
}

export async function processPayment(data: ProcessPaymentData): Promise<Payment> {
  const res = await api.post(endpoints.payments.process, data);
  return res.data?.data ?? res.data;
}
