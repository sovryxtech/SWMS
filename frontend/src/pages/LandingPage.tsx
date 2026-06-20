import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  Droplet,
  FileCheck2,
  FileText,
  Home,
  Info,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ReceiptText,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

import esewaLogo from "@/assets/esewa-logo.png";
import fonepayLogo from "@/assets/fonepay-logo.png";
import khaltiLogo from "@/assets/khalti-logo.png";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import heroImage from "@/assets/hero.png";
import { getPublicPortalBundle, type PortalBundle, type PortalRecord, defaultPortalBundle } from "@/services/portalManagement";

const shell = "mx-auto max-w-[1224px] px-4";
const iconMap = { FileText, CreditCard, MessageCircle, Download, CalendarDays, Info, Phone, Mail, MapPin, FileCheck2, Search, ReceiptText, UserPlus };
const providerLogos: Record<string, string> = { eSewa: esewaLogo, Khalti: khaltiLogo, FonePay: fonepayLogo };

function text(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function bool(value: unknown) {
  return value === true || value === 1 || value === "1" || value === "true";
}

function list(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  if (typeof value === "string" && value.trim()) return value.split("\n").map((x) => x.trim()).filter(Boolean);
  return [];
}

function linkTo(url: unknown) {
  const href = text(url, "#");
  return href || "#";
}

function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[22px] font-extrabold text-[var(--portal-primary)]">{title}</h2>
      {action ? <a href="#" className="text-[12px] font-semibold text-[var(--portal-primary)]">{action} <span className="text-[16px]">→</span></a> : null}
    </div>
  );
}

function NoticeBadge({ notice }: { notice: PortalRecord }) {
  const type = text(notice.notice_type, "Notice");
  const color = type === "Emergency" ? "bg-red-700" : type === "Maintenance" ? "bg-amber-600" : type === "Information" ? "bg-blue-600" : "bg-emerald-700";
  return <span className={`rounded px-2 py-1 text-center text-[11px] font-extrabold text-white ${color}`}>{type}</span>;
}

function PaymentProvider({ provider }: { provider: PortalRecord }) {
  const name = text(provider.provider, "Payment");
  const logo = text(provider.logo_path) || providerLogos[name];
  const color = name === "Khalti" ? "bg-[#551b8c]" : name === "FonePay" ? "bg-[#e50012]" : name === "ConnectIPS" ? "bg-[#0046ad]" : "bg-[var(--portal-secondary)]";

  return (
    <article className="rounded-md border border-slate-300 bg-white p-4">
      <div className="mb-4 flex h-[52px] items-center justify-center">
        {logo ? <img src={logo} alt={name} className="max-h-[42px] max-w-[170px] object-contain" /> : <div className="text-center text-[20px] font-black text-[var(--portal-primary)]">{name}</div>}
      </div>
      <div className="space-y-1.5">
        {["Pay Water Bills Online", "Instant Payment Confirmation", "Secure & Reliable", "Available 24/7"].map((feature) => (
          <p key={feature} className="flex items-center gap-2 text-[12px] font-semibold">
            <CheckCircle2 className="h-4 w-4 text-[var(--portal-secondary)]" /> {feature}
          </p>
        ))}
      </div>
      <a href="/consumer/login" className={`mt-4 flex h-8 w-full items-center justify-center rounded text-[12px] font-extrabold text-white ${color}`}>Pay with {name}</a>
    </article>
  );
}

export default function LandingPage() {
  const [bundle, setBundle] = useState<PortalBundle>(defaultPortalBundle);

  useEffect(() => {
    getPublicPortalBundle().then((data) => {
      setBundle(data);
      const seo = data.seo;
      const org = data.organization;
      document.title = text(seo.site_title, text(org.name, "SWMS"));
      const setMeta = (name: string, content: string) => {
        if (!content) return;
        let tag = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
        if (!tag) {
          tag = document.createElement("meta");
          tag.name = name;
          document.head.appendChild(tag);
        }
        tag.content = content;
      };
      setMeta("description", text(seo.meta_description));
      setMeta("keywords", text(seo.meta_keywords));
    });
  }, []);

  const org = bundle.organization;
  const home = bundle.homepage;
  const contactNumbers = list(bundle.contact.contact_numbers);
  const emails = list(bundle.contact.emails);
  const locations = list(bundle.contact.office_locations);
  const notices = bundle.notices.filter((notice) => text(notice.status) !== "Draft" && bool(notice.show_on_homepage)).slice(0, 6);
  const schedules = bundle.water_schedules.filter((schedule) => text(schedule.status) !== "Inactive").slice(0, 6);
  const services = bundle.quick_services.filter((service) => bool(service.active)).sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
  const downloads = bundle.downloads.filter((download) => bool(download.published)).slice(0, 6);
  const providers = bundle.payment_providers.filter((provider) => bool(provider.enabled)).sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
  const themeVars = {
    "--portal-primary": text(org.theme_color, "#003f8c"),
    "--portal-secondary": text(org.secondary_color, "#07863d"),
  } as React.CSSProperties;

  const topNotice = notices[0];
  const contactItems = useMemo(() => [
    { label: "Phone:", value: text(org.phone, contactNumbers[0] ?? ""), icon: Phone },
    { label: "Email:", value: text(org.email, emails[0] ?? ""), icon: Mail },
    { label: "Office Hours:", value: text(org.office_hours, text(bundle.contact.customer_service_hours)), icon: Clock3 },
  ], [org, contactNumbers, emails, bundle.contact.customer_service_hours]);

  return (
    <main className="min-h-screen bg-[#eaf4fd] text-[#061a38]" style={themeVars}>
      <div className="bg-[var(--portal-primary)] text-white">
        <div className={`${shell} flex min-h-10 flex-wrap items-center justify-end gap-4 py-2 text-[13px]`}>
          {["Latest Notices", "Downloads", "Water Schedule", "Contact"].map((item) => <a key={item} href="#" className="border-r border-white/45 pr-4 last:border-r-0">{item}</a>)}
          <span className="font-semibold">English</span>
        </div>
      </div>

      <header className="bg-white">
        <div className={`${shell} flex min-h-[148px] items-center justify-between gap-8 py-5`}>
          <div className="flex items-center gap-6">
            <img src={text(org.logo_path) || swmsLogoIcon} alt={text(org.short_name, "SWMS")} className="h-[78px] w-[76px] object-contain" />
            <div>
              <h1 className="max-w-[520px] text-[30px] font-extrabold leading-[1.08] text-[var(--portal-primary)]">{text(org.name, "Smart Water Management System")}</h1>
              <p className="mt-1 text-[15px] font-semibold text-[var(--portal-primary)]">{text(org.short_name, "SWMS")}</p>
              <p className="mt-1 text-[16px] font-bold italic text-[var(--portal-secondary)]">{text(org.tagline, "Clean Water, Healthy Life")}</p>
            </div>
          </div>
          <div className="hidden flex-1 items-center justify-end divide-x divide-slate-300 lg:flex">
            {contactItems.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex min-w-[200px] items-center gap-4 px-6 first:pl-0 last:pr-0">
                <Icon className="h-8 w-8 text-[var(--portal-primary)]" />
                <div className="text-[14px] leading-tight">
                  <p className="font-extrabold text-[var(--portal-primary)]">{label}</p>
                  <p className="mt-1 font-semibold text-black">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <nav className="bg-[var(--portal-primary)] shadow-[0_3px_9px_rgba(0,0,0,0.18)]">
        <div className={`${shell} flex min-h-12 items-center`}>
          <div className="flex min-w-0 flex-1 items-center overflow-x-auto">
            {["Home", "Services", "Notices", "Water Schedule", "Downloads", "Payments", "Contact"].map((item, index) => (
              <a key={item} href="#" className={`flex h-12 shrink-0 items-center gap-2 border-r border-white/25 px-4 text-[13px] font-bold text-white ${index === 0 ? "bg-white/10" : ""}`}>
                {index === 0 ? <Home className="h-5 w-5 fill-white" /> : null}{item}
              </a>
            ))}
          </div>
          <Link to="/consumer/login" className="ml-2 flex h-9 w-[118px] items-center justify-center gap-2 rounded bg-red-600 text-[13px] font-bold text-white shadow">
            <LockKeyhole className="h-5 w-5" /> Login
          </Link>
        </div>
      </nav>

      {topNotice ? (
        <section className="border-b border-red-200 bg-[#fff4f1]">
          <div className={`${shell} flex min-h-12 flex-wrap items-center gap-4 py-2 text-[13px]`}>
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <span className="rounded bg-red-600 px-3 py-2 font-extrabold text-white">Important Notice</span>
            <span className="font-bold">Date: {text(topNotice.publish_date, "Published")}</span>
            <span className="flex-1">{text(topNotice.title)}</span>
            <a href="#" className="font-extrabold text-[var(--portal-primary)]">View All Notices <span className="text-lg">→</span></a>
          </div>
        </section>
      ) : null}

      {bool(home.enable_hero_section) ? (
        <section className="relative min-h-[320px] overflow-hidden bg-white">
          <img src={text(home.hero_banner_image) || heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-[linear-gradient(102deg,#ffffff_0%,#ffffff_43%,rgba(255,255,255,0.88)_61%,rgba(255,255,255,0.35)_100%)]" />
          <div className={`${shell} relative flex min-h-[320px] items-center`}>
            <div className="max-w-[640px] py-10">
              <p className="text-[24px] font-extrabold leading-none text-[var(--portal-primary)]">{text(home.hero_subtitle, "Welcome to")}</p>
              <h2 className="mt-3 text-[42px] font-black leading-[1.08] text-[var(--portal-primary)]">{text(home.hero_title, "Smart Water Management System")}</h2>
              <p className="mt-3 max-w-[555px] text-[17px] font-bold leading-[1.48] text-[#092f65]">{text(home.hero_description)}</p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Link to={linkTo(home.primary_button_url)} className="flex h-12 items-center gap-2 rounded bg-[var(--portal-primary)] px-5 text-[14px] font-extrabold text-white shadow"><FileText className="h-5 w-5" />{text(home.primary_button_text, "Consumer Portal")}</Link>
                <Link to={linkTo(home.secondary_button_url)} className="flex h-12 items-center gap-2 rounded bg-[var(--portal-secondary)] px-6 text-[14px] font-extrabold text-white shadow"><ReceiptText className="h-5 w-5" />{text(home.secondary_button_text, "Pay Water Bill")}</Link>
                <Link to={linkTo(home.third_button_url)} className="flex h-12 items-center gap-2 rounded border border-[var(--portal-primary)] bg-white px-6 text-[14px] font-extrabold text-[var(--portal-primary)] shadow-sm"><UserPlus className="h-5 w-5" />{text(home.third_button_text, "Apply for New Connection")}</Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <div className={`${shell} py-3`}>
        <section className="rounded-md border border-slate-300 bg-white p-5 shadow-[0_2px_10px_rgba(0,54,129,0.15)]">
          <SectionHeader title="Quick Access Services" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {services.map((service) => {
              const Icon = iconMap[text(service.icon, "Info") as keyof typeof iconMap] ?? Info;
              return (
                <a key={String(service.id ?? service.service_name)} href={linkTo(service.url)} className="flex h-[132px] flex-col items-center justify-center rounded-md border border-slate-200 bg-white p-3 text-center shadow-sm transition hover:border-[var(--portal-primary)] hover:bg-blue-50">
                  <Icon className="mb-3 h-[42px] w-[42px] text-[var(--portal-primary)]" />
                  <span className="text-[15px] font-bold leading-tight text-[#061a38]">{text(service.service_name)}</span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="mt-3 grid gap-3 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="Latest Notices" action="View All Notices" />
            <div className="space-y-3">
              {notices.map((notice) => (
                <div key={String(notice.id ?? notice.title)} className="grid grid-cols-[88px_1fr_88px] items-start gap-3 text-[12px]">
                  <NoticeBadge notice={notice} />
                  <span className="leading-snug">{text(notice.title)}</span>
                  <span className="text-right text-slate-600">{text(notice.publish_date)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="Water Supply Schedule" action="View Full Schedule" />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="text-[11px] uppercase text-slate-500"><tr><th className="py-2">Ward</th><th>Area</th><th>Day</th><th>Time</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {schedules.map((schedule) => <tr key={String(schedule.id ?? schedule.area)}><td className="py-2 font-bold">{text(schedule.ward)}</td><td>{text(schedule.area)}</td><td>{text(schedule.day)}</td><td>{text(schedule.start_time)} - {text(schedule.end_time)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="downloads" className="mt-3 grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="Downloads" action="View All Downloads" />
            <div className="divide-y divide-slate-100">
              {downloads.map((download) => (
                <a key={String(download.id ?? download.title)} href={linkTo(download.file_path)} className="flex items-center justify-between gap-3 py-3 text-[13px] font-bold">
                  <span className="flex items-center gap-2"><Download className="h-4 w-4 text-[var(--portal-primary)]" />{text(download.title)}</span>
                  <span className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600">{text(download.category)}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="Why Use This Portal?" />
            <div className="grid grid-cols-2 gap-3">
              {["Online Payment", "24/7 Service Access", "Accurate Billing", "Transparent Information", "Digital Meter Reading", "Efficient Management"].map((benefit) => (
                <div key={benefit} className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-3">
                  <CheckCircle2 className="h-5 w-5 fill-[var(--portal-secondary)] text-white" />
                  <span className="text-[13px] font-bold">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-3 rounded-md border border-slate-300 bg-white p-4 shadow-sm">
          <h2 className="text-[22px] font-extrabold text-[var(--portal-primary)]">Online Payment Options</h2>
          <p className="mb-3 text-[13px]">Pay your water bills securely through enabled payment providers.</p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {providers.map((provider) => <PaymentProvider key={String(provider.id ?? provider.provider)} provider={provider} />)}
          </div>
        </section>

        <div className="mt-2 flex min-h-[40px] items-center justify-center gap-3 bg-white px-3 text-center text-[13px] font-extrabold text-[var(--portal-primary)]">
          <Info className="h-5 w-5" /> For any queries, contact us at {text(org.phone, contactNumbers[0])} or email {text(org.email, emails[0])}. We are here to help you.
        </div>
      </div>

      <footer className="bg-[var(--portal-primary)] text-white">
        <div className={`${shell} grid gap-7 py-8 md:grid-cols-[1.25fr_1fr_1fr_1.3fr]`}>
          <div>
            <h3 className="mb-2 text-[16px] font-extrabold text-white">About {text(org.short_name, "SWMS")}</h3>
            <p className="text-[12px] leading-relaxed">{text(bundle.footer.footer_description, text(org.description))}</p>
            <p className="mt-2 text-[13px] font-bold">Visit: {text(org.website)}</p>
          </div>
          <div className="border-l border-white/35 pl-5">
            <h3 className="mb-2 text-[16px] font-extrabold text-white">Quick Links</h3>
            <ul className="space-y-1 text-[12px]">{list(bundle.footer.quick_links).map((item) => <li key={item}>› {item}</li>)}</ul>
          </div>
          <div className="border-l border-white/35 pl-5">
            <h3 className="mb-2 text-[16px] font-extrabold text-white">Useful Links</h3>
            <ul className="space-y-1 text-[12px]">{list(bundle.footer.useful_links).map((item) => <li key={item}>› {item}</li>)}</ul>
          </div>
          <div className="border-l border-white/35 pl-5">
            <h3 className="mb-2 text-[16px] font-extrabold text-white">Contact Us</h3>
            <div className="grid grid-cols-[18px_1fr] gap-x-2 gap-y-1 text-[12px]">
              <Building2 className="h-4 w-4" /><span>{text(org.name)}</span>
              <MapPin className="h-4 w-4" /><span>{text(org.address, locations[0])}</span>
              <Phone className="h-4 w-4" /><span>Phone: {text(org.phone, contactNumbers[0])}</span>
              <Mail className="h-4 w-4" /><span>Email: {text(org.email, emails[0])}</span>
            </div>
            <div className="mt-3 flex gap-3">
              {list(bundle.footer.social_links).map((item) => <span key={item} className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-[12px] font-black">{item.slice(0, 1)}</span>)}
            </div>
          </div>
        </div>
        <div className="border-t border-white/20">
          <div className={`${shell} flex min-h-[64px] flex-wrap items-center justify-between gap-3 py-3 text-[12px]`}>
            <p>{text(bundle.footer.copyright_text)}</p>
            <p>{text(bundle.footer.developer_credit)}</p>
            <div className="flex items-center gap-2 text-white/80"><Droplet className="h-4 w-4" /><ShieldCheck className="h-4 w-4" /><Menu className="h-4 w-4" /></div>
          </div>
        </div>
      </footer>
    </main>
  );
}
