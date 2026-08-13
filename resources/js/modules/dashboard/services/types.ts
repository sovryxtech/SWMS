export interface DashboardSummary {
  total_consumers: number;
  active_consumers: number;
  total_users: number;
  outstanding: number;
  overdue_bills_count: number;
  new_consumers: number;
  total_bills: number;
  total_collected: number;
  payments_count: number;
  meter_readings_count: number;
  pending_complaints: number;
  period: string;
  date_from: string | null;
  date_to: string | null;
}

export interface MonthlyRevenue {
  month: string;
  total: number;
  count: number;
}

export interface RecentBill {
  id: number;
  bill_number?: string;
  consumer?: { name?: string; consumer_code?: string };
  consumer_name?: string;
  billing_month?: string;
  due_date?: string;
  due_amount?: number;
  amount?: number;
  status: string;
  created_at: string;
}

export interface PaginatedBills {
  data: RecentBill[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface CollectionEfficiency {
  total_billed: number;
  total_collected: number;
  efficiency: number;
  current_collection: number;
  arrears_collection: number;
  other_collection: number;
}

export interface DashboardPayment {
  id: number;
  receipt_number: string;
  amount: number;
  payment_method: string;
  payment_status: string;
  payment_date: string;
  consumer?: { id: number; name: string; consumer_code: string };
  consumer_id: number;
}

export interface DashboardConsumer {
  id: number;
  consumer_code: string;
  name: string;
  connection_status: string;
  created_at: string;
}

export interface DashboardNotification {
  id: number;
  type: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  data?: Record<string, unknown>;
}
