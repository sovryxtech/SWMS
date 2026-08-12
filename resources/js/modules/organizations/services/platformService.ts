import api from "@/api/client"
import { endpoints } from "@/services/endpoints"
import type {
  Announcement,
  AuditLogEntry,
  Organization,
  Plan,
  PlatformPaymentGateway,
  PlatformSetting,
  PlatformStats,
  Subscription,
} from "@/types"
import {
  addMockAuditLog,
  getMockAnnouncements,
  getMockAuditLogs,
  getMockGateways,
  getMockOrganizations,
  getMockPlatformSettings,
  getMockPlatformStats,
  getMockPlans,
  getMockSubscriptions,
  removeMockAnnouncement,
  removeMockGateway,
  removeMockOrganization,
  removeMockPlan,
  saveMockAnnouncement,
  saveMockGateway,
  saveMockOrganization,
  saveMockPlan,
  saveMockPlatformSettings,
  saveMockSubscription,
} from "./platformMock"

function normalize<T>(res: unknown): T {
  const r = res as { data?: T }
  return r?.data ?? (res as T)
}

function paginate<T>(rows: T[], page = 1, perPage = 10) {
  const total = rows.length
  const from = total === 0 ? 0 : (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)
  return {
    data: rows.slice((page - 1) * perPage, page * perPage),
    current_page: page,
    last_page: Math.max(1, Math.ceil(total / perPage)),
    per_page: perPage,
    total,
    from,
    to,
  }
}

// ── Stats ──────────────────────────────────────────────────────────────────

export async function fetchPlatformStats(): Promise<PlatformStats> {
  try {
    const res = await api.get(endpoints.platform.stats)
    return normalize<PlatformStats>(res.data)
  } catch {
    return getMockPlatformStats()
  }
}

// ── Organizations ──────────────────────────────────────────────────────────

export interface OrganizationListParams {
  page?: number
  per_page?: number
  search?: string
  status?: string
}

export async function fetchOrganizations(params?: OrganizationListParams) {
  try {
    const res = await api.get(endpoints.platform.organizations, { params })
    const body = res.data as {
      data?: Organization[]
      meta?: { current_page: number; last_page: number; per_page: number; total: number; from: number; to: number }
    }
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page ?? 1,
      last_page: body.meta?.last_page ?? 1,
      per_page: body.meta?.per_page ?? 10,
      total: body.meta?.total ?? 0,
      from: body.meta?.from ?? 0,
      to: body.meta?.to ?? 0,
    }
  } catch {
    let rows = getMockOrganizations()
    const q = params?.search?.toLowerCase().trim()
    if (q) {
      rows = rows.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.code.toLowerCase().includes(q) ||
          o.email?.toLowerCase().includes(q) ||
          o.municipality?.toLowerCase().includes(q),
      )
    }
    if (params?.status) rows = rows.filter((o) => o.status === params.status)
    rows = [...rows].sort((a, b) => b.id - a.id)
    return paginate(rows, params?.page, params?.per_page)
  }
}

export async function fetchOrganization(id: number): Promise<Organization | null> {
  try {
    const res = await api.get(endpoints.platform.organization(id))
    return normalize<Organization>(res.data)
  } catch {
    return getMockOrganizations().find((o) => o.id === id) ?? null
  }
}

export async function createOrganization(input: Partial<Organization>): Promise<Organization> {
  try {
    const res = await api.post(endpoints.platform.organizations, input)
    return normalize<Organization>(res.data)
  } catch {
    const org: Organization = {
      id: Date.now(),
      name: input.name ?? 'Untitled Organization',
      code: input.code ?? `ORG-${Date.now()}`,
      slug: input.slug ?? (input.name ?? 'organization').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      email: input.email ?? null,
      phone: input.phone ?? null,
      address: input.address ?? null,
      municipality: input.municipality ?? null,
      district: input.district ?? null,
      province: input.province ?? null,
      status: (input.status as Organization['status']) ?? 'active',
      theme_color: input.theme_color ?? '#2563eb',
      logo: input.logo ?? null,
      created_at: new Date().toISOString(),
    }
    saveMockOrganization(org)
    addMockAuditLog({ user_id: null, user_name: 'Platform Super Admin', organization_id: org.id, organization_name: org.name, module: 'organization', action: 'created', description: `Created organization "${org.name}"`, ip_address: null })
    return org
  }
}

export async function updateOrganization(id: number, input: Partial<Organization>): Promise<Organization> {
  try {
    const res = await api.put(endpoints.platform.organizationUpdate(id), input)
    return normalize<Organization>(res.data)
  } catch {
    const existing = getMockOrganizations().find((o) => o.id === id)
    const updated: Organization = {
      ...(existing ?? ({} as Organization)),
      ...input,
      id,
    }
    saveMockOrganization(updated)
    addMockAuditLog({ user_id: null, user_name: 'Platform Super Admin', organization_id: id, organization_name: updated.name, module: 'organization', action: 'updated', description: `Updated organization "${updated.name}"`, ip_address: null })
    return updated
  }
}

export async function deleteOrganization(id: number): Promise<void> {
  try {
    await api.delete(endpoints.platform.organizationDestroy(id))
  } catch {
    removeMockOrganization(id)
    addMockAuditLog({ user_id: null, user_name: 'Platform Super Admin', organization_id: id, organization_name: null, module: 'organization', action: 'deleted', description: `Deleted organization #${id}`, ip_address: null })
  }
}

// ── Plans ──────────────────────────────────────────────────────────────────

export async function fetchPlans(): Promise<Plan[]> {
  try {
    const res = await api.get(endpoints.platform.plans)
    const body = res.data as { data?: Plan[] | { data?: Plan[] } } | Plan[]
    if (Array.isArray(body)) return body
    if (Array.isArray(body.data)) return body.data
    if (body.data && !Array.isArray(body.data) && Array.isArray(body.data.data)) return body.data.data
    return []
  } catch {
    return getMockPlans()
  }
}

export async function createPlan(input: Partial<Plan>): Promise<Plan> {
  try {
    const res = await api.post(endpoints.platform.plans, input)
    return normalize<Plan>(res.data)
  } catch {
    const plan: Plan = {
      id: Date.now(),
      name: input.name ?? 'New Plan',
      code: input.code ?? `PLAN-${Date.now()}`,
      description: input.description ?? null,
      price_monthly: input.price_monthly ?? 0,
      price_yearly: input.price_yearly ?? 0,
      currency: input.currency ?? 'NPR',
      max_consumers: input.max_consumers ?? null,
      max_users: input.max_users ?? null,
      features: input.features ?? [],
      is_active: input.is_active ?? true,
      created_at: new Date().toISOString(),
    }
    saveMockPlan(plan)
    return plan
  }
}

export async function updatePlan(id: number, input: Partial<Plan>): Promise<Plan> {
  try {
    const res = await api.put(endpoints.platform.plan(id), input)
    return normalize<Plan>(res.data)
  } catch {
    const existing = getMockPlans().find((p) => p.id === id)
    const updated: Plan = { ...(existing ?? ({} as Plan)), ...input, id }
    saveMockPlan(updated)
    return updated
  }
}

export async function deletePlan(id: number): Promise<void> {
  try {
    await api.delete(endpoints.platform.plan(id))
  } catch {
    removeMockPlan(id)
  }
}

// ── Subscriptions ──────────────────────────────────────────────────────────

export async function fetchSubscriptions(params?: OrganizationListParams) {
  try {
    const res = await api.get(endpoints.platform.subscriptions, { params })
    const body = res.data as {
      data?: Subscription[]
      meta?: { current_page: number; last_page: number; per_page: number; total: number; from: number; to: number }
    }
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page ?? 1,
      last_page: body.meta?.last_page ?? 1,
      per_page: body.meta?.per_page ?? 10,
      total: body.meta?.total ?? 0,
      from: body.meta?.from ?? 0,
      to: body.meta?.to ?? 0,
    }
  } catch {
    let rows = getMockSubscriptions()
    const q = params?.search?.toLowerCase().trim()
    if (q) {
      rows = rows.filter(
        (s) =>
          s.organization_name?.toLowerCase().includes(q) ||
          s.plan_name?.toLowerCase().includes(q),
      )
    }
    if (params?.status) rows = rows.filter((s) => s.status === params.status)
    rows = [...rows].sort((a, b) => b.id - a.id)
    return paginate(rows, params?.page, params?.per_page)
  }
}

export async function createSubscription(input: Partial<Subscription>): Promise<Subscription> {
  const orgs = getMockOrganizations()
  const plans = getMockPlans()
  try {
    const res = await api.post(endpoints.platform.subscriptions, input)
    return normalize<Subscription>(res.data)
  } catch {
    const org = orgs.find((o) => o.id === input.organization_id)
    const plan = plans.find((p) => p.id === input.plan_id)
    const sub: Subscription = {
      id: Date.now(),
      organization_id: input.organization_id ?? orgs[0]?.id ?? 0,
      organization_name: org?.name,
      plan_id: input.plan_id ?? plans[0]?.id ?? 0,
      plan_name: plan?.name,
      status: (input.status as Subscription['status']) ?? 'trial',
      billing_cycle: (input.billing_cycle as Subscription['billing_cycle']) ?? 'monthly',
      amount: input.amount ?? (plan?.price_monthly ?? 0),
      starts_on: input.starts_on ?? new Date().toISOString().slice(0, 10),
      ends_on: input.ends_on ?? '',
      created_at: new Date().toISOString(),
    }
    saveMockSubscription(sub)
    return sub
  }
}

export async function updateSubscription(id: number, input: Partial<Subscription>): Promise<Subscription> {
  const orgs = getMockOrganizations()
  const plans = getMockPlans()
  try {
    const res = await api.put(endpoints.platform.subscription(id), input)
    return normalize<Subscription>(res.data)
  } catch {
    const existing = getMockSubscriptions().find((s) => s.id === id)
    const org = orgs.find((o) => o.id === (input.organization_id ?? existing?.organization_id))
    const plan = plans.find((p) => p.id === (input.plan_id ?? existing?.plan_id))
    const updated: Subscription = {
      ...(existing ?? ({} as Subscription)),
      ...input,
      id,
      organization_name: org?.name ?? existing?.organization_name,
      plan_name: plan?.name ?? existing?.plan_name,
    }
    saveMockSubscription(updated)
    if (updated.organization_id) {
      const organization = orgs.find((o) => o.id === updated.organization_id)
      if (organization) {
        saveMockOrganization({
          ...organization,
          subscription_status: updated.status,
          subscription_plan: updated.plan_name ?? null,
          subscription_ends_on: updated.ends_on,
          status: updated.status === 'cancelled' || updated.status === 'expired' ? 'suspended' : organization.status,
        })
      }
    }
    return updated
  }
}

// ── Announcements ──────────────────────────────────────────────────────────

export async function fetchAnnouncements(): Promise<Announcement[]> {
  try {
    const res = await api.get(endpoints.platform.announcements)
    return normalize<Announcement[]>(res.data) ?? []
  } catch {
    return getMockAnnouncements()
  }
}

export async function createAnnouncement(input: Partial<Announcement>): Promise<Announcement> {
  try {
    const res = await api.post(endpoints.platform.announcements, input)
    return normalize<Announcement>(res.data)
  } catch {
    const ann: Announcement = {
      id: Date.now(),
      title: input.title ?? 'Untitled',
      body: input.body ?? '',
      audience: (input.audience as Announcement['audience']) ?? 'all',
      priority: (input.priority as Announcement['priority']) ?? 'normal',
      is_published: input.is_published ?? false,
      published_at: input.is_published ? new Date().toISOString() : null,
      created_by: 'Platform Super Admin',
      created_at: new Date().toISOString(),
    }
    saveMockAnnouncement(ann)
    return ann
  }
}

export async function updateAnnouncement(id: number, input: Partial<Announcement>): Promise<Announcement> {
  try {
    const res = await api.put(endpoints.platform.announcement(id), input)
    return normalize<Announcement>(res.data)
  } catch {
    const existing = getMockAnnouncements().find((a) => a.id === id)
    const wasPublished = existing?.is_published
    const updated: Announcement = {
      ...(existing ?? ({} as Announcement)),
      ...input,
      id,
      published_at: input.is_published && !wasPublished ? new Date().toISOString() : input.is_published ? existing?.published_at ?? new Date().toISOString() : null,
    }
    saveMockAnnouncement(updated)
    return updated
  }
}

export async function deleteAnnouncement(id: number): Promise<void> {
  try {
    await api.delete(endpoints.platform.announcement(id))
  } catch {
    removeMockAnnouncement(id)
  }
}

// ── Platform settings ──────────────────────────────────────────────────────

export async function fetchPlatformSettings(): Promise<PlatformSetting[]> {
  try {
    const res = await api.get(endpoints.platform.platformSettings)
    return normalize<PlatformSetting[]>(res.data) ?? []
  } catch {
    return getMockPlatformSettings()
  }
}

export async function updatePlatformSettings(settings: PlatformSetting[]): Promise<PlatformSetting[]> {
  try {
    const res = await api.put(endpoints.platform.platformSettings, { settings })
    return normalize<PlatformSetting[]>(res.data) ?? settings
  } catch {
    saveMockPlatformSettings(settings)
    addMockAuditLog({ user_id: null, user_name: 'Platform Super Admin', organization_id: null, organization_name: null, module: 'settings', action: 'updated', description: 'Updated platform settings', ip_address: null })
    return settings
  }
}

// ── Payment gateways ───────────────────────────────────────────────────────

export async function fetchPaymentGateways(): Promise<PlatformPaymentGateway[]> {
  try {
    const res = await api.get(endpoints.platform.paymentGateways)
    return normalize<PlatformPaymentGateway[]>(res.data) ?? []
  } catch {
    return getMockGateways()
  }
}

export async function createGateway(input: Partial<PlatformPaymentGateway>): Promise<PlatformPaymentGateway> {
  try {
    const res = await api.post(endpoints.platform.paymentGateways, input)
    return normalize<PlatformPaymentGateway>(res.data)
  } catch {
    const gw: PlatformPaymentGateway = {
      id: Date.now(),
      name: input.name ?? 'New Gateway',
      code: input.code ?? 'gateway',
      provider: input.provider ?? input.name ?? 'Provider',
      merchant_id: input.merchant_id ?? null,
      merchant_code: input.merchant_code ?? null,
      api_key: input.api_key ?? null,
      secret_key: input.secret_key ?? '••••••••••••••••',
      webhook_url: input.webhook_url ?? null,
      callback_url: input.callback_url ?? null,
      success_url: input.success_url ?? null,
      failure_url: input.failure_url ?? null,
      environment: (input.environment as PlatformPaymentGateway['environment']) ?? 'sandbox',
      is_enabled: input.is_enabled ?? false,
      created_at: new Date().toISOString(),
    }
    saveMockGateway(gw)
    return gw
  }
}

export async function updateGateway(id: number, input: Partial<PlatformPaymentGateway>): Promise<PlatformPaymentGateway> {
  try {
    const res = await api.put(endpoints.platform.paymentGateway(id), input)
    return normalize<PlatformPaymentGateway>(res.data)
  } catch {
    const existing = getMockGateways().find((g) => g.id === id)
    const updated: PlatformPaymentGateway = { ...(existing ?? ({} as PlatformPaymentGateway)), ...input, id }
    saveMockGateway(updated)
    return updated
  }
}

export async function deleteGateway(id: number): Promise<void> {
  try {
    await api.delete(endpoints.platform.paymentGateway(id))
  } catch {
    removeMockGateway(id)
  }
}

// ── Audit logs ─────────────────────────────────────────────────────────────

export async function fetchAuditLogs(params?: OrganizationListParams) {
  try {
    const res = await api.get(endpoints.platform.auditLogs, { params })
    const body = res.data as {
      data?: AuditLogEntry[]
      meta?: { current_page: number; last_page: number; per_page: number; total: number; from: number; to: number }
    }
    return {
      data: body.data ?? [],
      current_page: body.meta?.current_page ?? 1,
      last_page: body.meta?.last_page ?? 1,
      per_page: body.meta?.per_page ?? 10,
      total: body.meta?.total ?? 0,
      from: body.meta?.from ?? 0,
      to: body.meta?.to ?? 0,
    }
  } catch {
    let rows = getMockAuditLogs()
    const q = params?.search?.toLowerCase().trim()
    if (q) {
      rows = rows.filter(
        (a) =>
          a.user_name?.toLowerCase().includes(q) ||
          a.module.toLowerCase().includes(q) ||
          a.action.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q) ||
          a.organization_name?.toLowerCase().includes(q),
      )
    }
    if (params?.status) rows = rows.filter((a) => a.module === params.status)
    rows = [...rows].sort((a, b) => b.id - a.id)
    return paginate(rows, params?.page, params?.per_page)
  }
}
