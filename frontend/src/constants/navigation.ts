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
  { to: '/billing', icon: FileText, label: 'Billing' },
  { to: '/meter-reading', icon: Gauge, label: 'Meter Reading' },
  { to: '/payments', icon: Receipt, label: 'Payments' },
  { to: '/complaints', icon: Bell, label: 'Complaints' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/gis', icon: MapPin, label: 'GIS Map' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
]

export const managementNav: NavItem[] = [
  { to: '/employees', icon: UserCog, label: 'Employees' },
  { to: '/roles-permissions', icon: Shield, label: 'Roles & Permissions' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]
