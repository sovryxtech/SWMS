import { useCallback, useEffect, useState } from "react";
import {
  Globe, Save, Loader2, Plus, Trash2, Star, ChevronDown, ChevronUp,
  Megaphone, Palette, Layout, Image, MessageCircle, HelpCircle,
  DollarSign, Phone, FileText, Eye, EyeOff, GripVertical, Upload,
} from "lucide-react";
import { useT } from "@/i18n";
import { Panel, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import api from "@/services/api";
import { endpoints } from "@/services/endpoints";

/* ── Types ───────────────────────────────────────────────────── */

interface WebsiteData {
  settings: Record<string, any>;
  testimonials: any[];
  faqs: any[];
  sections: any[];
  plans: any[];
}

type TabKey = "branding" | "hero" | "features" | "pricing" | "testimonials" | "faq" | "contact" | "footer" | "seo" | "announcement";

const TABS: { key: TabKey; label: string; icon: any }[] = [
  { key: "branding", label: "Branding", icon: Palette },
  { key: "hero", label: "Hero Section", icon: Layout },
  { key: "announcement", label: "Announcement Bar", icon: Megaphone },
  { key: "features", label: "Features", icon: Star },
  { key: "pricing", label: "Pricing Plans", icon: DollarSign },
  { key: "testimonials", label: "Testimonials", icon: MessageCircle },
  { key: "faq", label: "FAQ", icon: HelpCircle },
  { key: "contact", label: "Contact", icon: Phone },
  { key: "footer", label: "Footer", icon: FileText },
  { key: "seo", label: "SEO", icon: Globe },
];

/* ── Component ───────────────────────────────────────────────── */

export default function WebsiteManagementPage() {
  const t = useT();
  const [tab, setTab] = useState<TabKey>("branding");
  const [data, setData] = useState<WebsiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: res } = await api.get(endpoints.globalWebsite.management);
      if (res?.data) setData(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load website data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateSetting = (key: string, value: any) => {
    if (!data) return;
    setData({ ...data, settings: { ...data.settings, [key]: value } });
  };

  const saveSettings = async () => {
    if (!data) return;
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      await api.put(endpoints.globalWebsite.management, { settings: data.settings });
      setSuccess("Settings saved successfully");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const saveTestimonial = async (testimonial: any) => {
    try {
      if (testimonial.id) {
        await api.put(endpoints.globalWebsite.testimonial(testimonial.id), testimonial);
      } else {
        await api.post(endpoints.globalWebsite.testimonials, testimonial);
      }
      loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save testimonial");
    }
  };

  const deleteTestimonial = async (id: number) => {
    if (!confirm("Delete this testimonial?")) return;
    try {
      await api.delete(endpoints.globalWebsite.testimonial(id));
      loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to delete");
    }
  };

  const saveFaq = async (faq: any) => {
    try {
      if (faq.id) {
        await api.put(endpoints.globalWebsite.faq(faq.id), faq);
      } else {
        await api.post(endpoints.globalWebsite.faqs, faq);
      }
      loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save FAQ");
    }
  };

  const deleteFaq = async (id: number) => {
    if (!confirm("Delete this FAQ?")) return;
    try {
      await api.delete(endpoints.globalWebsite.faq(id));
      loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {error || "Failed to load website data"}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Website Management"
        description="Manage the public SaaS landing page content, branding, and settings."
        actions={
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" /> Preview
            </a>
            <Button variant="primary" size="sm" onClick={saveSettings} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Tab sidebar */}
        <div className="w-full shrink-0 lg:w-56">
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {TABS.map((tabItem) => (
              <button
                key={tabItem.key}
                onClick={() => setTab(tabItem.key)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  tab === tabItem.key
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <tabItem.icon className="h-4 w-4" />
                {tabItem.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab content */}
        <div className="flex-1 min-w-0">
          {tab === "branding" && <BrandingTab settings={data.settings} onChange={updateSetting} />}
          {tab === "hero" && <HeroTab settings={data.settings} onChange={updateSetting} />}
          {tab === "announcement" && <AnnouncementTab settings={data.settings} onChange={updateSetting} />}
          {tab === "features" && <FeaturesTab />}
          {tab === "pricing" && <PricingTab plans={data.plans} />}
          {tab === "testimonials" && (
            <TestimonialsTab
              testimonials={data.testimonials}
              onSave={saveTestimonial}
              onDelete={deleteTestimonial}
            />
          )}
          {tab === "faq" && (
            <FaqTab faqs={data.faqs} onSave={saveFaq} onDelete={deleteFaq} />
          )}
          {tab === "contact" && <ContactTab settings={data.settings} onChange={updateSetting} />}
          {tab === "footer" && <FooterTab settings={data.settings} onChange={updateSetting} />}
          {tab === "seo" && <SeoTab settings={data.settings} onChange={updateSetting} />}
        </div>
      </div>
    </div>
  );
}

/* ── Tab: Branding ───────────────────────────────────────────── */

function BrandingTab({ settings, onChange }: { settings: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <Panel title="Branding & Identity" description="Manage company name, logo, and colors.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company Name" value={settings.company_name} onChange={(v) => onChange("company_name", v)} />
        <Field label="Product Name" value={settings.product_name} onChange={(v) => onChange("product_name", v)} />
        <Field label="Tagline" value={settings.tagline} onChange={(v) => onChange("tagline", v)} />
        <Field label="Primary Color" value={settings.primary_color} type="color" onChange={(v) => onChange("primary_color", v)} />
        <Field label="Secondary Color" value={settings.secondary_color} type="color" onChange={(v) => onChange("secondary_color", v)} />
      </div>
    </Panel>
  );
}

/* ── Tab: Hero ───────────────────────────────────────────────── */

function HeroTab({ settings, onChange }: { settings: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <Panel title="Hero Section" description="Main hero section content for the landing page.">
      <div className="space-y-4">
        <Field label="Badge Text" value={settings.hero_badge} onChange={(v) => onChange("hero_badge", v)} />
        <Field label="Title" value={settings.hero_title} textarea onChange={(v) => onChange("hero_title", v)} />
        <Field label="Description" value={settings.hero_description} textarea onChange={(v) => onChange("hero_description", v)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Primary CTA Text" value={settings.hero_cta_text} onChange={(v) => onChange("hero_cta_text", v)} />
          <Field label="Primary CTA URL" value={settings.hero_cta_url} onChange={(v) => onChange("hero_cta_url", v)} />
          <Field label="Secondary CTA Text" value={settings.hero_secondary_cta_text} onChange={(v) => onChange("hero_secondary_cta_text", v)} />
          <Field label="Secondary CTA URL" value={settings.hero_secondary_cta_url} onChange={(v) => onChange("hero_secondary_cta_url", v)} />
        </div>
      </div>
    </Panel>
  );
}

/* ── Tab: Announcement ───────────────────────────────────────── */

function AnnouncementTab({ settings, onChange }: { settings: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <Panel title="Announcement Bar" description="Top announcement bar shown on the landing page.">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-700">Enabled</label>
          <button
            onClick={() => onChange("announcement_bar_enabled", !settings.announcement_bar_enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
              settings.announcement_bar_enabled ? "bg-blue-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                settings.announcement_bar_enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
        <Field label="Announcement Text" value={settings.announcement_bar_text} textarea onChange={(v) => onChange("announcement_bar_text", v)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="CTA Text" value={settings.announcement_bar_cta} onChange={(v) => onChange("announcement_bar_cta", v)} />
          <Field label="CTA Link" value={settings.announcement_bar_link} onChange={(v) => onChange("announcement_bar_link", v)} />
        </div>
      </div>
    </Panel>
  );
}

/* ── Tab: Features ───────────────────────────────────────────── */

function FeaturesTab() {
  return (
    <Panel title="Features" description="Feature sections are defined in the landing page component. Edit the component to modify features.">
      <p className="text-sm text-slate-500">
        Features displayed on the landing page are configured in the SaasLandingPage component.
        To add or modify features, edit the features array in the component source.
      </p>
    </Panel>
  );
}

/* ── Tab: Pricing ────────────────────────────────────────────── */

function PricingTab({ plans }: { plans: any[] }) {
  return (
    <Panel title="Pricing Plans" description="Manage pricing plans displayed on the landing page.">
      <p className="mb-4 text-sm text-slate-500">
        Pricing plans are managed through the{" "}
        <a href="/platform/plans" className="text-blue-600 underline">
          Plans
        </a>{" "}
        page. Active plans are automatically displayed on the landing page.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {plans.map((plan: any) => (
          <div key={plan.id} className="rounded-lg border border-slate-200 p-4">
            <h4 className="font-semibold text-slate-900">{plan.name}</h4>
            <p className="mt-1 text-sm text-slate-500">{plan.code}</p>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-slate-900">NPR {plan.price_monthly?.toLocaleString()}</span>
              <span className="text-sm text-slate-500">/mo</span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm text-slate-500">Yearly: NPR {plan.price_yearly?.toLocaleString()}</span>
            </div>
          </div>
        ))}
        {plans.length === 0 && (
          <p className="col-span-3 text-center text-sm text-slate-400">No plans created yet.</p>
        )}
      </div>
    </Panel>
  );
}

/* ── Tab: Testimonials ───────────────────────────────────────── */

function TestimonialsTab({
  testimonials,
  onSave,
  onDelete,
}: {
  testimonials: any[];
  onSave: (t: any) => void;
  onDelete: (id: number) => void;
}) {
  const [editing, setEditing] = useState<any>(null);

  const blank = { name: "", organization_name: "", designation: "", testimonial: "", rating: 5, is_published: true, display_order: 0 };

  return (
    <Panel title="Testimonials" description="Manage customer testimonials displayed on the landing page.">
      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => setEditing({ ...blank })}>
          <Plus className="h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      {editing && (
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h4 className="mb-3 text-sm font-semibold text-blue-900">
            {editing.id ? "Edit Testimonial" : "New Testimonial"}
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
            <Field label="Organization" value={editing.organization_name} onChange={(v) => setEditing({ ...editing, organization_name: v })} />
            <Field label="Designation" value={editing.designation} onChange={(v) => setEditing({ ...editing, designation: v })} />
            <Field label="Rating (1-5)" value={editing.rating} type="number" onChange={(v) => setEditing({ ...editing, rating: parseInt(v) || 5 })} />
          </div>
          <Field label="Testimonial" value={editing.testimonial} textarea onChange={(v) => setEditing({ ...editing, testimonial: v })} />
          <div className="mt-3 flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="rounded"
              />
              Published
            </label>
            <div className="flex-1" />
            <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={() => { onSave(editing); setEditing(null); }}>
              Save
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {testimonials.map((t) => (
          <div key={t.id} className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
              {t.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">{t.name}</p>
              <p className="text-xs text-slate-500">{t.designation}{t.organization_name ? `, ${t.organization_name}` : ""}</p>
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">{t.testimonial}</p>
              <div className="mt-1 flex items-center gap-1">
                {Array.from({ length: t.rating || 5 }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
                {t.is_published ? (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    <Eye className="h-3 w-3" /> Published
                  </span>
                ) : (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                    <EyeOff className="h-3 w-3" /> Draft
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setEditing(t)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                <FileText className="h-4 w-4" />
              </button>
              <button onClick={() => onDelete(t.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {testimonials.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">No testimonials yet. Add one to display on the landing page.</p>
        )}
      </div>
    </Panel>
  );
}

/* ── Tab: FAQ ────────────────────────────────────────────────── */

function FaqTab({
  faqs,
  onSave,
  onDelete,
}: {
  faqs: any[];
  onSave: (f: any) => void;
  onDelete: (id: number) => void;
}) {
  const [editing, setEditing] = useState<any>(null);

  const blank = { question: "", answer: "", category: "general", is_published: true, display_order: 0 };

  return (
    <Panel title="FAQ" description="Manage frequently asked questions on the landing page.">
      <div className="mb-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={() => setEditing({ ...blank })}>
          <Plus className="h-4 w-4" /> Add FAQ
        </Button>
      </div>

      {editing && (
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h4 className="mb-3 text-sm font-semibold text-blue-900">
            {editing.id ? "Edit FAQ" : "New FAQ"}
          </h4>
          <div className="space-y-3">
            <Field label="Question" value={editing.question} onChange={(v) => setEditing({ ...editing, question: v })} />
            <Field label="Answer" value={editing.answer} textarea onChange={(v) => setEditing({ ...editing, answer: v })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Category" value={editing.category} onChange={(v) => setEditing({ ...editing, category: v })} />
              <Field label="Display Order" value={editing.display_order} type="number" onChange={(v) => setEditing({ ...editing, display_order: parseInt(v) || 0 })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="rounded"
              />
              Published
            </label>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1" />
            <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={() => { onSave(editing); setEditing(null); }}>
              Save
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {faqs.map((faq) => (
          <div key={faq.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{faq.question}</p>
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">{faq.answer}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">{faq.category}</span>
                  {faq.is_published ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                      <Eye className="h-3 w-3" /> Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                      <EyeOff className="h-3 w-3" /> Draft
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setEditing(faq)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                  <FileText className="h-4 w-4" />
                </button>
                <button onClick={() => onDelete(faq.id)} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {faqs.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">No FAQs yet. Add questions to help your visitors.</p>
        )}
      </div>
    </Panel>
  );
}

/* ── Tab: Contact ────────────────────────────────────────────── */

function ContactTab({ settings, onChange }: { settings: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <Panel title="Contact Information" description="Global SaaS contact details.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" value={settings.contact_email} onChange={(v) => onChange("contact_email", v)} />
        <Field label="Phone" value={settings.contact_phone} onChange={(v) => onChange("contact_phone", v)} />
        <div className="sm:col-span-2">
          <Field label="Address" value={settings.contact_address} onChange={(v) => onChange("contact_address", v)} />
        </div>
      </div>
    </Panel>
  );
}

/* ── Tab: Footer ─────────────────────────────────────────────── */

function FooterTab({ settings, onChange }: { settings: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <Panel title="Footer" description="Footer content and social links.">
      <div className="space-y-4">
        <Field label="Footer Description" value={settings.footer_description} textarea onChange={(v) => onChange("footer_description", v)} />
        <Field label="Copyright Text" value={settings.footer_copyright} onChange={(v) => onChange("footer_copyright", v)} />
        <h4 className="text-sm font-semibold text-slate-700">Social Links</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Facebook URL" value={settings.social_facebook} onChange={(v) => onChange("social_facebook", v)} />
          <Field label="Instagram URL" value={settings.social_instagram} onChange={(v) => onChange("social_instagram", v)} />
          <Field label="LinkedIn URL" value={settings.social_linkedin} onChange={(v) => onChange("social_linkedin", v)} />
          <Field label="YouTube URL" value={settings.social_youtube} onChange={(v) => onChange("social_youtube", v)} />
        </div>
      </div>
    </Panel>
  );
}

/* ── Tab: SEO ────────────────────────────────────────────────── */

function SeoTab({ settings, onChange }: { settings: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <Panel title="SEO Settings" description="Search engine optimization metadata.">
      <div className="space-y-4">
        <Field label="Page Title" value={settings.seo_title} onChange={(v) => onChange("seo_title", v)} />
        <Field label="Meta Description" value={settings.seo_description} textarea onChange={(v) => onChange("seo_description", v)} />
        <Field label="Meta Keywords" value={settings.seo_keywords} textarea onChange={(v) => onChange("seo_keywords", v)} />
      </div>
    </Panel>
  );
}

/* ── Shared Field Component ──────────────────────────────────── */

function Field({
  label,
  value,
  onChange,
  textarea,
  type = "text",
}: {
  label: string;
  value: any;
  onChange: (v: string) => void;
  textarea?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {textarea ? (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      ) : type === "color" ? (
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={value || "#2563eb"}
            onChange={(e) => onChange(e.target.value)}
            className="h-10 w-14 rounded border border-slate-300"
          />
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      ) : (
        <input
          type={type}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      )}
    </div>
  );
}
