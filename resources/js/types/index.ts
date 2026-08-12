export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  role: string
  is_active: boolean
  created_at: string
  profile_photo?: string | null
  organization_id?: number | null
  organization?: Organization | null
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
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_no: number | null
  ward_id: number | null
  ward_name: string | null
  area_name: string | null
  province_name?: string
  district_name?: string
  palika_name?: string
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
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_no: number | null
  ward_id: number | null
  ward_name: string | null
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
  meter_reading_id: number | null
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
  payment_id?: string
  bill_id: number
  consumer_id: number
  amount: number
  payment_method: string
  transaction_id: string | null
  payment_status: string
  payment_date: string
  received_by?: string
  collected_by?: number
  notes?: string
  created_at?: string
  updated_at?: string
  collector?: User
  consumer?: Consumer
  bill?: Bill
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
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_no: number | null
  ward_id: number | null
  ward_name: string | null
  created_at: string
}

export interface Employee {
  id: number
  employee_code: string
  user_id: number
  user?: User
  designation: string | null
  department: string | null
  joining_date: string | null
  salary: number | null
  phone: string | null
  address: string | null
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_no: number | null
  ward_id: number | null
  ward_name: string | null
  work_ward_no: number | null
  is_active: boolean
  created_at: string
}

export interface InventoryItem {
  id: number
  item_code: string
  name: string
  category: string
  unit: string
  quantity: number
  min_quantity: number
  unit_price: number
  total_cost?: number
  supplier: string | null
  stock_location?: string | null
  description: string | null
  stock_status?: string
  province_id: number | null
  district_id: number | null
  palika_id: number | null
  ward_no: number | null
  ward_id: number | null
  ward_name: string | null
  transactions?: InventoryTransaction[]
  created_at: string
}

export interface InventoryTransaction {
  id: number
  transaction_number: string
  type: 'stock_in' | 'stock_out' | 'adjustment'
  quantity: number
  unit_cost: number
  total_cost: number
  reference_number: string | null
  supplier: string | null
  department: string | null
  requested_by: string | null
  work_order_number: string | null
  purpose: string | null
  location: string | null
  remarks: string | null
  item?: {
    id: number
    item_code: string
    name: string
    category: string
    unit: string
  }
  performed_by_name?: string
  created_at: string
}

export interface DashboardSummary {
  total_consumers: number
  active_consumers: number
  total_users: number
  outstanding: number
  overdue_bills_count: number
  total_bills: number
  total_collected: number
  pending_complaints: number
  new_consumers: number
  payments_count: number
  meter_readings_count: number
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

export interface ConsumerDocument {
  id: number
  consumer_id: number
  document_type: string
  file_path: string
  original_name: string
  url: string
  created_at: string
}

export interface Asset {
  id: number
  asset_code: string
  name: string
  type: string
  status: string
  description?: string | null
  location?: string | null
  latitude: number | null
  longitude: number | null
  coordinates?: number[][] | null
  installation_date?: string | null
  last_maintenance_date?: string | null
  manufacturer?: string | null
  model?: string | null
}

export interface MapData {
  consumers: Consumer[]
  assets: Asset[]
}

export interface ConsumerDetail extends Consumer {
  payments?: Payment[]
  complaints?: Complaint[]
  documents?: ConsumerDocument[]
  consumption_summary?: { month: string; consumption: number }[]
  bills?: Bill[]
}

// ─── SaaS Platform (Super Admin) ────────────────────────────────────────────

export type OrganizationStatus = 'active' | 'suspended' | 'inactive'

export interface OrganizationPaymentGatewayConfig {
  gateway_id: number | null
  gateway_name?: string | null
  merchant_id?: string | null
  merchant_code?: string | null
  api_key?: string | null
  secret_key?: string | null
  environment?: 'sandbox' | 'production'
  is_enabled?: boolean
}

export interface Organization {
  id: number
  name: string
  code: string
  slug: string
  email: string | null
  phone: string | null
  address: string | null
  municipality: string | null
  district: string | null
  province: string | null
  status: OrganizationStatus
  theme_color: string | null
  logo: string | null
  total_consumers?: number
  total_users?: number
  subscription_status?: string
  subscription_plan?: string | null
  subscription_ends_on?: string | null
  payment_gateway_config?: OrganizationPaymentGatewayConfig | null
  created_at: string
}

export interface Plan {
  id: number
  name: string
  code: string
  description: string | null
  price_monthly: number
  price_yearly: number
  currency: string
  max_consumers: number | null
  max_users: number | null
  features: string[]
  is_active: boolean
  created_at: string
}

export interface Subscription {
  id: number
  organization_id: number
  organization_name?: string
  plan_id: number
  plan_name?: string
  status: 'trial' | 'active' | 'past_due' | 'expired' | 'cancelled'
  billing_cycle: 'monthly' | 'yearly'
  amount: number
  starts_on: string
  ends_on: string
  created_at: string
}

export interface Announcement {
  id: number
  title: string
  body: string
  audience: 'all' | 'super_admin' | 'tenant_staff' | 'consumer'
  priority: 'normal' | 'important' | 'critical'
  is_published: boolean
  published_at: string | null
  created_by: string | null
  created_at: string
}

export interface PlatformSetting {
  id: number
  key: string
  value: unknown
  group: string
  description: string | null
  updated_at?: string
}

export interface PlatformPaymentGateway {
  id: number
  name: string
  code: string
  provider: string
  merchant_id: string | null
  merchant_code: string | null
  api_key: string | null
  secret_key: string | null
  webhook_url: string | null
  callback_url: string | null
  success_url: string | null
  failure_url: string | null
  environment: 'sandbox' | 'production'
  is_enabled: boolean
  created_at: string
}

export interface AuditLogEntry {
  id: number
  user_id: number | null
  user_name: string | null
  organization_id: number | null
  organization_name: string | null
  module: string
  action: string
  description: string | null
  ip_address: string | null
  created_at: string
}

export interface PlatformStats {
  organizations: number
  active_organizations: number
  suspended_organizations: number
  total_consumers: number
  total_users: number
  active_subscriptions: number
  trial_subscriptions: number
  monthly_recurring_revenue: number
  published_announcements: number
  enabled_gateways: number
  monthly_signups: number
}
