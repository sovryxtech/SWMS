import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
  Info,
  Link as LinkIcon,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import { Panel, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import LocationPicker from "@/components/map/LocationPicker";
import {
  defaultPortalBundle,
  getPortalManagementBundle,
  savePortalBundle,
  type PortalBundle,
  type PortalRecord,
} from "@/services/portalManagement";

type BundleListKey = "notices" | "water_schedules" | "quick_services" | "downloads";

const draftKey = "swms:portal_management:draft";
const input = "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";
const area = "min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";
const label = "mb-1.5 block text-xs font-semibold text-slate-600";

const tabs = [
  ["organization", "Organization Profile", Building2],
  ["homepage", "Homepage Content", Home],
  ["notices", "Notices", AlertTriangle],
  ["water", "Water Schedule", CalendarDays],
  ["services", "Quick Services", Globe2],
  ["downloads", "Downloads", Download],
  ["contact", "Contact Info", Phone],
  ["footer", "Footer Management", LinkIcon],
] as const;

const iconMap = { FileText, CreditCard, MessageCircle, Download, CalendarDays, Info, Phone, Mail, MapPin };

function mapEmbedUrl(v: unknown): string | null {
  try {
    const { lat, lng } = JSON.parse(String(v ?? "{}"));
    if (lat == null || lng == null) return null;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&marker=${lat},${lng}&layer=mapnik`;
  } catch {
    return null;
  }
}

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

function UploadField({ value, onUpload, onRemove, accept, preview }: {
  value: unknown;
  onUpload: (url: string) => void;
  onRemove: () => void;
  accept: string;
  preview?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/portal-management/upload", formData);
      if (res.data?.success) {
        onUpload(res.data.data.url);
      } else {
        setError("Upload failed");
      }
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-start gap-3">
      {preview && value ? (
        typeof value === "string" && (String(value).startsWith("data:") || String(value).startsWith("blob:")) ? null : (
          <img src={String(value)} alt="preview" className="h-20 w-20 rounded-lg border object-contain" />
        )
      ) : null}
      <div className="flex flex-col gap-2">
        {uploading ? (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
          </div>
        ) : (
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">
            <Upload className="h-4 w-4" /> Choose File
            <input type="file" accept={accept} className="hidden" onChange={handleFile} />
          </label>
        )}
        {value && (
          <button type="button" onClick={onRemove} className="flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline">
            <X className="h-3 w-3" /> Remove
          </button>
        )}
        {error && <p className="text-xs text-rose-500">{error}</p>}
        {value && !uploading && (
          <p className="text-[10px] text-slate-400 break-all max-w-[200px]">{String(value).split("/").pop()}</p>
        )}
      </div>
    </div>
  );
}

function Field({ name, labelText, value, onChange, type = "text", placeholder }: {
  name: string;
  labelText: string;
  value: unknown;
  onChange: (name: string, value: unknown) => void;
  type?: string;
  placeholder?: string;
}) {
  if (type === "file") {
    return (
      <label>
        <span className={label}>{labelText}</span>
        <UploadField value={value} onUpload={(url) => onChange(name, url)} onRemove={() => onChange(name, "")} accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt" />
      </label>
    );
  }
  if (type === "image") {
    return (
      <label>
        <span className={label}>{labelText}</span>
        <UploadField value={value} onUpload={(url) => onChange(name, url)} onRemove={() => onChange(name, "")} accept="image/*" preview />
      </label>
    );
  }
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
      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={asBool(value)} onChange={(e) => onChange(name, e.target.checked)} />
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
  fields: { key: string; label: string; type?: "text" | "textarea" | "select" | "toggle" | "image" | "file" | "number" | "date" | "time"; options?: string[] }[];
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
              <button type="button" className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 text-xs font-semibold text-rose-700" onClick={(e) => { e.preventDefault(); if (confirm("Are you sure you want to delete this record?")) onDelete(index); }}>
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </summary>
            <div className="grid gap-3 border-t border-slate-100 p-4 md:grid-cols-2">
              {fields.map((field) => {
                const common = { name: field.key, labelText: field.label, value: row[field.key], onChange: (_: string, v: unknown) => onChange(index, field.key, v) };
                if (field.type === "textarea") return <div key={field.key} className="md:col-span-2"><TextAreaField {...common} /></div>;
                if (field.type === "select") return <SelectField key={field.key} {...common} options={field.options ?? []} />;
                if (field.type === "toggle") return <ToggleField key={field.key} {...common} />;
                if (field.type === "image") return <div key={field.key} className="md:col-span-2"><Field {...common} type="image" /></div>;
                if (field.type === "file") return <div key={field.key} className="md:col-span-2"><Field {...common} type="file" /></div>;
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

function TableEditor({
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
  fields: { key: string; label: string; type?: "text" | "textarea" | "select" | "toggle" | "image" | "file" | "number" | "date" | "time"; options?: string[] }[];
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
      <div className="overflow-x-auto p-3">
        {!rows.length ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No records yet.</div>
        ) : (
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                {fields.map((f) => (
                  <th key={f.key} className="whitespace-nowrap px-2 py-2">{f.label}</th>
                ))}
                <th className="w-16 px-2 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, index) => (
                <tr key={String(row.id ?? index)} className="hover:bg-slate-50/50">
                  {fields.map((field) => {
                    const set = (v: unknown) => onChange(index, field.key, v);
                    const val = row[field.key];
                    if (field.type === "file") {
                      return (
                        <td key={field.key} className="px-2 py-1.5">
                          <div className="flex items-center gap-2">
                            {val ? (
                              <a href={String(val)} target="_blank" rel="noopener noreferrer" className="truncate max-w-[120px] text-blue-600 hover:underline">
                                {String(val).split("/").pop()}
                              </a>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                            <UploadField
                              value={val}
                              onUpload={(url) => set(url)}
                              onRemove={() => set("")}
                              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
                            />
                          </div>
                        </td>
                      );
                    }
                    if (field.type === "image") {
                      return (
                        <td key={field.key} className="px-2 py-1.5">
                          <div className="flex items-center gap-2">
                            {val ? (
                              <img src={String(val)} alt="" className="h-10 w-14 rounded border object-cover" />
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                            <UploadField
                              value={val}
                              onUpload={(url) => set(url)}
                              onRemove={() => set("")}
                              accept="image/*"
                              preview
                            />
                          </div>
                        </td>
                      );
                    }
                    if (field.type === "select") {
                      return (
                        <td key={field.key} className="px-2 py-1.5">
                          <select
                            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] outline-none focus:border-blue-400"
                            value={String(val ?? field.options?.[0] ?? "")}
                            onChange={(e) => set(e.target.value)}
                          >
                            {field.options?.map((o) => <option key={o}>{o}</option>)}
                          </select>
                        </td>
                      );
                    }
                    if (field.type === "toggle") {
                      return (
                        <td key={field.key} className="px-2 py-1.5 text-center">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            checked={val === true || val === 1 || val === "1" || val === "true"}
                            onChange={(e) => set(e.target.checked)}
                          />
                        </td>
                      );
                    }
                    if (field.type === "textarea") {
                      return (
                        <td key={field.key} className="px-2 py-1.5">
                          <textarea
                            className="h-8 w-36 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] outline-none focus:border-blue-400"
                            value={String(val ?? "")}
                            onChange={(e) => set(e.target.value)}
                          />
                        </td>
                      );
                    }
                    return (
                      <td key={field.key} className="px-2 py-1.5">
                        <input
                          className="h-8 w-28 rounded-lg border border-slate-200 bg-white px-2 text-[11px] outline-none focus:border-blue-400"
                          type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
                          value={String(val ?? "")}
                          onChange={(e) => set(e.target.value)}
                        />
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 text-center">
                    <button
                      type="button"
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                      onClick={() => { if (confirm("Are you sure you want to delete this record?")) onDelete(index); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Panel>
  );
}

export default function OrganizationWebsiteManagementPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number][0]>("organization");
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

  const updateSingle = (section: keyof PortalBundle, key: string, value: unknown) => {
    setBundle((prev) => ({ ...prev, [section]: updateRecord(prev[section] as PortalRecord, key, value) }));
  };

  const updateList = (section: BundleListKey, index: number, key: string, value: unknown) => {
    setBundle((prev) => ({ ...prev, [section]: (prev[section] as PortalRecord[]).map((row, i) => i === index ? updateRecord(row, key, value) : row) }));
  };

  const addRow = (section: BundleListKey, row: PortalRecord) => {
    setBundle((prev) => ({ ...prev, [section]: [row, ...(prev[section] as PortalRecord[])] }));
  };

  const deleteRow = (section: BundleListKey, index: number) => {
    setBundle((prev) => {
      const records = prev[section] as PortalRecord[];
      const removed = records[index];
      if (removed?.id) {
        const sectionName = section === "water_schedules" ? "water-schedules" : section === "quick_services" ? "quick-services" : section === "payment_providers" ? "payment-providers" : section;
        api.delete(endpoints.portal.record(sectionName, Number(removed.id))).catch(() => {});
      }
      return { ...prev, [section]: records.filter((_, i) => i !== index) };
    });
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
          <Field name="logo_path" labelText="Organization Logo" type="image" value={bundle.organization.logo_path} onChange={(k, v) => updateSingle("organization", k, v)} />
        </div>
      </Panel>
    );

    if (activeTab === "homepage") return (
      <Panel title="Homepage Content" description="Hero copy, banner, calls to action, and homepage visibility.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          <Field name="hero_title" labelText="Hero Title" value={bundle.homepage.hero_title} onChange={(k, v) => updateSingle("homepage", k, v)} />
          <Field name="hero_subtitle" labelText="Hero Subtitle" value={bundle.homepage.hero_subtitle} onChange={(k, v) => updateSingle("homepage", k, v)} />
          <div className="md:col-span-2"><TextAreaField name="hero_description" labelText="Hero Description" value={bundle.homepage.hero_description} onChange={(k, v) => updateSingle("homepage", k, v)} /></div>
          <Field name="hero_banner_image" labelText="Hero Banner Image" type="image" value={bundle.homepage.hero_banner_image} onChange={(k, v) => updateSingle("homepage", k, v)} />
          <ToggleField name="enable_hero_section" labelText="Enable Hero Section" value={bundle.homepage.enable_hero_section} onChange={(k, v) => updateSingle("homepage", k, v)} />
        </div>
      </Panel>
    );

    if (activeTab === "notices") return <TableEditor title="Notice Management" description="Latest active notices are displayed on the landing page." rows={bundle.notices} onChange={(i, k, v) => updateList("notices", i, k, v)} onAdd={() => addRow("notices", { title: "New Notice", notice_type: "Notice", priority: "Medium", status: "Draft", show_on_homepage: true })} onDelete={(i) => deleteRow("notices", i)} fields={[
      { key: "image", label: "Image", type: "image" }, { key: "title", label: "Title" }, { key: "notice_type", label: "Type", type: "select", options: ["Notice", "Information", "Maintenance", "Emergency"] },
      { key: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High"] }, { key: "status", label: "Status", type: "select", options: ["Published", "Draft"] },
      { key: "publish_date", label: "Publish Date", type: "date" },
      { key: "show_on_homepage", label: "Homepage", type: "toggle" },
      { key: "description", label: "Description", type: "textarea" },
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

    if (activeTab === "downloads") return <TableEditor title="Download Management" description="Published files appear in the downloads section." rows={bundle.downloads} onChange={(i, k, v) => updateList("downloads", i, k, v)} onAdd={() => addRow("downloads", { title: "New Download", category: "Document", file_path: "", description: "", published: true })} onDelete={(i) => deleteRow("downloads", i)} fields={[
      { key: "title", label: "Title" }, { key: "category", label: "Category", type: "select", options: ["Form", "Document", "Notice", "Report"] },
      { key: "file_path", label: "File", type: "file" }, { key: "published", label: "Published", type: "toggle" }, { key: "description", label: "Description", type: "textarea" },
    ]} />;

    if (activeTab === "contact") return (
      <Panel title="Contact Information" description="Contact details used by contact section and footer.">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          {[
            ["contact_numbers", "Contact Numbers"], ["emergency_numbers", "Emergency Numbers"], ["emails", "Emails"], ["office_locations", "Office Locations"],
          ].map(([key, title]) => <TextAreaField key={key} name={key} labelText={`${title} (one per line)`} value={listValue(bundle.contact[key]).join("\n")} onChange={(k, v) => updateSingle("contact", k, String(v).split("\n").filter(Boolean))} />)}
          <Field name="support_desk" labelText="Support Desk" value={bundle.contact.support_desk} onChange={(k, v) => updateSingle("contact", k, v)} />
          <Field name="customer_service_hours" labelText="Customer Service Hours" value={bundle.contact.customer_service_hours} onChange={(k, v) => updateSingle("contact", k, v)} />
          <div className="md:col-span-2">
            <span className={label}>Office Location (click on map to set)</span>
            <LocationPicker
              latitude={(() => { try { return JSON.parse(String(bundle.contact.google_map ?? "{}")).lat } catch { return null } })()}
              longitude={(() => { try { return JSON.parse(String(bundle.contact.google_map ?? "{}")).lng } catch { return null } })()}
              onChange={(lat, lng) => updateSingle("contact", "google_map", JSON.stringify({ lat, lng }))}
              height="280px"
            />
          </div>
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
            <Button variant="primary" size="sm" onClick={save} loading={saving}><Save className="h-4 w-4" /> Save All Changes</Button>
          </>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2">
          {tabs.map(([key, title, Icon]) => (
            <button key={key} type="button" onClick={() => setActiveTab(key)} className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-bold transition ${activeTab === key ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200" : "text-slate-600 hover:bg-slate-50"}`}>
              <Icon className="h-4 w-4" /> {title}
            </button>
          ))}
        </div>

        <div className="p-4">{renderTab()}</div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
        <Info className="h-4 w-4" /> Changes are autosaved as a draft locally and reflected on the public portal after saving.
      </div>

      {saved && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm font-semibold text-blue-800 shadow-lg">
          <CheckCircle2 className="h-5 w-5 text-blue-600" /> Organization website settings saved.
        </div>
      )}
    </div>
  );
}
