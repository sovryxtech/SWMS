export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  role: string
  is_active: boolean
  created_at: string
}

export interface Consumer {
  id: number
  consumer_code: string
  name: string
  citizenship_number: string | null
  phone: string | null
  email: string | null
  address: string | null
  ward_number: string | null
  municipality: string | null
  district: string | null
  province: string | null
  connection_type: string
  connection_status: string
  connection_date: string | null
  latitude: number | null
  longitude: number | null
  profile_photo: string | null
  meters?: Meter[]
  bills_count?: number
  total_billed?: number
  total_paid?: number
  created_at: string
}

export interface Meter {
  id: number
  meter_number: string
  consumer_id: number
  consumer?: Consumer
  meter_type: string
  initial_reading: number
  current_reading: number
  installation_date: string | null
  last_reading_date: string | null
  location_description: string | null
  status: string
  created_at: string
}

export interface MeterReading {
  id: number
  meter_id: number
  consumer_id: number
  reader_id: number
  previous_reading: number
  current_reading: number
  consumption: number
  reading_date: string
  meter_image: string | null
  latitude: number | null
  longitude: number | null
  is_synced: boolean
  source: string
}

export interface Tariff {
  id: number
  name: string
  connection_type: string
  min_charge: number
  rate_per_unit: number
  service_charge: number
  penalty_rate: number
  effective_from: string
  is_active: boolean
}

export interface Bill {
  id: number
  bill_number: string
  consumer_id: number
  consumer?: Consumer
  billing_period_start: string
  billing_period_end: string
  due_date: string
  previous_reading: number
  current_reading: number
  consumption: number
  usage_charge: number
  service_charge: number
  penalty: number
  total_amount: number
  paid_amount: number
  due_amount: number
  status: string
  payment_method: string | null
  paid_at: string | null
  payments?: Payment[]
  created_at: string
}

export interface Payment {
  id: number
  receipt_number: string
  bill_id: number
  consumer_id: number
  amount: number
  payment_method: string
  transaction_id: string | null
  payment_status: string
  payment_date: string
  collector?: User
}

export interface Complaint {
  id: number
  ticket_number: string
  consumer_id: number
  consumer?: Consumer
  subject: string
  description: string
  category: string | null
  priority: string
  status: string
  assigned_to: number | null
  assignedTo?: User
  assigned_at: string | null
  resolved_at: string | null
  resolution_notes: string | null
  created_at: string
}

export interface DashboardSummary {
  // All-time structural counts
  total_consumers: number
  active_consumers: number
  total_users: number
  outstanding: number
  overdue_bills_count: number

  // Period-scoped metrics
  total_bills: number
  total_collected: number
  pending_complaints: number
  new_consumers: number
  payments_count: number
  meter_readings_count: number

  // Period metadata returned by backend
  period?: string
  date_from?: string
  date_to?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  message: string
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface ConsumerDetail extends Consumer {
  payments?: Payment[]
  complaints?: Complaint[]
  consumption_summary?: { month: string; consumption: number }[]
  bills?: Bill[]
}
