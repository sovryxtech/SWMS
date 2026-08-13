import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useT } from "@/i18n";
import { FormPageLayout, FormSection, FormActions } from "@/components/admin";
import { Button } from "@/components/ui";
import { formLbl, formInp, formBtnSecondary, formTextarea } from "@/components/admin/formStyles";
import { fetchPlans, createPlan, updatePlan } from "@/modules/organizations/services/platformService";

export default function PlanFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    currency: "NPR",
    price_monthly: "0",
    price_yearly: "0",
    max_consumers: "",
    max_users: "",
    features: "",
    is_active: "true",
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchPlans()
      .then((plans) => {
        const plan = plans.find((p) => p.id === Number(id));
        if (plan) {
          setForm({
            name: plan.name,
            code: plan.code,
            description: plan.description ?? "",
            currency: plan.currency,
            price_monthly: String(plan.price_monthly),
            price_yearly: String(plan.price_yearly),
            max_consumers: plan.max_consumers == null ? "" : String(plan.max_consumers),
            max_users: plan.max_users == null ? "" : String(plan.max_users),
            features: plan.features.join("\n"),
            is_active: String(plan.is_active),
          });
        } else {
          navigate("/platform/plans", { replace: true });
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
      description: form.description || null,
      currency: form.currency,
      price_monthly: Number(form.price_monthly) || 0,
      price_yearly: Number(form.price_yearly) || 0,
      max_consumers: form.max_consumers ? Number(form.max_consumers) : null,
      max_users: form.max_users ? Number(form.max_users) : null,
      features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
      is_active: form.is_active === "true",
    };
    try {
      if (isEdit && id) {
        await updatePlan(Number(id), payload);
      } else {
        await createPlan(payload);
      }
      setSaving(false);
      setSaved(true);
      setTimeout(() => navigate("/platform/plans", { replace: true }), 900);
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
      title={isEdit ? t("editPlan") : t("addPlan")}
      description={t("planFeatures") ?? "Plan catalogue"}
      backTo="/platform/plans"
      error={error}
      success={{ show: saved, message: isEdit ? t("editPlan") + " ✓" : t("addPlan") + " ✓" }}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("loading")}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormSection eyebrow={t("planName")} title={t("planDescription") ?? "Plan details"} accent="violet">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {field(t("planName"), "name", "e.g. Growth", true)}
              {field(t("planCode"), "code", "e.g. GROWTH", true)}
              {field(t("planPriceMonthly"), "price_monthly", "1500", true, "number")}
              {field(t("planPriceYearly"), "price_yearly", "16200", true, "number")}
              {field(t("planCurrency"), "currency", "NPR", true)}
              {field(t("planMaxConsumers"), "max_consumers", `${t("planUnlimited")} = empty`, false, "number")}
              {field(t("planMaxUsers"), "max_users", `${t("planUnlimited")} = empty`, false, "number")}
              <div>
                <label className={formLbl}>{t("status")}</label>
                <select value={form.is_active} onChange={set("is_active")} className={formInp}>
                  <option value="true">{t("planActive")}</option>
                  <option value="false">{t("inactive")}</option>
                </select>
              </div>
            </div>
          </FormSection>

          <FormSection eyebrow={t("planDescription")} title={t("planDescription")} accent="violet">
            <div>
              <label className={formLbl}>{t("planDescription")}</label>
              <textarea value={form.description} onChange={set("description")} placeholder="Short description" className={formTextarea} rows={3} />
            </div>
            <div className="mt-4">
              <label className={formLbl}>{t("planFeatures")}</label>
              <textarea value={form.features} onChange={set("features")} placeholder={t("planFeaturesHint")} className={formTextarea} rows={5} />
            </div>
          </FormSection>

          <FormActions>
            <Button type="button" variant="secondary" className={formBtnSecondary} onClick={() => navigate("/platform/plans")}>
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
