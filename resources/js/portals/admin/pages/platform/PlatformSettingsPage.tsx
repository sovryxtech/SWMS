import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Loader2, Mail, Save, ShieldAlert } from "lucide-react";
import { useT } from "@/i18n";
import { Panel, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import { formLbl, formInp } from "@/components/admin/formStyles";
import {
  fetchPlatformSettings,
  updatePlatformSettings,
} from "@/modules/organizations/services/platformService";
import { usePageData, clearPageCache } from "@/hooks/usePageData";
import type { PlatformSetting } from "@/types";

const INPUT_KEYS = [
  "platform.app_name",
  "platform.app_url",
  "platform.support_email",
  "platform.default_locale",
  "platform.timezone",
] as const;

const TOGGLE_KEYS = [
  "platform.maintenance_mode",
  "platform.registration_open",
] as const;

export default function PlatformSettingsPage() {
  const t = useT();
  const [values, setValues] = useState<Record<string, string>>({});
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const fetcher = useCallback(async () => {
    return fetchPlatformSettings();
  }, []);

  const { data: settings, error, refresh } = usePageData<PlatformSetting[]>("platform_settings", fetcher);

  useEffect(() => {
    if (!settings) return;
    const v: Record<string, string> = {};
    const togg: Record<string, boolean> = {};
    for (const s of settings) {
      if ((TOGGLE_KEYS as readonly string[]).includes(s.key)) {
        togg[s.key] = Boolean(s.value);
      } else {
        v[s.key] = String(s.value ?? "");
      }
    }
    setValues(v);
    setToggles(togg);
  }, [settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaveError(null);
    const updated = settings.map((s) => {
      if (Object.prototype.hasOwnProperty.call(values, s.key)) {
        return { ...s, value: values[s.key] };
      }
      if (Object.prototype.hasOwnProperty.call(toggles, s.key)) {
        return { ...s, value: toggles[s.key] };
      }
      return s;
    });
    try {
      await updatePlatformSettings(updated);
      clearPageCache("platform_settings");
      refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setSaveError(err?.response?.data?.message || err?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const field = (label: string, key: string, placeholder: string, type = "text") => (
    <div>
      <label className={formLbl}>{label}</label>
      <input
        type={type}
        value={values[key] ?? ""}
        onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
        placeholder={placeholder}
        className={formInp}
      />
    </div>
  );

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("platformSettings")}
        description={t("platformSettingsDesc")}
        actions={
          <Button type="button" variant="secondary" size="sm" onClick={handleSave} loading={saving}>
            <Save className="h-4 w-4" /> {t("save")}
          </Button>
        }
      />

      {saved && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
          {t("platformSettingsSaved")}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {saveError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {saveError}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <Panel title={t("platformSettings")} description={t("platformSettingsDesc")}>
          <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
            {field(t("platformAppName"), "platform.app_name", "SWMS")}
            {field(t("platformAppUrl"), "platform.app_url", "https://swms.gov.np")}
            {field(t("platformSupportEmail"), "platform.support_email", "support@swms.gov.np", "email")}
            {field(t("platformDefaultLocale"), "platform.default_locale", "en")}
            {field(t("platformTimezone"), "platform.timezone", "Asia/Kathmandu")}
          </div>
        </Panel>

        <Panel title={t("platformSettings")} description={t("platformSettingsDesc")}>
          <div className="space-y-3 p-4">
            {(TOGGLE_KEYS as readonly string[]).map((key) => (
              <label key={key} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">
                  {key === "platform.maintenance_mode" ? t("platformMaintenanceMode") : t("platformRegistrationOpen")}
                </span>
                <input
                  type="checkbox"
                  checked={toggles[key] ?? false}
                  onChange={(e) => setToggles((tg) => ({ ...tg, [key]: e.target.checked }))}
                  className="h-4 w-4 accent-blue-600"
                />
              </label>
            ))}
          </div>
        </Panel>

        <Panel title={t("smtpConfiguration")} description={t("smtpConfigurationDesc")}>
          <div className="flex items-start gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Mail className="h-5 w-5" />
            </div>
            <div className="text-sm text-slate-600">
              <p>
                {t("smtpConfiguration")}: <span className="font-mono text-xs text-slate-500">MAIL_MAILER, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD</span>
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5" /> {t("gatewaySecretsNote")}
              </p>
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-3">
          {saving && (
            <span className="inline-flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> {t("savingDots")}
            </span>
          )}
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" /> {t("save")}
          </Button>
        </div>
      </form>
    </div>
  );
}
