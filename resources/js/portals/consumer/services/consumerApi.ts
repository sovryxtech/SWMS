import api from "@/services/api";
import { endpoints } from "@/services/endpoints";

export interface ConsumerInfo {
  id: number;
  consumer_code: string;
  name: string;
  phone: string | null;
  email: string;
  address: string | null;
  connection_status: string;
  connection_type: string;
  meter_number: string;
}

export interface ConsumerBill {
  id: number;
  bill_number: string;
  total_amount: number;
  due_amount: number;
  due_date: string;
  billing_period_end: string;
  status: string;
  consumption: number;
}

export interface ConsumerReading {
  current_reading: number;
  consumption: number;
  reading_date: string;
  previous_reading: number;
}

export interface UsageChartPoint {
  month: string;
  units: number;
}

export interface ConsumerNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  time: string;
}

export interface ConsumerRecentBill {
  id: number;
  bill_number: string;
  total_amount: number;
  status: string;
  billing_period_end: string;
  consumption: number;
}

export interface DashboardData {
  consumer: ConsumerInfo;
  current_bill: ConsumerBill | null;
  outstanding_due: number;
  last_reading: ConsumerReading | null;
  open_complaints_count: number;
  recent_bills: ConsumerRecentBill[];
  usage_chart: UsageChartPoint[];
  notifications: ConsumerNotification[];
}

export async function fetchDashboard(): Promise<DashboardData> {
  const res = await api.get(endpoints.citizen.dashboard);
  return res.data?.data ?? res.data;
}

export interface ConnectionConsumer {
  id: number;
  consumer_code: string;
  name: string;
  phone: string | null;
  email: string;
  address: string | null;
  profile_photo: string | null;
  connection_type: string;
  connection_status: string;
  connection_date: string | null;
  ward_number: string | null;
  municipality: string | null;
  district: string | null;
  province: string | null;
}

export interface ConnectionMeter {
  meter_number: string;
  meter_type: string | null;
  installation_date: string | null;
  initial_reading: number | null;
}

export interface ConnectionReading {
  current_reading: number;
  previous_reading: number;
  consumption: number;
  reading_date: string;
}

export interface ConnectionData {
  consumer: ConnectionConsumer;
  meter: ConnectionMeter | null;
  last_reading: ConnectionReading | null;
}

export async function fetchConnection(): Promise<ConnectionData> {
  const res = await api.get(endpoints.citizen.connection);
  return res.data?.data ?? res.data;
}

// ── Bills ──────────────────────────────────────────────────────────────────

export interface CitizenBill {
  id: number;
  bill_number: string;
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  previous_reading: number;
  current_reading: number;
  consumption: number;
  usage_charge: number;
  service_charge: number;
  tax_amount: number;
  penalty: number;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  status: string;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string;
  has_pending_payment?: boolean;
  qr_payment_url?: string | null;
  qr_expires_at?: string | null;
}

export async function fetchMyBills(): Promise<CitizenBill[]> {
  const res = await api.get(endpoints.citizen.bills);
  return res.data?.data ?? res.data;
}

export async function fetchMyBill(id: number): Promise<CitizenBill> {
  const res = await api.get(endpoints.citizen.bill(id));
  return res.data?.data ?? res.data;
}

// ── Notifications ──────────────────────────────────────────────────────────

export async function fetchConsumerNotifications(perPage = 5): Promise<ConsumerNotification[]> {
  const res = await api.get(endpoints.notifications.list, { params: { per_page: perPage } });
  return res.data?.data ?? [];
}

// ── Payments ───────────────────────────────────────────────────────────────

export interface CitizenPayment {
  id: number;
  receipt_number: string;
  bill_id: number;
  bill_number: string | null;
  billing_period: string | null;
  amount: number;
  payment_method: string;
  transaction_id: string | null;
  payment_status: string;
  payment_date: string | null;
  notes: string | null;
}

export interface RecordPaymentPayload {
  bill_id: number;
  payment_method: string;
  transaction_id?: string;
}

export interface RecordPaymentResult {
  receipt_number: string;
  bill_id: number;
  bill_number: string;
  amount: number;
  payment_method: string;
  payment_date: string | null;
  payment_status: string;
}

export async function fetchMyPayments(): Promise<CitizenPayment[]> {
  const res = await api.get(endpoints.citizen.payments);
  return res.data?.data ?? res.data;
}

export async function recordPayment(payload: RecordPaymentPayload): Promise<RecordPaymentResult> {
  const res = await api.post(endpoints.citizen.payments, payload);
  return res.data?.data ?? res.data;
}

// ── Complaints ─────────────────────────────────────────────────────────────

export interface CitizenComplaint {
  id: number;
  ticket_number: string;
  subject: string;
  description: string;
  category: string | null;
  priority: string;
  status: string;
  resolution_notes: string | null;
  assigned_to: number | null;
  assigned_at: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface FileComplaintPayload {
  subject: string;
  description: string;
  category?: string;
  priority?: string;
}

export async function fetchMyComplaints(): Promise<CitizenComplaint[]> {
  const res = await api.get(endpoints.citizen.complaints);
  return res.data?.data ?? res.data;
}

export async function fetchMyComplaint(id: number): Promise<CitizenComplaint> {
  const res = await api.get(`${endpoints.citizen.complaints}/${id}`);
  return res.data?.data ?? res.data;
}

export async function fileComplaint(payload: FileComplaintPayload): Promise<{ id: number; ticket_number: string }> {
  const res = await api.post(endpoints.citizen.complaints, payload);
  return res.data?.data ?? res.data;
}

// ── Profile ────────────────────────────────────────────────────────────────

export interface ConsumerProfile {
  id: number;
  consumer_code: string;
  name: string;
  phone: string | null;
  email: string;
  address: string | null;
  connection_type: string;
  connection_status: string;
  connection_date: string | null;
  ward_number: string | null;
  municipality: string | null;
  district: string | null;
  meter_number: string | null;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  address?: string;
  ward_number?: string;
  municipality?: string;
  district?: string;
}

export async function fetchProfile(): Promise<ConsumerProfile> {
  const res = await api.get(endpoints.citizen.dashboard);
  const data = res.data?.data ?? res.data;
  const consumer = data?.consumer;
  const meter = data?.last_reading;
  return {
    id: consumer?.id ?? 0,
    consumer_code: consumer?.consumer_code ?? '',
    name: consumer?.name ?? '',
    phone: consumer?.phone ?? null,
    email: consumer?.email ?? '',
    address: consumer?.address ?? null,
    connection_type: consumer?.connection_type ?? '',
    connection_status: consumer?.connection_status ?? '',
    connection_date: consumer?.connection_date ?? null,
    ward_number: consumer?.ward_number ?? null,
    municipality: consumer?.municipality ?? null,
    district: consumer?.district ?? null,
    meter_number: null,
  };
}

export async function fetchConnectionProfile(): Promise<ConsumerProfile> {
  const res = await api.get(endpoints.citizen.connection);
  const data = res.data?.data ?? res.data;
  const consumer = data?.consumer;
  const meter = data?.meter;
  return {
    id: consumer?.id ?? 0,
    consumer_code: consumer?.consumer_code ?? '',
    name: consumer?.name ?? '',
    phone: consumer?.phone ?? null,
    email: consumer?.email ?? '',
    address: consumer?.address ?? null,
    connection_type: consumer?.connection_type ?? '',
    connection_status: consumer?.connection_status ?? '',
    connection_date: consumer?.connection_date ?? null,
    ward_number: consumer?.ward_number ?? null,
    municipality: consumer?.municipality ?? null,
    district: consumer?.district ?? null,
    meter_number: meter?.meter_number ?? null,
  };
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<ConsumerProfile> {
  const res = await api.put(endpoints.citizen.profile, payload);
  const data = res.data?.data ?? res.data;
  const consumer = data?.consumer;
  return {
    id: consumer?.id ?? 0,
    consumer_code: consumer?.consumer_code ?? '',
    name: consumer?.name ?? '',
    phone: consumer?.phone ?? null,
    email: consumer?.email ?? '',
    address: consumer?.address ?? null,
    connection_type: consumer?.connection_type ?? '',
    connection_status: consumer?.connection_status ?? '',
    connection_date: consumer?.connection_date ?? null,
    ward_number: consumer?.ward_number ?? null,
    municipality: consumer?.municipality ?? null,
    district: consumer?.district ?? null,
    meter_number: null,
  };
}
