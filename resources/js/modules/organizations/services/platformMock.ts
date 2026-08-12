import type {
  Announcement,
  AuditLogEntry,
  Organization,
  Plan,
  PlatformPaymentGateway,
  PlatformSetting,
  PlatformStats,
  Subscription,
} from '@/types'

const LS_ORGS = 'swms_mock_organizations'
const LS_PLANS = 'swms_mock_plans'
const LS_SUBS = 'swms_mock_subscriptions'
const LS_ANNOUNCEMENTS = 'swms_mock_announcements'
const LS_GATEWAYS = 'swms_mock_payment_gateways'
const LS_SETTINGS = 'swms_mock_platform_settings'
const LS_AUDIT = 'swms_mock_audit_logs'

function load<T>(key: string, seed: () => T[]): T[] {
  const raw = localStorage.getItem(key)
  if (raw) {
    try {
      return JSON.parse(raw) as T[]
    } catch {
      /* fall through to seed */
    }
  }
  const data = seed()
  save(key, data)
  return data
}

function save<T>(key: string, data: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    /* ignore quota errors */
  }
}

export function clearPlatformMock() {
  ;[
    LS_ORGS,
    LS_PLANS,
    LS_SUBS,
    LS_ANNOUNCEMENTS,
    LS_GATEWAYS,
    LS_SETTINGS,
    LS_AUDIT,
  ].forEach((k) => localStorage.removeItem(k))
}

function seedOrganizations(): Organization[] {
  const now = new Date().toISOString()
  return [
    {
      id: 1,
      name: 'Soveryx Tech Pvt. Ltd. / SWMS',
      code: 'SWMS',
      slug: 'swms',
      email: 'admin@swms.gov.np',
      phone: '014567890',
      address: 'Kathmandu Metropolitan City',
      municipality: 'Kathmandu',
      district: 'Kathmandu',
      province: 'Bagmati',
      status: 'active',
      theme_color: '#2563eb',
      logo: null,
      total_consumers: 1240,
      total_users: 18,
      subscription_status: 'active',
      subscription_plan: 'Enterprise',
      subscription_ends_on: '2026-12-31',
      payment_gateway_config: {
        gateway_id: 1,
        gateway_name: 'eSewa',
        merchant_id: 'ESEWA-MERCH-001',
        merchant_code: 'NPR',
        api_key: 'esewa_live_9f8a****',
        secret_key: '••••••••••••••••',
        environment: 'production',
        is_enabled: true,
      },
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      name: 'Lalitpur Metropolitan City Water',
      code: 'LMCW',
      slug: 'lalitpur-water',
      email: 'water@lalitpur.gov.np',
      phone: '015532486',
      address: 'Pulchowk, Lalitpur',
      municipality: 'Lalitpur',
      district: 'Lalitpur',
      province: 'Bagmati',
      status: 'active',
      theme_color: '#0ea5e9',
      logo: null,
      total_consumers: 3120,
      total_users: 32,
      subscription_status: 'active',
      subscription_plan: 'Enterprise',
      subscription_ends_on: '2026-08-15',
      payment_gateway_config: {
        gateway_id: 2,
        gateway_name: 'Khalti',
        merchant_id: 'KHL-MERCH-002',
        merchant_code: null,
        api_key: 'khalti_live_3d1c****',
        secret_key: '••••••••••••••••',
        environment: 'production',
        is_enabled: true,
      },
      created_at: '2024-02-10T00:00:00Z',
    },
    {
      id: 3,
      name: 'Pokhara Water Users Association',
      code: 'PWUA',
      slug: 'pokhara-water',
      email: 'info@pokharawater.org.np',
      phone: '061465738',
      address: 'Bagar, Pokhara',
      municipality: 'Pokhara',
      district: 'Kaski',
      province: 'Gandaki',
      status: 'active',
      theme_color: '#10b981',
      logo: null,
      total_consumers: 875,
      total_users: 11,
      subscription_status: 'trial',
      subscription_plan: 'Growth',
      subscription_ends_on: '2026-08-20',
      created_at: now,
    },
    {
      id: 4,
      name: 'Dharan Drinking Water Board',
      code: 'DDWB',
      slug: 'dharan-water',
      email: 'dharan@waterboard.gov.np',
      phone: '025532222',
      address: 'Dharan-8, Sunsari',
      municipality: 'Dharan',
      district: 'Sunsari',
      province: 'Koshi',
      status: 'suspended',
      theme_color: '#f59e0b',
      logo: null,
      total_consumers: 640,
      total_users: 9,
      subscription_status: 'expired',
      subscription_plan: 'Growth',
      subscription_ends_on: '2026-05-01',
      created_at: '2025-03-01T00:00:00Z',
    },
    {
      id: 5,
      name: 'Butwal Sub-Metropolitan Water',
      code: 'BSMW',
      slug: 'butwal-water',
      email: 'water@butwalmun.gov.np',
      phone: '071541234',
      address: 'Butwal-11, Rupandehi',
      municipality: 'Butwal',
      district: 'Rupandehi',
      province: 'Lumbini',
      status: 'inactive',
      theme_color: '#8b5cf6',
      logo: null,
      total_consumers: 0,
      total_users: 0,
      subscription_status: 'cancelled',
      subscription_plan: null,
      subscription_ends_on: null,
      created_at: '2025-11-15T00:00:00Z',
    },
  ]
}

function seedPlans(): Plan[] {
  return [
    {
      id: 1,
      name: 'Starter',
      code: 'STARTER',
      description: 'For small water user groups getting started with digital billing.',
      price_monthly: 500,
      price_yearly: 5400,
      currency: 'NPR',
      max_consumers: 500,
      max_users: 5,
      features: ['Up to 500 consumers', 'Billing & payments', 'Meter reading app', 'Email support'],
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      name: 'Growth',
      code: 'GROWTH',
      description: 'For municipalities managing thousands of connections.',
      price_monthly: 1500,
      price_yearly: 16200,
      currency: 'NPR',
      max_consumers: 5000,
      max_users: 20,
      features: ['Up to 5,000 consumers', 'Everything in Starter', 'Complaint tracking', 'Reports & analytics', 'Priority support'],
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 3,
      name: 'Enterprise',
      code: 'ENTERPRISE',
      description: 'For large metropolitan systems with advanced requirements.',
      price_monthly: 4000,
      price_yearly: 43200,
      currency: 'NPR',
      max_consumers: null,
      max_users: null,
      features: ['Unlimited consumers', 'Everything in Growth', 'GIS integration', 'Custom branding', 'Dedicated account manager', 'SLA support'],
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
    },
  ]
}

function seedSubscriptions(): Subscription[] {
  return [
    {
      id: 1,
      organization_id: 1,
      organization_name: 'Soveryx Tech Pvt. Ltd. / SWMS',
      plan_id: 3,
      plan_name: 'Enterprise',
      status: 'active',
      billing_cycle: 'yearly',
      amount: 43200,
      starts_on: '2026-01-01',
      ends_on: '2026-12-31',
      created_at: '2026-01-01T00:00:00Z',
    },
    {
      id: 2,
      organization_id: 2,
      organization_name: 'Lalitpur Metropolitan City Water',
      plan_id: 3,
      plan_name: 'Enterprise',
      status: 'active',
      billing_cycle: 'yearly',
      amount: 43200,
      starts_on: '2025-08-15',
      ends_on: '2026-08-15',
      created_at: '2025-08-15T00:00:00Z',
    },
    {
      id: 3,
      organization_id: 3,
      organization_name: 'Pokhara Water Users Association',
      plan_id: 2,
      plan_name: 'Growth',
      status: 'trial',
      billing_cycle: 'monthly',
      amount: 0,
      starts_on: new Date().toISOString().slice(0, 10),
      ends_on: '2026-08-20',
      created_at: new Date().toISOString(),
    },
    {
      id: 4,
      organization_id: 4,
      organization_name: 'Dharan Drinking Water Board',
      plan_id: 2,
      plan_name: 'Growth',
      status: 'expired',
      billing_cycle: 'monthly',
      amount: 1500,
      starts_on: '2025-05-01',
      ends_on: '2026-05-01',
      created_at: '2025-05-01T00:00:00Z',
    },
  ]
}

function seedAnnouncements(): Announcement[] {
  const now = new Date().toISOString()
  return [
    {
      id: 1,
      title: 'Platform maintenance window',
      body: 'SWMS will be under scheduled maintenance on Sunday from 23:00 to 02:00 NPT. Billing and payment services may be temporarily unavailable.',
      audience: 'all',
      priority: 'important',
      is_published: true,
      published_at: now,
      created_by: 'Platform Super Admin',
      created_at: now,
    },
    {
      id: 2,
      title: 'New payment gateway onboarding',
      body: 'Fonepay integration is now available for production. Contact support to enable it for your organization.',
      audience: 'tenant_staff',
      priority: 'normal',
      is_published: true,
      published_at: '2026-07-20T00:00:00Z',
      created_by: 'Platform Super Admin',
      created_at: '2026-07-20T00:00:00Z',
    },
    {
      id: 3,
      title: 'Yearly plan discount ends soon',
      body: 'Save 10% by switching to yearly billing before the end of the fiscal year.',
      audience: 'all',
      priority: 'critical',
      is_published: false,
      published_at: null,
      created_by: 'Platform Super Admin',
      created_at: '2026-07-25T00:00:00Z',
    },
  ]
}

function seedGateways(): PlatformPaymentGateway[] {
  return [
    {
      id: 1,
      name: 'eSewa',
      code: 'esewa',
      provider: 'eSewa Pvt. Ltd.',
      merchant_id: 'ESEWA-MERCH-001',
      merchant_code: 'NPR',
      api_key: 'esewa_live_9f8a****',
      secret_key: '••••••••••••••••',
      webhook_url: 'https://swms.gov.np/api/webhooks/esewa',
      callback_url: null,
      success_url: 'https://swms.gov.np/payments/success',
      failure_url: 'https://swms.gov.np/payments/failure',
      environment: 'production',
      is_enabled: true,
      created_at: '2024-01-10T00:00:00Z',
    },
    {
      id: 2,
      name: 'Khalti',
      code: 'khalti',
      provider: 'Khalti Pvt. Ltd.',
      merchant_id: 'KHL-MERCH-002',
      merchant_code: null,
      api_key: 'khalti_live_3d1c****',
      secret_key: '••••••••••••••••',
      webhook_url: 'https://swms.gov.np/api/webhooks/khalti',
      callback_url: null,
      success_url: 'https://swms.gov.np/payments/success',
      failure_url: 'https://swms.gov.np/payments/failure',
      environment: 'production',
      is_enabled: true,
      created_at: '2024-03-05T00:00:00Z',
    },
    {
      id: 3,
      name: 'Fonepay (Sandbox)',
      code: 'fonepay',
      provider: 'Fonepay',
      merchant_id: 'FP-SANDBOX-003',
      merchant_code: 'FPNEPAL',
      api_key: 'sandbox_key_****',
      secret_key: '••••••••••••••••',
      webhook_url: 'https://swms.gov.np/api/webhooks/fonepay',
      callback_url: null,
      success_url: 'https://swms.gov.np/payments/success',
      failure_url: 'https://swms.gov.np/payments/failure',
      environment: 'sandbox',
      is_enabled: false,
      created_at: '2026-07-01T00:00:00Z',
    },
  ]
}

function seedSettings(): PlatformSetting[] {
  return [
    { id: 1, key: 'platform.app_name', value: 'SWMS', group: 'general', description: 'Public platform name shown across the SaaS.', updated_at: '2026-07-01T00:00:00Z' },
    { id: 2, key: 'platform.app_url', value: 'https://swms.gov.np', group: 'general', description: 'Base URL of the platform.' },
    { id: 3, key: 'platform.support_email', value: 'support@swms.gov.np', group: 'general', description: 'Support email for organizations.' },
    { id: 4, key: 'platform.default_locale', value: 'en', group: 'localization', description: 'Default language for new organizations.' },
    { id: 5, key: 'platform.timezone', value: 'Asia/Kathmandu', group: 'localization', description: 'Default timezone for the platform.' },
    { id: 6, key: 'platform.maintenance_mode', value: false, group: 'operations', description: 'When on, tenants see a maintenance notice.' },
    { id: 7, key: 'platform.registration_open', value: true, group: 'operations', description: 'Allow new organization signups.' },
  ]
}

function seedAuditLogs(): AuditLogEntry[] {
  const now = new Date().toISOString()
  return [
    { id: 1, user_id: 0, user_name: 'Platform Super Admin', organization_id: null, organization_name: null, module: 'organization', action: 'created', description: 'Created organization "Pokhara Water Users Association"', ip_address: '192.168.1.10', created_at: now },
    { id: 2, user_id: 0, user_name: 'Platform Super Admin', organization_id: null, organization_name: null, module: 'gateway', action: 'updated', description: 'Updated eSewa gateway environment to production', ip_address: '192.168.1.10', created_at: now },
    { id: 3, user_id: 0, user_name: 'Platform Super Admin', organization_id: null, organization_name: null, module: 'announcement', action: 'published', description: 'Published announcement "Platform maintenance window"', ip_address: '192.168.1.10', created_at: now },
    { id: 4, user_id: 5, user_name: 'Billing Officer', organization_id: 2, organization_name: 'Lalitpur Metropolitan City Water', module: 'billing', action: 'generated', description: 'Generated 320 bills for period May 2026', ip_address: '10.0.2.15', created_at: '2026-08-01T09:12:00Z' },
    { id: 5, user_id: 6, user_name: 'Meter Reader', organization_id: 1, organization_name: 'Soveryx Tech Pvt. Ltd. / SWMS', module: 'reading', action: 'synced', description: 'Synced 48 offline meter readings', ip_address: '10.0.3.22', created_at: '2026-07-31T17:45:00Z' },
    { id: 6, user_id: 0, user_name: 'Platform Super Admin', organization_id: null, organization_name: null, module: 'settings', action: 'updated', description: 'Updated platform support email', ip_address: '192.168.1.10', created_at: '2026-07-30T08:00:00Z' },
    { id: 7, user_id: 9, user_name: 'Accountant', organization_id: 3, organization_name: 'Pokhara Water Users Association', module: 'payment', action: 'verified', description: 'Verified payment RCPT-2083-0012 for consumer CNS-000123', ip_address: '10.0.4.11', created_at: '2026-07-29T14:20:00Z' },
  ]
}

// ── Getters ────────────────────────────────────────────────────────────────

export function getMockOrganizations(): Organization[] {
  return load(LS_ORGS, seedOrganizations)
}

export function getMockPlans(): Plan[] {
  return load(LS_PLANS, seedPlans)
}

export function getMockSubscriptions(): Subscription[] {
  return load(LS_SUBS, seedSubscriptions)
}

export function getMockAnnouncements(): Announcement[] {
  return load(LS_ANNOUNCEMENTS, seedAnnouncements)
}

export function getMockGateways(): PlatformPaymentGateway[] {
  return load(LS_GATEWAYS, seedGateways)
}

export function getMockPlatformSettings(): PlatformSetting[] {
  return load(LS_SETTINGS, seedSettings)
}

export function getMockAuditLogs(): AuditLogEntry[] {
  return load(LS_AUDIT, seedAuditLogs)
}

// ── Mutators ───────────────────────────────────────────────────────────────

export function saveMockOrganization(org: Organization): Organization {
  const list = getMockOrganizations()
  const idx = list.findIndex((o) => o.id === org.id)
  if (idx >= 0) list[idx] = org
  else list.unshift(org)
  save(LS_ORGS, list)
  return org
}

export function removeMockOrganization(id: number) {
  save(LS_ORGS, getMockOrganizations().filter((o) => o.id !== id))
}

export function saveMockPlan(plan: Plan): Plan {
  const list = getMockPlans()
  const idx = list.findIndex((p) => p.id === plan.id)
  if (idx >= 0) list[idx] = plan
  else list.unshift(plan)
  save(LS_PLANS, list)
  return plan
}

export function removeMockPlan(id: number) {
  save(LS_PLANS, getMockPlans().filter((p) => p.id !== id))
}

export function saveMockSubscription(sub: Subscription): Subscription {
  const list = getMockSubscriptions()
  const idx = list.findIndex((s) => s.id === sub.id)
  if (idx >= 0) list[idx] = sub
  else list.unshift(sub)
  save(LS_SUBS, list)
  return sub
}

export function saveMockAnnouncement(a: Announcement): Announcement {
  const list = getMockAnnouncements()
  const idx = list.findIndex((x) => x.id === a.id)
  if (idx >= 0) list[idx] = a
  else list.unshift(a)
  save(LS_ANNOUNCEMENTS, list)
  return a
}

export function removeMockAnnouncement(id: number) {
  save(LS_ANNOUNCEMENTS, getMockAnnouncements().filter((a) => a.id !== id))
}

export function saveMockGateway(g: PlatformPaymentGateway): PlatformPaymentGateway {
  const list = getMockGateways()
  const idx = list.findIndex((x) => x.id === g.id)
  if (idx >= 0) list[idx] = g
  else list.unshift(g)
  save(LS_GATEWAYS, list)
  return g
}

export function removeMockGateway(id: number) {
  save(LS_GATEWAYS, getMockGateways().filter((g) => g.id !== id))
}

export function saveMockPlatformSettings(settings: PlatformSetting[]) {
  save(LS_SETTINGS, settings)
}

export function addMockAuditLog(entry: Omit<AuditLogEntry, 'id' | 'created_at'>) {
  const list = getMockAuditLogs()
  list.unshift({
    ...entry,
    id: Date.now(),
    created_at: new Date().toISOString(),
  })
  save(LS_AUDIT, list)
}

// ── Derived stats ──────────────────────────────────────────────────────────

export function getMockPlatformStats(): PlatformStats {
  const orgs = getMockOrganizations()
  const subs = getMockSubscriptions()
  const plans = getMockPlans()
  const announcements = getMockAnnouncements()
  const gateways = getMockGateways()

  const activeSubs = subs.filter((s) => s.status === 'active')
  const mrr = activeSubs.reduce((sum, s) => {
    const plan = plans.find((p) => p.id === s.plan_id)
    const price = s.billing_cycle === 'yearly' ? (plan?.price_yearly ?? 0) / 12 : (plan?.price_monthly ?? s.amount)
    return sum + (price || s.amount)
  }, 0)

  return {
    organizations: orgs.length,
    active_organizations: orgs.filter((o) => o.status === 'active').length,
    suspended_organizations: orgs.filter((o) => o.status === 'suspended').length,
    total_consumers: orgs.reduce((sum, o) => sum + (o.total_consumers ?? 0), 0),
    total_users: orgs.reduce((sum, o) => sum + (o.total_users ?? 0), 0),
    active_subscriptions: activeSubs.length,
    trial_subscriptions: subs.filter((s) => s.status === 'trial').length,
    monthly_recurring_revenue: mrr,
    published_announcements: announcements.filter((a) => a.is_published).length,
    enabled_gateways: gateways.filter((g) => g.is_enabled).length,
    monthly_signups: 0,
  }
}
