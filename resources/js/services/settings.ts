import api from "@/services/api";
import { endpoints } from "@/services/endpoints";

const LS_KEY = "swms:mock_settings";

function readMockSettings(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function listSettings() {
  const { data: res } = await api.get(endpoints.settings.list);
  return res.data;
}

export async function getSettingByKey(key: string) {
  const { data: res } = await api.get(
    endpoints.settings.byKey(encodeURIComponent(key)),
  );
  return res.data;
}

export async function updateSettingByKey(key: string, value: unknown) {
  const { data: res } = await api.put(
    endpoints.settings.byKey(encodeURIComponent(key)),
    { value },
  );
  return res.data;
}

export async function createSetting(payload: {
  key: string;
  group?: string;
  value?: unknown;
  description?: string;
}) {
  const { data: res } = await api.post(endpoints.settings.list, payload);
  return res.data;
}

export function getLocalSetting(key: string): unknown | null {
  const s = readMockSettings();
  return Object.prototype.hasOwnProperty.call(s, key) ? s[key] : null;
}

export async function updateProfile(data: FormData | Record<string, unknown>): Promise<Record<string, unknown>> {
  if (data instanceof FormData) {
    data.append('_method', 'PUT')
    const res = await api.post(endpoints.auth.updateProfile, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? res.data
  }
  const res = await api.put(endpoints.auth.updateProfile, data)
  return res.data?.data ?? res.data
}

// ── 2FA ───────────────────────────────────────────────────────────

export interface TwoFactorState {
  enabled: boolean
  confirmed_at: string | null
}

export interface TwoFactorSetup {
  secret: string
  otpauth_url: string
}

export async function fetchTwoFactorStatus(): Promise<TwoFactorState> {
  const res = await api.get(endpoints.auth.twoFactorStatus)
  const d = res.data?.data ?? res.data
  return { enabled: Boolean(d.enabled), confirmed_at: d.confirmed_at ?? null }
}

export async function setupTwoFactor(): Promise<TwoFactorSetup> {
  const res = await api.post(endpoints.auth.twoFactorSetup)
  return (res.data?.data ?? res.data) as TwoFactorSetup
}

export async function enableTwoFactor(code: string): Promise<TwoFactorState> {
  const res = await api.post(endpoints.auth.twoFactorEnable, { code })
  return (res.data?.data ?? res.data) as TwoFactorState
}

export async function disableTwoFactor(code: string): Promise<TwoFactorState> {
  const res = await api.post(endpoints.auth.twoFactorDisable, { code })
  return (res.data?.data ?? res.data) as TwoFactorState
}
