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
  Shield,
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

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  children?: { to: string; label: string; icon?: LucideIcon }[]
}

export const mainNav: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  {
    to: '/consumers',
    icon: Users,
    label: 'Consumers',
    children: [
      { to: '/consumers', label: 'All Consumers', icon: List },
      { to: '/add-consumer', label: 'Add Consumer', icon: UserPlus },
      { to: '/consumer-verification', label: 'Verification', icon: ClipboardCheck },
    ],
  },
  { to: '/meter-reading', icon: Gauge, label: 'Meter Management' },
  {
    to: '/payments',
    icon: Receipt,
    label: 'Payments',
    children: [
      { to: '/payments/record', label: 'Record Payment', icon: CreditCard },
      { to: '/payments', label: 'Payment Verification', icon: ClipboardCheck },
      { to: '/payments/history', label: 'Payment History', icon: Clock },
    ],
  },
  { to: '/billing', icon: FileText, label: 'Billing' },
  { to: '/complaints', icon: Bell, label: 'Complaints' },
  {
    to: '/inventory',
    icon: Package,
    label: 'Inventory',
    children: [
      { to: '/inventory', label: 'Stock Register', icon: Package },
      { to: '/inventory/stock-in', label: 'Stock In', icon: Download },
      { to: '/inventory/stock-out', label: 'Stock Out', icon: Upload },
      { to: '/inventory/transactions', label: 'Transaction History', icon: Clock },
    ],
  },
  { to: '/gis-network', icon: MapPin, label: 'GIS Network' },
  { to: '/employees', icon: UserCog, label: 'Employees' },
  {
    to: '/reports',
    icon: BarChart3,
    label: 'Reports',
    children: [
      { to: '/reports', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/reports/history', label: 'Report History', icon: ClipboardCheck },
    ],
  },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  {
    to: '/settings',
    icon: Settings,
    label: 'Settings',
    children: [
      { to: '/settings', label: 'Profile', icon: UserCog },
      { to: '/settings/billing', label: 'Billing Configuration', icon: CreditCard },
      { to: '/settings/organization-website', label: 'Organization & Website Management', icon: ClipboardCheck },
    ],
  },
]

export const managementNav: NavItem[] = []
