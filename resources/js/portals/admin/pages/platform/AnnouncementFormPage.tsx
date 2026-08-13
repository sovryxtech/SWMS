import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useT } from "@/i18n";
import { FormPageLayout, FormSection, FormActions } from "@/components/admin";
import { Button } from "@/components/ui";
import { formLbl, formInp, formBtnSecondary, formTextarea } from "@/components/admin/formStyles";
import { fetchAnnouncements, createAnnouncement, updateAnnouncement } from "@/modules/organizations/services/platformService";

export default function AnnouncementFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    body: "",
    audience: "all",
    priority: "normal",
    is_published: "false",
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchAnnouncements()
      .then((list) => {
        const ann = list.find((a) => a.id === Number(id));
        if (ann) {
          setForm({
            title: ann.title,
            body: ann.body,
            audience: ann.audience,
            priority: ann.priority,
            is_published: String(ann.is_published),
          });
        } else {
          navigate("/platform/announcements", { replace: true });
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
      title: form.title,
      body: form.body,
      audience: form.audience as "all" | "super_admin" | "tenant_staff" | "consumer",
      priority: form.priority as "normal" | "important" | "critical",
      is_published: form.is_published === "true",
    };
    try {
      if (isEdit && id) {
        await updateAnnouncement(Number(id), payload);
      } else {
        await createAnnouncement(payload);
      }
      setSaving(false);
      setSaved(true);
      setTimeout(() => navigate("/platform/announcements", { replace: true }), 900);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t("saveFailed"));
      setSaving(false);
    }
  };

  return (
    <FormPageLayout
      title={isEdit ? t("editAnnouncement") : t("addAnnouncement")}
      description={t("announcementBody") ?? "Platform-wide announcements"}
      backTo="/platform/announcements"
      error={error}
      success={{ show: saved, message: isEdit ? t("editAnnouncement") + " ✓" : t("addAnnouncement") + " ✓" }}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("loading")}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormSection eyebrow={t("announcementTitle")} title={t("announcementTitle")} accent="blue">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={formLbl}>{t("announcementTitle")}</label>
                <input type="text" required value={form.title} onChange={set("title")} placeholder="e.g. Platform maintenance window" className={formInp} />
              </div>
              <div className="md:col-span-2">
                <label className={formLbl}>{t("announcementBody")}</label>
                <textarea required value={form.body} onChange={set("body")} placeholder="Message body..." className={formTextarea} rows={4} />
              </div>
            </div>
          </FormSection>

          <FormSection eyebrow={t("announcementAudience")} title={t("announcementPriority")} accent="blue">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className={formLbl}>{t("announcementAudience")}</label>
                <select value={form.audience} onChange={set("audience")} className={formInp}>
                  <option value="all">{t("annAll")}</option>
                  <option value="super_admin">{t("annSuperAdmin")}</option>
                  <option value="tenant_staff">{t("annTenantStaff")}</option>
                  <option value="consumer">{t("annConsumer")}</option>
                </select>
              </div>
              <div>
                <label className={formLbl}>{t("announcementPriority")}</label>
                <select value={form.priority} onChange={set("priority")} className={formInp}>
                  <option value="normal">{t("prioNormal")}</option>
                  <option value="important">{t("prioImportant")}</option>
                  <option value="critical">{t("prioCritical")}</option>
                </select>
              </div>
              <div>
                <label className={formLbl}>{t("announcementStatus")}</label>
                <select value={form.is_published} onChange={set("is_published")} className={formInp}>
                  <option value="true">{t("announcementPublished")}</option>
                  <option value="false">{t("announcementDraft")}</option>
                </select>
              </div>
            </div>
          </FormSection>

          <FormActions>
            <Button type="button" variant="secondary" className={formBtnSecondary} onClick={() => navigate("/platform/announcements")}>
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
