import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  FileText,
  Globe2,
  Home,
  Image,
  Info,
  Link as LinkIcon,
  Mail,
  MapPin,
  MessageCircle,
  Monitor,
  Phone,
  Plus,
  Save,
  Search,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { Panel, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import {
  defaultPortalBundle,
  getPortalManagementBundle,
  savePortalBundle,
  type PortalBundle,
  type PortalRecord,
} from "@/services/portalManagement";

type BundleListKey = "notices" | "water_schedules" | "quick_services" | "downloads" | "payment_providers";
type PreviewMode = "desktop" | "tablet" | "mobile";

const draftKey = "swms:portal_management:draft";
const input = "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100";
const area = "min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100";
const label = "mb-1.5 block text-xs font-semibold text-slate-600";

const tabs = [
  ["organization", "Organization Profile", Building2],
  ["homepage", "Homepage Content", Home],
  ["notices", "Notices", AlertTriangle],
  ["water", "Water Schedule", CalendarDays],
  ["services", "Quick Services", Globe2],
  ["downloads", "Downloads", Download],
  ["payments", "Payment Methods", CreditCard],
  ["contact", "Contact Info", Phone],
  ["seo", "SEO Settings", Search],
  ["footer", "Footer Management", LinkIcon],
] as const;

const iconMap = { FileText, CreditCard, MessageCircle, Download, CalendarDays, Info, Phone, Mail, MapPin };

function asText(v: unknown, fallback = "") {
  return typeof v === "string" ? v : fallback;
}

function asBool(v: unknown) {
  return v === true || v === 1 || v === "1" || v === "true";
}

function listValue(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string" && v.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  if (typeof v === "string" && v.trim()) return v.split("\n").map((x) => x.trim()).filter(Boolean);
  return [];
}

function updateRecord<T extends PortalRecord>(record: T, key: string, value: unknown): T {
  return { ...record, [key]: value };
}

function Field({ name, labelText, value, onChange, type = "text", placeholder }: {
  name: string;
  labelText: string;
  value: unknown;
  onChange: (name: string, value: unknown) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label>
      <span className={label}>{labelText}</span>
      <input className={input} type={type} value={String(value ?? "")} placeholder={placeholder} onChange={(e) => onChange(name, e.target.value)} />
    </label>
  );
}

function TextAreaField({ name, labelText, value, onChange }: {
  name: string;
  labelText: string;
  value: unknown;
  onChange: (name: string, value: unknown) => void;
}) {
  return (
    <label>
      <span className={label}>{labelText}</span>
      <textarea className={area} value={String(value ?? "")} onChange={(e) => onChange(name, e.target.value)} />
    </label>
  );
}

function SelectField({ name, labelText, value, onChange, options }: {
  name: string;
  labelText: string;
  value: unknown;
  onChange: (name: string, value: unknown) => void;
  options: string[];
}) {
  return (
    <label>
      <span className={label}>{labelText}</span>
      <select className={input} value={String(value ?? options[0])} onChange={(e) => onChange(name, e.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

function ToggleField({ name, labelText, value, onChange }: {
  name: string;
  labelText: string;
  value: unknown;
  onChange: (name: string, value: unknown) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
      <span className="text-sm font-semibold text-slate-700">{labelText}</span>
      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" checked={asBool(value)} onChange={(e) => onChange(name, e.target.checked)} />
    </label>
  );
}

function CollectionEditor({
  title,
  description,
  rows,
  fields,
  onChange,
  onAdd,
  onDelete,
}: {
  title: string;
  description: string;
  rows: PortalRecord[];
  fields: { key: string; label: string; type?: "text" | "textarea" | "select" | "toggle" | "number" | "date" | "time"; options?: string[] }[];
  onChange: (index: number, key: string, value: unknown) => void;
  onAdd: () => void;
  onDelete: (index: number) => void;
}) {
  return (
    <Panel
      title={title}
      description={description}
      actions={<Button size="sm" variant="success" onClick={onAdd}><Plus className="h-4 w-4" /> Add</Button>}
    >
      <div className="space-y-3 p-4">
        {rows.map((row, index) => (
          <details key={String(row.id ?? index)} open={index === 0} className="rounded-xl border border-slate-200 bg-white">
            <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-slate-800">
              <span>{String(row.title ?? row.service_name ?? row.provider ?? row.area ?? `Record ${index + 1}`)}</span>
              <button type="button" className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 text-xs font-semibold text-rose-700" onClick={(e) => { e.preventDefault(); onDelete(index); }}>
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </summary>
            <div className="grid gap-3 border-t border-slate-100 p-4 md:grid-cols-2">
              {fields.map((field) => {
                const common = { name: field.key, labelText: field.label, value: row[field.key], onChange: (_: string, v: unknown) => onChange(index, field.key, v) };
                if (field.type === "textarea") return <div key={field.key} className="md:col-span-2"><TextAreaField {...common} /></div>;
                if (field.type === "select") return <SelectField key={field.key} {...common} options={field.options ?? []} />;
                if (field.type === "toggle") return <ToggleField key={field.key} {...common} />;
                return <Field key={field.key} {...common} type={field.type ?? "text"} />;
              })}
            </div>
          </details>
        ))}
        {!rows.length && <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No records yet.</div>}
      </div>
    </Panel>
  );
}

function WebsitePreview({ bundle, mode }: { bundle: PortalBundle; mode: PreviewMode }) {
  const org = bundle.organization;
  const home = bundle.homepage;
  const color = asText(org.theme_color, "#003f8c");
  const secondary = asText(org.secondary_color, "#07863d");
  const width = mode === "desktop" ? "w-full" : mode === "tablet" ? "max-w-[720px]" : "max-w-[390px]";
  const services = bundle.quick_services.filter((x) => asBool(x.active)).slice(0, mode === "mobile" ? 4 : 6);
  const notices = bundle.notices.filter((x) => x.status !== "Draft" && asBool(x.show_on_homepage)).slice(0, 3);
  const schedules = bundle.water_schedules.filter((x) => x.status !== "Inactive").slice(0, 3);

  return (
    <div className={`mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${width}`}>
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50" style={{ color }}><Building2 className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-black" style={{ color }}>{asText(org.short_name, "SWMS")}</p>
            <p className="text-[10px] font-semibold text-slate-500">{asText(org.name)}</p>
          </div>
        </div>
        <div className="hidden text-right text-[11px] font-semibold text-slate-600 sm:block">
          <p>{asText(org.phone)}</p>
          <p>{asText(org.email)}</p>
        </div>
      </div>
      {asBool(home.enable_hero_section) && (
        <section className="relative overflow-hidden bg-slate-50 px-4 py-8">
          {home.hero_banner_image ? <img src={asText(home.hero_banner_image)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" /> : null}
          <div className="relative max-w-md">
            <p className="text-sm font-extrabold" style={{ color }}>{asText(home.hero_subtitle, "Welcome to")}</p>
            <h3 className="mt-2 text-2xl font-black leading-tight" style={{ color }}>{asText(home.hero_title)}</h3>
            <p className="mt-2 text-sm font-semibold text-slate-700">{asText(home.hero_description)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[["primary_button_text", color], ["secondary_button_text", secondary], ["third_button_text", "#ffffff"]].map(([key, bg], i) => (
                <span key={key} className={`rounded-lg px-3 py-2 text-xs font-bold ${i === 2 ? "border text-slate-800" : "text-white"}`} style={{ background: bg }}>{asText(home[key], `Button ${i + 1}`)}</span>
              ))}
            </div>
          </div>
        </section>
      )}
      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3">
        {services.map((service) => {
          const Icon = iconMap[asText(service.icon, "Info") as keyof typeof iconMap] ?? Info;
          return (
            <div key={String(service.id ?? service.service_name)} className="rounded-xl border border-slate-200 p-3 text-center">
              <Icon className="mx-auto mb-2 h-5 w-5" style={{ color }} />
              <p className="text-xs font-bold text-slate-800">{asText(service.service_name)}</p>
            </div>
          );
        })}
      </div>
      <div className="grid gap-3 p-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-3">
          <h4 className="text-sm font-black" style={{ color }}>Latest Notices</h4>
          <div className="mt-3 space-y-2">
            {notices.map((notice) => <p key={String(notice.id ?? notice.title)} className="text-xs font-semibold text-slate-700">{asText(notice.title)}</p>)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 p-3">
          <h4 className="text-sm font-black" style={{ color }}>Water Supply Schedule</h4>
          <div className="mt-3 space-y-2">
            {schedules.map((schedule) => <p key={String(schedule.id ?? schedule.area)} className="text-xs font-semibold text-slate-700">{asText(schedule.ward)} {asText(schedule.day)} {asText(schedule.start_time)}-{asText(schedule.end_time)}</p>)}
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 px-4 py-3 text-xs font-semibold text-slate-600">{asText(bundle.footer.copyright_text)}</div>
    </div>
  );
}

export default function OrganizationWebsiteManagementPage() {
  const { pathname } = useLocation();
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number][0]>("organization");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("desktop");
  const [bundle, setBundle] = useState<PortalBundle>(defaultPortalBundle);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const draft = localStorage.getItem(draftKey);
    if (draft) {
      try {
        setBundle(JSON.parse(draft));
        return;
      } catch {
        localStorage.removeItem(draftKey);
      }
    }
    getPortalManagementBundle().then(setBundle);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => localStorage.setItem(draftKey, JSON.stringify(bundle)), 350);
    return () => window.clearTimeout(id);
  }, [bundle]);

  const nav = useMemo(() => [
    { to: "/settings", label: "Profile" },
    { to: "/settings/billing", label: "Billing Configuration" },
    { to: "/settings/organization-website", label: "Organization & Website Management" },
  ], []);

  const updateSingle = (section: keyof PortalBundle, key: string, value: unknown) => {
    setBundle((prev) => ({ ...prev, [section]: updateRecord(prev[section] as PortalRecord, key, value) }));
  };

  const updateList = (section: BundleListKey, index: number, key: string, value: unknown) => {
    setBundle((prev) => ({ ...prev, [section]: (prev[section] as PortalRecord[]).map((row, i) => i === index ? updateRecord(row, key, value) : row) }));
  };

  const addRow = (section: BundleListKey, row: PortalRecord) => {
    setBundle((prev) => ({ ...prev, [section]: [...(prev[section] as PortalRecord[]), row] }));
  };

  const deleteRow = (section: BundleListKey, index: number) => {
    setBundle((prev) => ({ ...prev, [section]: (prev[section] as PortalRecord[]).filter((_, i) => i !== index) }));
  };

  const save = async () => {
    setSaving(true);
    const result = await savePortalBundle(bundle);
    setBundle(result);
    localStorage.removeItem(draftKey);
    setSaving(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const renderTab = () => {
    if (activeTab === "organization") return (
      <Panel title="Organization Profile" description="Brand, contact, identity, and theme data shown on the public portal.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          {[
            ["name", "Organization Name"], ["short_name", "Short Name"], ["tagline", "Tagline"], ["address", "Address"],
            ["phone", "Phone"], ["emergency_phone", "Emergency Phone"], ["email", "Email"], ["website", "Website"],
            ["office_hours", "Office Hours"], ["google_map_url", "Google Map URL"], ["facebook_url", "Facebook URL"], ["youtube_url", "Youtube URL"],
            ["twitter_url", "Twitter URL"], ["instagram_url", "Instagram URL"],
          ].map(([key, title]) => <Field key={key} name={key} labelText={title} value={bundle.organization[key]} onChange={(k, v) => updateSingle("organization", k, v)} />)}
          <Field name="theme_color" labelText="Organization Theme Color" type="color" value={bundle.organization.theme_color} onChange={(k, v) => updateSingle("organization", k, v)} />
          <Field name="secondary_color" labelText="Secondary Color" type="color" value={bundle.organization.secondary_color} onChange={(k, v) => updateSingle("organization", k, v)} />
          <div className="md:col-span-2"><TextAreaField name="description" labelText="Description" value={bundle.organization.description} onChange={(k, v) => updateSingle("organization", k, v)} /></div>
          <div className="md:col-span-2"><TextAreaField name="working_days" labelText="Working Days (one per line)" value={listValue(bundle.organization.working_days).join("\n")} onChange={(k, v) => updateSingle("organization", k, String(v).split("\n").filter(Boolean))} /></div>
          <Field name="logo_path" labelText="Organization Logo URL" value={bundle.organization.logo_path} onChange={(k, v) => updateSingle("organization", k, v)} />
          <Field name="favicon_path" labelText="Favicon URL" value={bundle.organization.favicon_path} onChange={(k, v) => updateSingle("organization", k, v)} />
        </div>
      </Panel>
    );

    if (activeTab === "homepage") return (
      <Panel title="Homepage Content" description="Hero copy, banner, calls to action, and homepage visibility.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          <Field name="hero_title" labelText="Hero Title" value={bundle.homepage.hero_title} onChange={(k, v) => updateSingle("homepage", k, v)} />
          <Field name="hero_subtitle" labelText="Hero Subtitle" value={bundle.homepage.hero_subtitle} onChange={(k, v) => updateSingle("homepage", k, v)} />
          <div className="md:col-span-2"><TextAreaField name="hero_description" labelText="Hero Description" value={bundle.homepage.hero_description} onChange={(k, v) => updateSingle("homepage", k, v)} /></div>
          <Field name="hero_banner_image" labelText="Hero Banner Image URL" value={bundle.homepage.hero_banner_image} onChange={(k, v) => updateSingle("homepage", k, v)} />
          <ToggleField name="enable_hero_section" labelText="Enable Hero Section" value={bundle.homepage.enable_hero_section} onChange={(k, v) => updateSingle("homepage", k, v)} />
          {["primary", "secondary", "third"].flatMap((prefix) => [
            <Field key={`${prefix}_text`} name={`${prefix}_button_text`} labelText={`${prefix[0].toUpperCase() + prefix.slice(1)} Button Text`} value={bundle.homepage[`${prefix}_button_text`]} onChange={(k, v) => updateSingle("homepage", k, v)} />,
            <Field key={`${prefix}_url`} name={`${prefix}_button_url`} labelText={`${prefix[0].toUpperCase() + prefix.slice(1)} Button URL`} value={bundle.homepage[`${prefix}_button_url`]} onChange={(k, v) => updateSingle("homepage", k, v)} />,
          ])}
        </div>
      </Panel>
    );

    if (activeTab === "notices") return <CollectionEditor title="Notice Management" description="Latest active notices are displayed on the landing page." rows={bundle.notices} onChange={(i, k, v) => updateList("notices", i, k, v)} onAdd={() => addRow("notices", { title: "New Notice", notice_type: "Notice", priority: "Medium", status: "Draft", show_on_homepage: true })} onDelete={(i) => deleteRow("notices", i)} fields={[
      { key: "title", label: "Title" }, { key: "notice_type", label: "Notice Type", type: "select", options: ["Notice", "Information", "Maintenance", "Emergency"] },
      { key: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High"] }, { key: "status", label: "Status", type: "select", options: ["Published", "Draft"] },
      { key: "publish_date", label: "Publish Date", type: "date" }, { key: "expiry_date", label: "Expiry Date", type: "date" },
      { key: "show_on_homepage", label: "Show On Homepage", type: "toggle" }, { key: "description", label: "Description", type: "textarea" },
    ]} />;

    if (activeTab === "water") return <CollectionEditor title="Water Supply Schedule" description="Active schedules feed the homepage schedule widget." rows={bundle.water_schedules} onChange={(i, k, v) => updateList("water_schedules", i, k, v)} onAdd={() => addRow("water_schedules", { ward: "Ward", area: "Area", day: "Sunday", start_time: "06:00", end_time: "09:00", status: "Active", remarks: "" })} onDelete={(i) => deleteRow("water_schedules", i)} fields={[
      { key: "ward", label: "Ward" }, { key: "area", label: "Area" }, { key: "day", label: "Day" },
      { key: "start_time", label: "Start Time", type: "time" }, { key: "end_time", label: "End Time", type: "time" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"] }, { key: "remarks", label: "Remarks", type: "textarea" },
    ]} />;

    if (activeTab === "services") return <CollectionEditor title="Quick Services" description="Services shown as quick action tiles on the landing page." rows={bundle.quick_services} onChange={(i, k, v) => updateList("quick_services", i, k, v)} onAdd={() => addRow("quick_services", { service_name: "New Service", icon: "Info", description: "", url: "#", display_order: bundle.quick_services.length + 1, active: true })} onDelete={(i) => deleteRow("quick_services", i)} fields={[
      { key: "service_name", label: "Service Name" }, { key: "icon", label: "Icon", type: "select", options: Object.keys(iconMap) },
      { key: "url", label: "URL" }, { key: "display_order", label: "Display Order", type: "number" },
      { key: "active", label: "Active", type: "toggle" }, { key: "description", label: "Description", type: "textarea" },
    ]} />;

    if (activeTab === "downloads") return <CollectionEditor title="Download Management" description="Published files appear in the downloads section." rows={bundle.downloads} onChange={(i, k, v) => updateList("downloads", i, k, v)} onAdd={() => addRow("downloads", { title: "New Download", category: "Document", file_path: "#", description: "", published: true })} onDelete={(i) => deleteRow("downloads", i)} fields={[
      { key: "title", label: "Title" }, { key: "category", label: "Category", type: "select", options: ["Form", "Document", "Notice", "Report"] },
      { key: "file_path", label: "File URL" }, { key: "published", label: "Published", type: "toggle" }, { key: "description", label: "Description", type: "textarea" },
    ]} />;

    if (activeTab === "payments") return <CollectionEditor title="Payment Methods" description="Enabled providers automatically generate the public online payment section." rows={bundle.payment_providers} onChange={(i, k, v) => updateList("payment_providers", i, k, v)} onAdd={() => addRow("payment_providers", { provider: "Bank Transfer", enabled: true, merchant_code: "", public_key: "", logo_path: "", display_order: bundle.payment_providers.length + 1 })} onDelete={(i) => deleteRow("payment_providers", i)} fields={[
      { key: "provider", label: "Provider" }, { key: "enabled", label: "Enabled", type: "toggle" }, { key: "merchant_code", label: "Merchant Code" },
      { key: "public_key", label: "Public Key" }, { key: "logo_path", label: "Logo URL" }, { key: "display_order", label: "Display Order", type: "number" },
    ]} />;

    if (activeTab === "contact") return (
      <Panel title="Contact Information" description="Contact details used by contact section and footer.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          {[
            ["contact_numbers", "Contact Numbers"], ["emergency_numbers", "Emergency Numbers"], ["emails", "Emails"], ["office_locations", "Office Locations"],
          ].map(([key, title]) => <TextAreaField key={key} name={key} labelText={`${title} (one per line)`} value={listValue(bundle.contact[key]).join("\n")} onChange={(k, v) => updateSingle("contact", k, String(v).split("\n").filter(Boolean))} />)}
          <Field name="support_desk" labelText="Support Desk" value={bundle.contact.support_desk} onChange={(k, v) => updateSingle("contact", k, v)} />
          <Field name="customer_service_hours" labelText="Customer Service Hours" value={bundle.contact.customer_service_hours} onChange={(k, v) => updateSingle("contact", k, v)} />
          <div className="md:col-span-2"><TextAreaField name="google_map" labelText="Google Map" value={bundle.contact.google_map} onChange={(k, v) => updateSingle("contact", k, v)} /></div>
        </div>
      </Panel>
    );

    if (activeTab === "seo") return (
      <Panel title="SEO Settings" description="Search and analytics metadata for the public portal.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          {["site_title", "meta_title", "open_graph_image", "google_analytics_id", "google_tag_manager"].map((key) => <Field key={key} name={key} labelText={key.split("_").map((x) => x[0].toUpperCase() + x.slice(1)).join(" ")} value={bundle.seo[key]} onChange={(k, v) => updateSingle("seo", k, v)} />)}
          <TextAreaField name="meta_description" labelText="Meta Description" value={bundle.seo.meta_description} onChange={(k, v) => updateSingle("seo", k, v)} />
          <TextAreaField name="meta_keywords" labelText="Meta Keywords" value={bundle.seo.meta_keywords} onChange={(k, v) => updateSingle("seo", k, v)} />
        </div>
      </Panel>
    );

    return (
      <Panel title="Footer Management" description="Footer copy, quick links, useful links, social links, copyright, and credit.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          <div className="md:col-span-2"><TextAreaField name="footer_description" labelText="Footer Description" value={bundle.footer.footer_description} onChange={(k, v) => updateSingle("footer", k, v)} /></div>
          {["quick_links", "useful_links", "social_links"].map((key) => <TextAreaField key={key} name={key} labelText={`${key.split("_").join(" ")} (one per line)`} value={listValue(bundle.footer[key]).join("\n")} onChange={(k, v) => updateSingle("footer", k, String(v).split("\n").filter(Boolean))} />)}
          <Field name="copyright_text" labelText="Copyright Text" value={bundle.footer.copyright_text} onChange={(k, v) => updateSingle("footer", k, v)} />
          <Field name="developer_credit" labelText="Developer Credit" value={bundle.footer.developer_credit} onChange={(k, v) => updateSingle("footer", k, v)} />
        </div>
      </Panel>
    );
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Organization & Website Management"
        description="Manage all public portal content, branding, notices, schedules, payment providers, SEO, and footer settings."
        actions={
          <>
            <Link to="/" target="_blank" className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><Eye className="h-4 w-4" /> Preview Portal</Link>
            <Button variant="success" size="sm" onClick={save} loading={saving}><Save className="h-4 w-4" /> Save All Changes</Button>
          </>
        }
      />

      <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {nav.map((item) => <Link key={item.to} to={item.to} className={`flex-1 rounded-lg px-4 py-2 text-center text-sm font-semibold transition ${pathname === item.to ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>{item.label}</Link>)}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2">
          {tabs.map(([key, title, Icon]) => (
            <button key={key} type="button" onClick={() => setActiveTab(key)} className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-bold transition ${activeTab === key ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "text-slate-600 hover:bg-slate-50"}`}>
              <Icon className="h-4 w-4" /> {title}
            </button>
          ))}
        </div>

        <div className="grid gap-5 p-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
          <div>{renderTab()}</div>
          <Panel
            title="Live Website Preview"
            description="Preview updates instantly from the draft state."
            actions={
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                {[
                  ["desktop", Monitor],
                  ["tablet", Tablet],
                  ["mobile", Smartphone],
                ].map(([mode, Icon]) => (
                  <button key={String(mode)} type="button" onClick={() => setPreviewMode(mode as PreviewMode)} className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold ${previewMode === mode ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                    <Icon className="h-3.5 w-3.5" /> {String(mode)[0].toUpperCase() + String(mode).slice(1)}
                  </button>
                ))}
              </div>
            }
          >
            <div className="max-h-[760px] overflow-auto bg-slate-50 p-4">
              <WebsitePreview bundle={bundle} mode={previewMode} />
            </div>
          </Panel>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
        <Info className="h-4 w-4" /> Changes are autosaved as a draft locally and reflected on the public portal after saving.
      </div>

      {saved && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 shadow-lg">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Organization website settings saved.
        </div>
      )}
    </div>
  );
}
