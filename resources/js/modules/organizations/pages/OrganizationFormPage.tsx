import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useT } from "@/i18n";
import { FormPageLayout, FormSection, FormActions } from "@/components/admin";
import { Button } from "@/components/ui";
import { formLbl, formInp, formBtnSecondary } from "@/components/admin/formStyles";
import { fetchOrganization, createOrganization, updateOrganization } from "../services/platformService";

export default function OrganizationFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "",
    code: "",
    slug: "",
    email: "",
    phone: "",
    address: "",
    municipality: "",
    district: "",
    province: "",
    status: "active",
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchOrganization(Number(id)).then((org) => {
      if (org) {
        setForm({
          name: org.name,
          code: org.code,
          slug: org.slug,
          email: org.email ?? "",
          phone: org.phone ?? "",
          address: org.address ?? "",
          municipality: org.municipality ?? "",
          district: org.district ?? "",
          province: org.province ?? "",
          status: org.status,
        });
      } else {
        navigate("/platform/organizations", { replace: true });
      }
      setLoading(false);
    });
  }, [id, navigate]);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      email: form.email || null,
      phone: form.phone || null,
      address: form.address || null,
      municipality: form.municipality || null,
      district: form.district || null,
      province: form.province || null,
    };
    if (isEdit && id) {
      await updateOrganization(Number(id), payload);
    } else {
      await createOrganization(payload);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => navigate("/platform/organizations", { replace: true }), 900);
  };

  const field = (label: string, key: keyof typeof form, placeholder: string, type = "text") => (
    <div>
      <label className={formLbl}>{label}</label>
      <input type={type} required={key === "name"} value={form[key]} onChange={set(key)} placeholder={placeholder} className={formInp} />
    </div>
  );

  return (
    <FormPageLayout
      title={isEdit ? t("editOrganization") : t("addOrganization")}
      description={t("orgOverviewDesc")}
      backTo="/platform/organizations"
      success={{ show: saved, message: isEdit ? t("editOrganization") + " ✓" : t("addOrganization") + " ✓" }}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("loading")}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormSection eyebrow={t("organizationDetails")} title={t("organizationName")} accent="blue">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {field(t("organizationName"), "name", "e.g. Kathmandu Water Supply")}
              {field(t("organizationCode"), "code", "e.g. KWS")}
              {field(t("organizationSlug"), "slug", "e.g. kathmandu-water")}
              {field(t("organizationEmail"), "email", "admin@org.gov.np", "email")}
            </div>
          </FormSection>

          <FormSection eyebrow={t("orgContactInfo")} title={t("orgContactInfo")} accent="emerald">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {field(t("organizationPhone"), "phone", "01-1234567")}
              {field(t("organizationAddress"), "address", "Street, Ward No.")}
              {field(t("organizationMunicipality"), "municipality", "Municipality")}
              {field(t("organizationDistrict"), "district", "District")}
              {field(t("organizationProvince"), "province", "Province")}
              <div>
                <label className={formLbl}>{t("organizationStatus")}</label>
                <select value={form.status} onChange={set("status")} className={formInp}>
                  <option value="active">{t("orgActive")}</option>
                  <option value="suspended">{t("orgSuspended")}</option>
                  <option value="inactive">{t("orgInactive")}</option>
                </select>
              </div>
            </div>
          </FormSection>

          <FormActions>
            <Button type="button" variant="secondary" className={formBtnSecondary} onClick={() => navigate("/platform/organizations")}>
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
