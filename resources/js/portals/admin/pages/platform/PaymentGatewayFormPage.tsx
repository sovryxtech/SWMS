import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2, ShieldAlert } from "lucide-react";
import { useT } from "@/i18n";
import { FormPageLayout, FormSection, FormActions } from "@/components/admin";
import { Button } from "@/components/ui";
import { formLbl, formInp, formBtnSecondary } from "@/components/admin/formStyles";
import { fetchPaymentGateways, createGateway, updateGateway } from "@/modules/organizations/services/platformService";

export default function PaymentGatewayFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "",
    code: "",
    provider: "",
    merchant_id: "",
    merchant_code: "",
    api_key: "",
    secret_key: "",
    webhook_url: "",
    callback_url: "",
    success_url: "",
    failure_url: "",
    environment: "sandbox",
    is_enabled: "false",
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchPaymentGateways()
      .then((list) => {
        const gw = list.find((g) => g.id === Number(id));
        if (gw) {
          setForm({
            name: gw.name,
            code: gw.code,
            provider: gw.provider,
            merchant_id: gw.merchant_id ?? "",
            merchant_code: gw.merchant_code ?? "",
            api_key: gw.api_key ?? "",
            secret_key: gw.secret_key ?? "",
            webhook_url: gw.webhook_url ?? "",
            callback_url: gw.callback_url ?? "",
            success_url: gw.success_url ?? "",
            failure_url: gw.failure_url ?? "",
            environment: gw.environment,
            is_enabled: String(gw.is_enabled),
          });
        } else {
          navigate("/platform/payment-gateways", { replace: true });
        }
        setLoading(false);
      })
      .catch((err: any) => {
        setError(err?.response?.data?.message || err?.message || "Failed to load data");
        setLoading(false);
      });
  }, [id, navigate]);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name,
      code: form.code,
      provider: form.provider,
      merchant_id: form.merchant_id || null,
      merchant_code: form.merchant_code || null,
      api_key: form.api_key || null,
      secret_key: form.secret_key || null,
      webhook_url: form.webhook_url || null,
      callback_url: form.callback_url || null,
      success_url: form.success_url || null,
      failure_url: form.failure_url || null,
      environment: form.environment as "sandbox" | "production",
      is_enabled: form.is_enabled === "true",
    };
    try {
      if (isEdit && id) {
        await updateGateway(Number(id), payload);
      } else {
        await createGateway(payload);
      }
      setSaving(false);
      setSaved(true);
      setTimeout(() => navigate("/platform/payment-gateways", { replace: true }), 900);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t("saveFailed"));
      setSaving(false);
    }
  };

  const field = (label: string, key: keyof typeof form, placeholder: string, required = false, type = "text") => (
    <div>
      <label className={formLbl}>{label}</label>
      <input type={type} required={required} value={form[key]} onChange={set(key)} placeholder={placeholder} className={formInp} />
    </div>
  );

  return (
    <FormPageLayout
      title={isEdit ? t("editGateway") : t("addGateway")}
      description={t("gatewaySecretsNote")}
      backTo="/platform/payment-gateways"
      error={error}
      success={{ show: saved, message: isEdit ? t("editGateway") + " ✓" : t("addGateway") + " ✓" }}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("loading")}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormSection eyebrow={t("gatewayName")} title={t("gatewayProvider")} accent="violet">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {field(t("gatewayName"), "name", "e.g. eSewa", true)}
              {field(t("gatewayProvider"), "provider", "e.g. eSewa Pvt. Ltd.")}
              {field(t("planCode"), "code", "e.g. esewa")}
              <div>
                <label className={formLbl}>{t("gatewayEnvironment")}</label>
                <select value={form.environment} onChange={set("environment")} className={formInp}>
                  <option value="sandbox">{t("gatewayEnvSandbox")}</option>
                  <option value="production">{t("gatewayEnvProduction")}</option>
                </select>
              </div>
            </div>
          </FormSection>

          <FormSection eyebrow={t("gatewayMerchant")} title={t("gatewayMerchant")} accent="amber">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {field(t("gatewayMerchant"), "merchant_id", "merchant id")}
              {field(t("planCode"), "merchant_code", "merchant code")}
              {field(t("gatewayApiKey"), "api_key", "api key")}
              {field(t("gatewaySecretKey"), "secret_key", "secret key", false, "password")}
            </div>
          </FormSection>

          <FormSection eyebrow={t("gatewayWebhook")} title={t("gatewayWebhook")} accent="emerald">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {field(t("gatewayWebhook"), "webhook_url", "https://.../webhooks/...")}
              {field(t("gatewayCallback"), "callback_url", "https://.../callback")}
              {field(t("gatewaySuccessUrl"), "success_url", "https://.../success")}
              {field(t("gatewayFailureUrl"), "failure_url", "https://.../failure")}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700">
              <ShieldAlert className="h-4 w-4 shrink-0" /> {t("gatewaySecretsNote")}
            </div>
          </FormSection>

          <FormActions>
            <Button type="button" variant="secondary" className={formBtnSecondary} onClick={() => navigate("/platform/payment-gateways")}>
              {t("cancel")}
            </Button>
            <Button type="submit" loading={saving}>
              {t("save")}
            </Button>
          </FormActions>
        </form>
      )}
    </FormPageLayout>
  );
}
