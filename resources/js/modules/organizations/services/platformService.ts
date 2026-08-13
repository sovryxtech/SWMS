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

function normalize<T>(res: unknown): T {
  const r = res as { data?: T }
  return r?.data ?? (res as T)
}

// ── Stats ──────────────────────────────────────────────────────────────────

export async function fetchPlatformStats(): Promise<PlatformStats> {
  const res = await api.get(endpoints.platform.stats)
  return normalize<PlatformStats>(res.data)
}

// ── Organizations ──────────────────────────────────────────────────────────

export interface OrganizationListParams {
  page?: number
  per_page?: number
  search?: string
  status?: string
}

export async function fetchOrganizations(params?: OrganizationListParams) {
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
}

export async function fetchOrganization(id: number): Promise<Organization | null> {
  const res = await api.get(endpoints.platform.organization(id))
  return normalize<Organization>(res.data)
}

export async function createOrganization(input: Partial<Organization>): Promise<Organization> {
  const res = await api.post(endpoints.platform.organizations, input)
  return normalize<Organization>(res.data)
}

export async function updateOrganization(id: number, input: Partial<Organization>): Promise<Organization> {
  const res = await api.put(endpoints.platform.organizationUpdate(id), input)
  return normalize<Organization>(res.data)
}

export async function deleteOrganization(id: number): Promise<void> {
  await api.delete(endpoints.platform.organizationDestroy(id))
}

// ── Plans ──────────────────────────────────────────────────────────────────

export async function fetchPlans(): Promise<Plan[]> {
  const res = await api.get(endpoints.platform.plans)
  const body = res.data as { data?: Plan[] | { data?: Plan[] } } | Plan[]
  if (Array.isArray(body)) return body
  if (Array.isArray(body.data)) return body.data
  if (body.data && !Array.isArray(body.data) && Array.isArray(body.data.data)) return body.data.data
  return []
}

export async function createPlan(input: Partial<Plan>): Promise<Plan> {
  const res = await api.post(endpoints.platform.plans, input)
  return normalize<Plan>(res.data)
}

export async function updatePlan(id: number, input: Partial<Plan>): Promise<Plan> {
  const res = await api.put(endpoints.platform.plan(id), input)
  return normalize<Plan>(res.data)
}

export async function deletePlan(id: number): Promise<void> {
  await api.delete(endpoints.platform.plan(id))
}

// ── Subscriptions ──────────────────────────────────────────────────────────

export async function fetchSubscriptions(params?: OrganizationListParams) {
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
}

export async function createSubscription(input: Partial<Subscription>): Promise<Subscription> {
  const res = await api.post(endpoints.platform.subscriptions, input)
  return normalize<Subscription>(res.data)
}

export async function updateSubscription(id: number, input: Partial<Subscription>): Promise<Subscription> {
  const res = await api.put(endpoints.platform.subscription(id), input)
  return normalize<Subscription>(res.data)
}

export async function deleteSubscription(id: number): Promise<void> {
  await api.delete(endpoints.platform.subscription(id))
}

// ── Announcements ──────────────────────────────────────────────────────────

export async function fetchAnnouncements(): Promise<Announcement[]> {
  const res = await api.get(endpoints.platform.announcements)
  return normalize<Announcement[]>(res.data) ?? []
}

export async function createAnnouncement(input: Partial<Announcement>): Promise<Announcement> {
  const res = await api.post(endpoints.platform.announcements, input)
  return normalize<Announcement>(res.data)
}

export async function updateAnnouncement(id: number, input: Partial<Announcement>): Promise<Announcement> {
  const res = await api.put(endpoints.platform.announcement(id), input)
  return normalize<Announcement>(res.data)
}

export async function deleteAnnouncement(id: number): Promise<void> {
  await api.delete(endpoints.platform.announcement(id))
}

// ── Platform settings ──────────────────────────────────────────────────────

export async function fetchPlatformSettings(): Promise<PlatformSetting[]> {
  const res = await api.get(endpoints.platform.platformSettings)
  return normalize<PlatformSetting[]>(res.data) ?? []
}

export async function updatePlatformSettings(settings: PlatformSetting[]): Promise<PlatformSetting[]> {
  const res = await api.put(endpoints.platform.platformSettings, { settings })
  return normalize<PlatformSetting[]>(res.data) ?? settings
}

// ── Payment gateways ───────────────────────────────────────────────────────

export async function fetchPaymentGateways(): Promise<PlatformPaymentGateway[]> {
  const res = await api.get(endpoints.platform.paymentGateways)
  return normalize<PlatformPaymentGateway[]>(res.data) ?? []
}

export async function createGateway(input: Partial<PlatformPaymentGateway>): Promise<PlatformPaymentGateway> {
  const res = await api.post(endpoints.platform.paymentGateways, input)
  return normalize<PlatformPaymentGateway>(res.data)
}

export async function updateGateway(id: number, input: Partial<PlatformPaymentGateway>): Promise<PlatformPaymentGateway> {
  const res = await api.put(endpoints.platform.paymentGateway(id), input)
  return normalize<PlatformPaymentGateway>(res.data)
}

export async function deleteGateway(id: number): Promise<void> {
  await api.delete(endpoints.platform.paymentGateway(id))
}

// ── Audit logs ─────────────────────────────────────────────────────────────

export async function fetchAuditLogs(params?: OrganizationListParams) {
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
}
