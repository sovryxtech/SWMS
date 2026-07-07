export type ReportCategory = 
  | 'consumer' | 'reading' | 'billing' | 'collection' | 'payment'
  | 'complaint' | 'meter' | 'inventory' | 'staff' | 'ward' | 'audit' | 'revenue'

export interface ReportType {
  key: string
  label: string
  description: string
  category: ReportCategory
}

export interface ReportParams {
  date_from?: string
  date_to?: string
  ward?: string
  status?: string
  connection_type?: string
  payment_method?: string
  priority?: string
  category?: string
  reader_id?: number
  collector_id?: number
  amount_min?: number
  amount_max?: number
  meter_number?: string
  consumer_id?: number
  consumer_name?: string
}

export interface ReportResult {
  id: string
  type: string
  label: string
  generatedAt: string
  params: ReportParams
  summary: ReportSummary[]
  columns: string[]
  rows: Record<string, unknown>[]
}

export interface ReportSummary {
  label: string
  value: string
  variant?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan'
}

export interface SavedReport {
  id: string
  name: string
  type: string
  category: ReportCategory
  params: ReportParams
  createdAt: string
  lastRun: string | null
  pinned: boolean
}

export interface ScheduledReport {
  id: string
  name: string
  type: string
  frequency: 'daily' | 'weekly' | 'monthly'
  params: ReportParams
  recipients: string[]
  enabled: boolean
  lastSent: string | null
  nextRun: string
}

export interface ReportHistoryItem {
  id: string
  type: string
  label: string
  generatedAt: string
  exportedAt: string | null
  format: 'pdf' | 'excel' | 'csv' | 'print'
  user: string
}

export const reportCategories: { key: ReportCategory; label: string; icon: string; description: string }[] = [
  { key: 'consumer', label: 'Consumer Reports', icon: 'Users', description: 'Consumer demographics, growth, and connection analysis' },
  { key: 'reading', label: 'Reading Reports', icon: 'Gauge', description: 'Meter reading performance, consumption, and exceptions' },
  { key: 'billing', label: 'Billing Reports', icon: 'FileText', description: 'Bill generation, dues, revenue, and adjustments' },
  { key: 'collection', label: 'Collection Reports', icon: 'Wallet', description: 'Collection efficiency, trends, and outstanding' },
  { key: 'payment', label: 'Payment Reports', icon: 'CreditCard', description: 'Payment methods, transactions, and refunds' },
  { key: 'complaint', label: 'Complaint Reports', icon: 'Bell', description: 'Complaint tracking, resolution, and response times' },
  { key: 'meter', label: 'Meter Reports', icon: 'Activity', description: 'Meter inventory, status, and replacements' },
  { key: 'inventory', label: 'Inventory Reports', icon: 'Package', description: 'Stock levels, purchases, and material usage' },
  { key: 'staff', label: 'Staff Reports', icon: 'Briefcase', description: 'Staff performance, attendance, and task completion' },
  { key: 'ward', label: 'Ward Reports', icon: 'MapPin', description: 'Ward-wise revenue, collection, and consumer data' },
  { key: 'audit', label: 'Audit Reports', icon: 'Shield', description: 'Change logs, activity audit, and compliance' },
  { key: 'revenue', label: 'Revenue Reports', icon: 'TrendingUp', description: 'Revenue trends, forecasts, and comparisons' },
]

export const reportTypes: ReportType[] = [
  { key: 'total-consumers', label: 'Total Consumers', description: 'Complete list of all registered consumers', category: 'consumer' },
  { key: 'active-consumers', label: 'Active Consumers', description: 'Currently active consumer connections', category: 'consumer' },
  { key: 'inactive-consumers', label: 'Inactive Consumers', description: 'Disconnected or inactive consumers', category: 'consumer' },
  { key: 'new-connections', label: 'New Connections', description: 'Recently registered connections', category: 'consumer' },
  { key: 'consumer-directory', label: 'Consumer Directory', description: 'Searchable consumer directory with contact info', category: 'consumer' },
  { key: 'ward-wise-consumers', label: 'Ward Wise Consumers', description: 'Consumer distribution by ward', category: 'consumer' },
  { key: 'connection-wise', label: 'Connection Wise', description: 'Consumers grouped by connection type', category: 'consumer' },
  { key: 'consumer-growth', label: 'Consumer Growth', description: 'Monthly consumer registration trends', category: 'consumer' },
  { key: 'daily-reading', label: 'Daily Reading', description: 'Meter readings recorded today', category: 'reading' },
  { key: 'monthly-reading', label: 'Monthly Reading', description: 'Monthly meter reading summary', category: 'reading' },
  { key: 'pending-reading', label: 'Pending Reading', description: 'Meters pending reading for current cycle', category: 'reading' },
  { key: 'missed-reading', label: 'Missed Reading', description: 'Meters that were missed in current cycle', category: 'reading' },
  { key: 'reader-performance', label: 'Reader Performance', description: 'Meter reader productivity metrics', category: 'reading' },
  { key: 'consumption-report', label: 'Consumption Report', description: 'Water consumption analysis by period', category: 'reading' },
  { key: 'generated-bills', label: 'Generated Bills', description: 'All bills generated in selected period', category: 'billing' },
  { key: 'pending-bills', label: 'Pending Bills', description: 'Bills awaiting payment', category: 'billing' },
  { key: 'paid-bills', label: 'Paid Bills', description: 'Successfully paid bills', category: 'billing' },
  { key: 'overdue-bills', label: 'Overdue Bills', description: 'Past due bills requiring collection', category: 'billing' },
  { key: 'revenue-report', label: 'Revenue Report', description: 'Billing revenue analysis', category: 'billing' },
  { key: 'due-report', label: 'Due Report', description: 'Amounts due within selected period', category: 'billing' },
  { key: 'daily-collection', label: 'Daily Collection', description: 'Cash and online collection by day', category: 'collection' },
  { key: 'monthly-collection', label: 'Monthly Collection', description: 'Monthly collection totals and trends', category: 'collection' },
  { key: 'yearly-collection', label: 'Yearly Collection', description: 'Annual collection comparison', category: 'collection' },
  { key: 'ward-wise-collection', label: 'Ward Wise Collection', description: 'Collection performance by ward', category: 'collection' },
  { key: 'outstanding', label: 'Outstanding Collection', description: 'Accounts with outstanding balances', category: 'collection' },
  { key: 'cash-payments', label: 'Cash Payments', description: 'Cash payment transactions', category: 'payment' },
  { key: 'online-payments', label: 'Online Payments', description: 'Digital payment transactions', category: 'payment' },
  { key: 'open-complaints', label: 'Open Complaints', description: 'Currently open complaint tickets', category: 'complaint' },
  { key: 'resolved-complaints', label: 'Resolved Complaints', description: 'Complaints resolved in period', category: 'complaint' },
  { key: 'complaint-type', label: 'Complaint Type Report', description: 'Complaints grouped by category', category: 'complaint' },
  { key: 'installed-meters', label: 'Installed Meters', description: 'All meters currently installed', category: 'meter' },
  { key: 'damaged-meters', label: 'Damaged Meters', description: 'Reported damaged or faulty meters', category: 'meter' },
  { key: 'available-meters', label: 'Available Meters', description: 'Meters in stock ready for installation', category: 'inventory' },
  { key: 'meter-stock', label: 'Meter Stock', description: 'Complete meter inventory levels', category: 'inventory' },
  { key: 'reader-performance-report', label: 'Reader Performance', description: 'Individual reader performance metrics', category: 'staff' },
  { key: 'staff-activity', label: 'User Activity', description: 'User login and action audit log', category: 'staff' },
  { key: 'ward-revenue', label: 'Ward Wise Revenue', description: 'Revenue generated per ward', category: 'ward' },
  { key: 'ward-consumers', label: 'Ward Wise Consumers', description: 'Consumer count per ward', category: 'ward' },
  { key: 'reading-audit', label: 'Reading Audit', description: 'Meter reading change history', category: 'audit' },
  { key: 'payment-audit', label: 'Payment Audit', description: 'Payment transaction audit trail', category: 'audit' },
]
