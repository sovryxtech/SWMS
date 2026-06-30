import api from "@/services/api";
import { endpoints } from "@/services/endpoints";

export type PortalRecord = Record<string, unknown> & { id?: number };

export interface PortalBundle {
  organization: PortalRecord;
  homepage: PortalRecord;
  notices: PortalRecord[];
  water_schedules: PortalRecord[];
  quick_services: PortalRecord[];
  downloads: PortalRecord[];
  payment_providers: PortalRecord[];
  contact: PortalRecord;
  footer: PortalRecord;
  seo: PortalRecord;
  stats: PortalRecord;
}

const LS_KEY = "swms:portal_management";

export const defaultPortalBundle: PortalBundle = {
  organization: {
    id: 1,
    name: "Soveryx Tech Pvt. Ltd.",
    short_name: "SWMS",
    tagline: "Clean Water, Healthy Life",
    description: "Smart Water Management System for digital water utility operations and consumer services.",
    address: "Kathmandu, Nepal",
    phone: "01-1234567",
    emergency_phone: "01-5353535",
    email: "info@kwso.gov.np",
    website: "www.kwso.gov.np",
    office_hours: "10:00 AM - 5:00 PM",
    working_days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    google_map_url: "",
    facebook_url: "",
    youtube_url: "",
    twitter_url: "",
    instagram_url: "",
    theme_color: "#003f8c",
    secondary_color: "#07863d",
  },
  homepage: {
    hero_title: "Smart Water Management System (SWMS)",
    hero_subtitle: "Welcome to",
    hero_description: "Integrated digital platform for water supply management, billing, meter reading, revenue collection, and consumer services.",
    hero_banner_image: "",
    primary_button_text: "Consumer Portal",
    primary_button_url: "/consumer/login",
    secondary_button_text: "Pay Water Bill",
    secondary_button_url: "/consumer/login",
    third_button_text: "Apply for New Connection",
    third_button_url: "/consumer/register",
    enable_hero_section: true,
  },
  notices: [
    { id: 1, title: "Water supply may be interrupted due to maintenance work.", description: "Maintenance work is scheduled for selected areas.", notice_type: "Maintenance", priority: "High", publish_date: "2026-06-18", expiry_date: "", status: "Published", show_on_homepage: true },
    { id: 2, title: "New online payment options are now available.", description: "Consumers can pay bills through enabled digital providers.", notice_type: "Information", priority: "Medium", publish_date: "2026-06-15", expiry_date: "", status: "Published", show_on_homepage: true },
  ],
  water_schedules: [
    { id: 1, ward: "Ward 1", area: "Central Area", day: "Sunday", start_time: "06:00", end_time: "09:00", status: "Active", remarks: "" },
    { id: 2, ward: "Ward 2", area: "North Area", day: "Monday", start_time: "07:00", end_time: "10:00", status: "Active", remarks: "" },
  ],
  quick_services: [
    { id: 1, service_name: "Bill Inquiry", icon: "FileText", description: "View bill details", url: "/consumer/login", display_order: 1, active: true },
    { id: 2, service_name: "Online Payment", icon: "CreditCard", description: "Pay water bills", url: "/consumer/login", display_order: 2, active: true },
    { id: 3, service_name: "Complaint Registration", icon: "MessageCircle", description: "Submit service complaint", url: "/consumer/login", display_order: 3, active: true },
    { id: 4, service_name: "Track Complaint", icon: "FileCheck2", description: "Track your complaint status", url: "/consumer/login", display_order: 4, active: true },
    { id: 5, service_name: "Downloads", icon: "Download", description: "Download forms", url: "#downloads", display_order: 5, active: true },
    { id: 6, service_name: "Water Schedule", icon: "CalendarDays", description: "View water supply schedule", url: "#schedule", display_order: 6, active: true },
  ],
  downloads: [
    { id: 1, title: "New Connection Application Form", category: "Form", file_path: "", description: "Application form for new water connection.", published: true },
    { id: 2, title: "Consumer Service Charter", category: "Document", file_path: "", description: "Service standards and responsibilities.", published: true },
    { id: 3, title: "Annual Water Quality Report 2025", category: "Report", file_path: "", description: "Water quality analysis and compliance report.", published: true },
  ],
  payment_providers: [
    { id: 1, provider: "eSewa", enabled: true, merchant_code: "", public_key: "", logo_path: "", display_order: 1 },
    { id: 2, provider: "Khalti", enabled: true, merchant_code: "", public_key: "", logo_path: "", display_order: 2 },
    { id: 3, provider: "ConnectIPS", enabled: true, merchant_code: "", public_key: "", logo_path: "", display_order: 3 },
    { id: 4, provider: "FonePay", enabled: true, merchant_code: "", public_key: "", logo_path: "", display_order: 4 },
    { id: 5, provider: "Bank Transfer", enabled: false, merchant_code: "", public_key: "", logo_path: "", display_order: 5 },
  ],
  contact: {
    contact_numbers: ["01-1234567"],
    emergency_numbers: ["01-5353535"],
    emails: ["info@kwso.gov.np"],
    office_locations: ["Kathmandu, Nepal"],
    support_desk: "Customer Support Desk",
    google_map: "",
    customer_service_hours: "10:00 AM - 5:00 PM",
  },
  footer: {
    footer_description: "Providing clean, safe and continuous water supply services through a digital public service platform.",
    quick_links: ["Consumer Portal", "Bill Payment", "Tariff Rates", "Service Areas"],
    useful_links: ["Download Forms", "Annual Reports", "News & Updates", "FAQ"],
    social_links: ["Facebook", "Youtube", "Twitter"],
    copyright_text: "© 2026 Soveryx Tech Pvt. Ltd. All Rights Reserved.",
    developer_credit: "Designed & Developed by SWMS Team",
  },
  seo: {
    site_title: "SWMS - Smart Water Management System",
    meta_title: "Smart Water Management System",
    meta_description: "Digital water utility management and consumer service portal.",
    meta_keywords: "water, billing, consumer portal, SWMS",
    open_graph_image: "",
    google_analytics_id: "",
    google_tag_manager: "",
  },
  stats: {
    total_consumers: 25842,
    active_connections: 32415,
    online_payments_pct: 98.6,
    complaints_resolved_pct: 96.2,
  },
};

function normalizeBundle(input?: Partial<PortalBundle>): PortalBundle {
  const obj = input ?? {};
  return {
    ...defaultPortalBundle,
    ...obj,
    organization: { ...defaultPortalBundle.organization, ...(obj.organization ?? {}) },
    homepage: { ...defaultPortalBundle.homepage, ...(obj.homepage ?? {}) },
    contact: { ...defaultPortalBundle.contact, ...(obj.contact ?? {}) },
    footer: { ...defaultPortalBundle.footer, ...(obj.footer ?? {}) },
    seo: { ...defaultPortalBundle.seo, ...(obj.seo ?? {}) },
    stats: { ...defaultPortalBundle.stats, ...(obj.stats ?? {}) },
    notices: Array.isArray(obj.notices) ? obj.notices : defaultPortalBundle.notices,
    water_schedules: Array.isArray(obj.water_schedules) ? obj.water_schedules : defaultPortalBundle.water_schedules,
    quick_services: Array.isArray(obj.quick_services) ? obj.quick_services : defaultPortalBundle.quick_services,
    downloads: Array.isArray(obj.downloads) ? obj.downloads : defaultPortalBundle.downloads,
    payment_providers: Array.isArray(obj.payment_providers) ? obj.payment_providers : defaultPortalBundle.payment_providers,
  };
}

function readLocal(): PortalBundle {
  try {
    return normalizeBundle(JSON.parse(localStorage.getItem(LS_KEY) || "null"));
  } catch {
    return defaultPortalBundle;
  }
}

function writeLocal(bundle: PortalBundle) {
  localStorage.setItem(LS_KEY, JSON.stringify(bundle));
}

export async function getPublicPortalBundle() {
  try {
    const { data: res } = await api.get(endpoints.portal.public);
    return normalizeBundle(res.data);
  } catch {
    return defaultPortalBundle;
  }
}

export async function getPortalManagementBundle() {
  try {
    const { data: res } = await api.get(endpoints.portal.management);
    const bundle = normalizeBundle(res.data);
    writeLocal(bundle);
    return bundle;
  } catch {
    return readLocal();
  }
}

export async function savePortalBundle(bundle: PortalBundle) {
  const local = normalizeBundle(bundle);
  writeLocal(local);

  try {
    await api.put(endpoints.portal.organization, local.organization);
    await Promise.all([
      api.put(endpoints.portal.section("homepage"), local.homepage),
      api.put(endpoints.portal.section("contact"), local.contact),
      api.put(endpoints.portal.section("footer"), local.footer),
      api.put(endpoints.portal.section("seo"), local.seo),
    ]);

    for (const section of ["notices", "water-schedules", "quick-services", "downloads", "payment-providers"] as const) {
      const key = section.replace(/-/g, "_") as keyof PortalBundle;
      for (const item of local[key] as PortalRecord[]) {
        if (item.id) await api.put(endpoints.portal.record(section, Number(item.id)), item);
        else await api.post(endpoints.portal.section(section), item);
      }
    }
  } catch {
    return local;
  }

  return local;
}
