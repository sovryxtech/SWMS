import {
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  Gauge,
  Bell,
  Package,
  MapPin,
  BarChart3,
  UserCog,
  Settings,
  UserPlus,
  ClipboardCheck,
  List,
  CreditCard,
  Download,
  Upload,
  Clock,
  type LucideIcon,
} from 'lucide-react'
import type { TranslationKeys } from '@/i18n/translations/en'

export interface NavItem {
  to: string
  /** Translation key used to look up the display label */
  labelKey: TranslationKeys
  /** Fallback English label (used in title attribute) */
  label: string
  icon: LucideIcon
  children?: {
    to: string
    labelKey: TranslationKeys
    label: string
    icon?: LucideIcon
  }[]
}

export const mainNav: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, labelKey: 'dashboard', label: 'Dashboard' },
  {
    to: '/consumers',
    icon: Users,
    labelKey: 'consumers',
    label: 'Consumers',
    children: [
      { to: '/consumers',              labelKey: 'allConsumers', label: 'All Consumers',  icon: List },
      { to: '/add-consumer',           labelKey: 'addConsumer',  label: 'Add Consumer',   icon: UserPlus },
      { to: '/consumer-verification',  labelKey: 'verification', label: 'Verification',   icon: ClipboardCheck },
    ],
  },
  { to: '/meter-reading', icon: Gauge,    labelKey: 'meterManagement', label: 'Meter Management' },
  {
    to: '/payments',
    icon: Receipt,
    labelKey: 'payments',
    label: 'Payments',
    children: [
      { to: '/payments/record',  labelKey: 'recordPayment',      label: 'Record Payment',      icon: CreditCard },
      { to: '/payments',         labelKey: 'paymentVerification', label: 'Payment Verification', icon: ClipboardCheck },
      { to: '/payments/history', labelKey: 'paymentHistory',     label: 'Payment History',      icon: Clock },
    ],
  },
  { to: '/billing',    icon: FileText, labelKey: 'billing',    label: 'Billing' },
  { to: '/complaints', icon: Bell,     labelKey: 'complaints', label: 'Complaints' },
  {
    to: '/inventory',
    icon: Package,
    labelKey: 'inventory',
    label: 'Inventory',
    children: [
      { to: '/inventory',              labelKey: 'stockRegister',     label: 'Stock Register',      icon: Package },
      { to: '/inventory/stock-in',     labelKey: 'stockIn',           label: 'Stock In',            icon: Download },
      { to: '/inventory/stock-out',    labelKey: 'stockOut',          label: 'Stock Out',           icon: Upload },
      { to: '/inventory/transactions', labelKey: 'transactionHistory',label: 'Transaction History', icon: Clock },
    ],
  },
  { to: '/gis-network', icon: MapPin,   labelKey: 'gisNetwork',  label: 'GIS Network' },
  { to: '/employees',   icon: UserCog,  labelKey: 'employees',   label: 'Employees' },
  {
    to: '/reports',
    icon: BarChart3,
    labelKey: 'reports',
    label: 'Reports',
    children: [
      { to: '/reports',         labelKey: 'dashboard',     label: 'Dashboard',     icon: LayoutDashboard },
      { to: '/reports/history', labelKey: 'reportHistory', label: 'Report History', icon: ClipboardCheck },
    ],
  },
  { to: '/notifications', icon: Bell,     labelKey: 'notifications', label: 'Notifications' },
  {
    to: '/settings',
    icon: Settings,
    labelKey: 'settings',
    label: 'Settings',
    children: [
      { to: '/settings',                        labelKey: 'profile',             label: 'Profile',                            icon: UserCog },
      { to: '/settings/billing',                labelKey: 'billingConfiguration', label: 'Billing Configuration',             icon: CreditCard },
      { to: '/settings/organization-website',   labelKey: 'organizationWebsite', label: 'Organization & Website Management', icon: ClipboardCheck },
    ],
  },
]

export const managementNav: NavItem[] = []
