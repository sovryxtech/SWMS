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
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const mainNav: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/consumers', icon: Users, label: 'Consumers' },
  { to: '/meter-reading', icon: Gauge, label: 'Meter Management' },
  { to: '/payments', icon: Receipt, label: 'Payments' },
  { to: '/billing', icon: FileText, label: 'Billing' },
  { to: '/complaints', icon: Bell, label: 'Complaints' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/gis-network', icon: MapPin, label: 'GIS Network' },
  { to: '/employees', icon: UserCog, label: 'Employees' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export const managementNav: NavItem[] = []
