import api from "@/services/api";
import { endpoints } from "@/services/endpoints";
import type { PaginatedResponse } from "@/types";

export type SupportRole = "super_admin" | "admin" | "billing_staff" | "accountant" | "technician" | "meter_reader" | "citizen";

export interface SupportUser {
  id: number;
  name: string;
  email?: string;
  phone?: string | null;
  role: string;
}

export interface SupportTicket {
  id: number;
  ticket_number: string;
  user_id: number;
  user_role: string;
  category: string | null;
  subject: string;
  description: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in_progress" | "resolved" | "closed";
  assigned_to: number | null;
  assigned_at: string | null;
  resolved_at: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
  user?: SupportUser;
  assignedTo?: SupportUser | null;
}

export interface SupportTicketMessage {
  id: number;
  support_ticket_id: number;
  user_id: number;
  message: string;
  is_staff: boolean;
  created_at: string;
  user?: SupportUser;
}

export interface SupportStats {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
  closed: number;
  unassigned?: number;
}

export interface CreateSupportTicketPayload {
  subject: string;
  description: string;
  category?: string;
  priority?: string;
}

export interface SupportTicketsResponse {
  items: SupportTicket[];
  total: number;
  current_page: number;
  last_page: number;
  per_page: number;
}

function toTicketsResponse(res: { data?: unknown }): SupportTicketsResponse {
  const body = res.data as any;
  const items: SupportTicket[] = body?.data ?? [];
  const meta = body?.meta ?? {};
  return {
    items,
    total: meta.total ?? items.length,
    current_page: meta.current_page ?? 1,
    last_page: meta.last_page ?? 1,
    per_page: meta.per_page ?? items.length,
  };
}

// ── User-facing (any authenticated user) ───────────────────────────────────

export async function fetchMyTickets(params?: {
  status?: string;
  page?: number;
  per_page?: number;
}): Promise<SupportTicketsResponse> {
  const res = await api.get(endpoints.support.myTickets, { params });
  return toTicketsResponse(res);
}

export async function fetchMySupportStats(): Promise<SupportStats> {
  const res = await api.get(endpoints.support.stats);
  return res.data?.data ?? res.data;
}

export async function createSupportTicket(payload: CreateSupportTicketPayload): Promise<SupportTicket> {
  const res = await api.post(endpoints.support.createTicket, payload);
  return res.data?.data ?? res.data;
}

export async function fetchSupportTicket(id: number): Promise<SupportTicket> {
  const res = await api.get(endpoints.support.ticket(id));
  return res.data?.data ?? res.data;
}

export async function fetchSupportMessages(id: number): Promise<SupportTicketMessage[]> {
  const res = await api.get(endpoints.support.messages(id));
  return res.data?.data ?? res.data;
}

export async function replyToSupportTicket(id: number, message: string): Promise<SupportTicketMessage> {
  const res = await api.post(endpoints.support.reply(id), { message });
  return res.data?.data ?? res.data;
}

// ── Super Admin management ─────────────────────────────────────────────────

export async function fetchAllSupportTickets(params?: {
  search?: string;
  status?: string;
  priority?: string;
  role?: string;
  category?: string;
  page?: number;
  per_page?: number;
}): Promise<SupportTicketsResponse> {
  const res = await api.get(endpoints.support.allTickets, { params });
  return toTicketsResponse(res);
}

export async function fetchAllSupportStats(): Promise<SupportStats> {
  const res = await api.get(endpoints.support.stats);
  return res.data?.data ?? res.data;
}

export async function updateSupportTicketStatus(
  id: number,
  status: SupportTicket["status"],
  resolution_notes?: string,
): Promise<SupportTicket> {
  const res = await api.put(endpoints.support.updateStatus(id), { status, resolution_notes });
  return res.data?.data ?? res.data;
}

export async function assignSupportTicket(id: number, assignedTo: number | null): Promise<SupportTicket> {
  const res = await api.put(endpoints.support.assign(id), { assigned_to: assignedTo });
  return res.data?.data ?? res.data;
}
