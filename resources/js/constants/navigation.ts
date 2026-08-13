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
  Building2,
  Tag,
  Megaphone,
  Landmark,
  ScrollText,
  PlusCircle,
  LifeBuoy,
  Globe,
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
  { to: '/help-support', icon: LifeBuoy, labelKey: 'helpSupport', label: 'Help & Support' },
  {
    to: '/settings',
    icon: Settings,
    labelKey: 'settings',
    label: 'Settings',
    children: [
      { to: '/profile',                        labelKey: 'profile',        
     label: 'Profile',                            icon: UserCog },
      { to: '/settings/billing',                labelKey: 'billingConfiguration', label: 'Billing Configuration',             icon: CreditCard },
      { to: '/settings/organization-website',   labelKey: 'organizationWebsite', label: 'Organization & Website Management', icon: ClipboardCheck },
    ],
  },
]

export const managementNav: NavItem[] = []

export const platformNav: NavItem[] = [
  {
    to: '/platform',
    icon: LayoutDashboard,
    labelKey: 'platformDashboard',
    label: 'Platform Dashboard',
  },
  {
    to: '/platform/organizations',
    icon: Building2,
    labelKey: 'organizations',
    label: 'Organizations',
    children: [
      { to: '/platform/organizations', labelKey: 'allOrganizations', label: 'All Organizations', icon: List },
      { to: '/platform/organizations/new', labelKey: 'addOrganization', label: 'Add Organization', icon: UserPlus },
    ],
  },
  {
    to: '/platform/plans',
    icon: Tag,
    labelKey: 'plans',
    label: 'Plans',
    children: [
      { to: '/platform/plans', labelKey: 'allPlans', label: 'All Plans', icon: List },
      { to: '/platform/plans/new', labelKey: 'addPlan', label: 'Add Plan', icon: PlusCircle },
    ],
  },
  { to: '/platform/subscriptions', icon: CreditCard, labelKey: 'subscriptions', label: 'Subscriptions' },
  { to: '/platform/revenue', icon: BarChart3, labelKey: 'revenue', label: 'Revenue' },
  { to: '/platform/reports', icon: FileText, labelKey: 'reports', label: 'Reports' },
  {
    to: '/platform/announcements',
    icon: Megaphone,
    labelKey: 'announcements',
    label: 'Announcements',
    children: [
      { to: '/platform/announcements', labelKey: 'allAnnouncements', label: 'All Announcements', icon: List },
      { to: '/platform/announcements/new', labelKey: 'addAnnouncement', label: 'Add Announcement', icon: PlusCircle },
    ],
  },
  { to: '/platform/payment-gateways', icon: Landmark, labelKey: 'paymentGateways', label: 'Payment Gateways' },
  { to: '/platform/website', icon: Globe, labelKey: 'websiteManagement', label: 'Website Management' },
  { to: '/platform/support', icon: LifeBuoy, labelKey: 'supportDesk', label: 'Support & Tickets' },
  { to: '/platform/settings', icon: Settings, labelKey: 'platformSettings', label: 'Platform Settings' },
  { to: '/platform/profile', icon: UserCog, labelKey: 'myProfile', label: 'My Profile' },
  { to: '/platform/audit-logs', icon: ScrollText, labelKey: 'auditLogs', label: 'Audit Logs' },
]
