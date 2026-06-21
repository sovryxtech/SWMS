import React, { useEffect, useMemo, useState, useCallback } from "react";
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
  Loader2,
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
  X,
} from "lucide-react";

import esewaLogo from "@/assets/esewa-logo.png";
import fonepayLogo from "@/assets/fonepay-logo.png";
import khaltiLogo from "@/assets/khalti-logo.png";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import heroImage from "@/assets/hero.png";
import { getPublicPortalBundle, type PortalBundle, type PortalRecord } from "@/services/portalManagement";

const shell = "w-full px-6 md:px-10";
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

function mapEmbedUrl(v: unknown): string | null {
  try {
    const { lat, lng } = JSON.parse(String(v ?? "{}"));
    if (lat == null || lng == null) return null;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}&marker=${lat},${lng}&layer=mapnik`;
  } catch {
    return null;
  }
}

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function SectionHeader({ title, action, sectionId, linkTo }: { title: string; action?: string; sectionId?: string; linkTo?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-[22px] font-extrabold text-[var(--portal-primary)]">{title}</h2>
      {action && linkTo ? (
        <Link to={linkTo} className="text-[12px] font-semibold text-[var(--portal-primary)] hover:underline">
          {action} <span className="text-[16px]">→</span>
        </Link>
      ) : action && sectionId ? (
        <button onClick={() => scrollTo(sectionId)} className="cursor-pointer text-[12px] font-semibold text-[var(--portal-primary)] hover:underline">
          {action} <span className="text-[16px]">→</span>
        </button>
      ) : null}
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

function Skeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eaf4fd]">
      <div className="text-center">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-[var(--portal-primary)]" />
        <p className="mt-4 text-[15px] font-bold text-[var(--portal-primary)]">Loading...</p>
      </div>
    </div>
  );
}

const NAV_ITEMS = [
  { label: "Home", section: "home" },
  { label: "Services", section: "services" },
  { label: "Notices", section: "notices" },
  { label: "Water Schedule", section: "schedule" },
  { label: "Downloads", section: "downloads" },
  { label: "Payments", section: "payments" },
  { label: "Contact", section: "contact" },
] as const;

const TOP_BAR_LINKS = [
  { label: "Latest Notices", section: "notices" },
  { label: "Downloads", section: "downloads" },
  { label: "Water Schedule", section: "schedule" },
  { label: "Contact", section: "contact" },
] as const;

export default function LandingPage() {
  const [bundle, setBundle] = useState<PortalBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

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
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    );

    const ids = ["home", "services", "notices", "schedule", "downloads", "payments", "contact"];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [bundle]);

  const handleNavClick = useCallback((section: string) => {
    setMobileMenuOpen(false);
    scrollTo(section);
  }, []);

  const contactItems = useMemo(() => {
    if (!bundle) return [];
    const contactNumbers = list(bundle.contact.contact_numbers);
    const emails = list(bundle.contact.emails);
    return [
      { label: "Phone:", value: text(bundle.organization.phone, contactNumbers[0] ?? ""), icon: Phone },
      { label: "Email:", value: text(bundle.organization.email, emails[0] ?? ""), icon: Mail },
      { label: "Office Hours:", value: text(bundle.organization.office_hours, text(bundle.contact.customer_service_hours)), icon: Clock3 },
    ];
  }, [bundle]);

  if (loading) return <Skeleton />;
  if (!bundle) return null;

  const org = bundle.organization;
  const home = bundle.homepage;
  const contactNumbers = list(bundle.contact.contact_numbers);
  const emails = list(bundle.contact.emails);
  const locations = list(bundle.contact.office_locations);
  const notices = bundle.notices.filter((notice) => text(notice.status) !== "Draft" && bool(notice.show_on_homepage));
  const schedules = bundle.water_schedules.filter((schedule) => text(schedule.status) !== "Inactive");
  const services = bundle.quick_services.filter((service) => bool(service.active)).sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
  const downloads = bundle.downloads.filter((download) => bool(download.published) && text(download.file_path));
  const providers = bundle.payment_providers.filter((provider) => bool(provider.enabled)).sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
  const themeVars = {
    "--portal-primary": text(org.theme_color, "#003f8c"),
    "--portal-secondary": text(org.secondary_color, "#07863d"),
  } as React.CSSProperties;

  const topNotice = notices[0];

  return (
    <main className="min-h-screen bg-[#eaf4fd] text-[#061a38] scroll-smooth" style={themeVars}>
      <div className="bg-[var(--portal-primary)] text-white">
        <div className={`${shell} flex min-h-10 flex-wrap items-center justify-end gap-4 py-2 text-[13px]`}>
          {TOP_BAR_LINKS.map(({ label, section }) => (
            <button key={label} onClick={() => scrollTo(section)} className="cursor-pointer border-r border-white/45 pr-4 last:border-r-0 hover:underline">
              {label}
            </button>
          ))}
          <span className="font-semibold">English</span>
        </div>
      </div>

      <header className="bg-white shadow-sm">
        <div className={`${shell} flex min-h-[110px] items-center justify-between gap-6 py-4`}>
          <div className="flex items-center gap-5">
            <img src={text(org.logo_path) || swmsLogoIcon} alt={text(org.short_name, "SWMS")} className="h-[64px] w-[62px] object-contain" />
            <div>
              <h1 className="max-w-[520px] text-[30px] font-extrabold leading-[1.1] text-[var(--portal-primary)]">{text(org.name, "Smart Water Management System")}</h1>
              <div className="mt-1 flex items-center gap-3">
                <p className="text-[14px] font-semibold text-[var(--portal-primary)]">{text(org.short_name, "SWMS")}</p>
                <span className="text-slate-300">|</span>
                <p className="text-[15px] font-bold italic text-[var(--portal-secondary)]">{text(org.tagline, "Clean Water, Healthy Life")}</p>
              </div>
            </div>
          </div>
          <div className="hidden flex-1 items-center justify-end divide-x divide-slate-300 lg:flex">
            {contactItems.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex min-w-[180px] items-center gap-3 px-5 first:pl-0 last:pr-0">
                <Icon className="h-7 w-7 text-[var(--portal-primary)]" />
                <div className="text-[14px] leading-snug">
                  <p className="font-extrabold text-[var(--portal-primary)]">{label}</p>
                  <p className="mt-0.5 font-semibold text-black">{value}</p>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="flex items-center justify-center p-2 lg:hidden">
            {mobileMenuOpen ? <X className="h-8 w-8 text-[var(--portal-primary)]" /> : <Menu className="h-8 w-8 text-[var(--portal-primary)]" />}
          </button>
        </div>
      </header>

      <nav className="bg-[var(--portal-primary)] shadow-[0_3px_9px_rgba(0,0,0,0.18)]">
        <div className={`${shell} relative flex min-h-12 items-center`}>
          <div className="hidden min-w-0 flex-1 items-center overflow-x-auto lg:flex">
            {NAV_ITEMS.map(({ label, section }, index) => (
              <button
                key={label}
                onClick={() => handleNavClick(section)}
                className={`flex h-12 shrink-0 cursor-pointer items-center gap-2 border-r border-white/25 px-4 text-[13px] font-bold text-white transition-colors hover:bg-white/15 ${
                  activeSection === section ? "bg-white/10" : ""
                }`}
              >
                {index === 0 ? <Home className="h-5 w-5 fill-white" /> : null}
                {label}
              </button>
            ))}
          </div>
          <Link to="/consumer/login" className="ml-auto flex h-9 w-[118px] items-center justify-center gap-2 rounded bg-red-600 text-[13px] font-bold text-white shadow">
            <LockKeyhole className="h-5 w-5" /> Login
          </Link>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-white/25 bg-[var(--portal-primary)] lg:hidden">
            {NAV_ITEMS.map(({ label, section }) => (
              <button
                key={label}
                onClick={() => handleNavClick(section)}
                className={`flex w-full cursor-pointer items-center gap-2 border-b border-white/15 px-6 py-3 text-[13px] font-bold text-white transition-colors hover:bg-white/10 ${
                  activeSection === section ? "bg-white/10" : ""
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {topNotice ? (
        <section id="notices" className="scroll-mt-[100px] border-b border-red-200 bg-[#fff4f1]">
          <div className={`${shell} flex min-h-12 flex-wrap items-center gap-4 py-2 text-[13px]`}>
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <span className="rounded bg-red-600 px-3 py-2 font-extrabold text-white">Important Notice</span>
            <span className="font-bold">Date: {text(topNotice.publish_date, "Published")}</span>
            <span className="flex-1">{text(topNotice.title)}</span>
            <Link to="/notices" className="font-extrabold text-[var(--portal-primary)] hover:underline">
              View All Notices <span className="text-lg">→</span>
            </Link>
          </div>
        </section>
      ) : null}

      <section id="home" className="scroll-mt-[100px]">
        {bool(home.enable_hero_section) ? (
          <section className="relative min-h-[320px] overflow-hidden bg-white">
            <img src={text(home.hero_banner_image) || heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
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
      </section>

      <div className={`${shell} py-8`}>
        <section id="services" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-[0_2px_10px_rgba(0,54,129,0.15)]">
            <SectionHeader title="Quick Access Services" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {services.map((service) => {
                const Icon = iconMap[text(service.icon, "Info") as keyof typeof iconMap] ?? Info;
                return (
                  <a key={String(service.id ?? service.service_name)} href={linkTo(service.url)} className="flex h-[132px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm transition hover:border-[var(--portal-primary)] hover:bg-blue-50">
                    <Icon className="mb-3 h-[42px] w-[42px] text-[var(--portal-primary)]" />
                    <span className="text-[15px] font-bold leading-tight text-[#061a38]">{text(service.service_name)}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        <section id="notices" className="mt-6 scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
            <SectionHeader title="Latest Notices" action="View All Notices" linkTo="/notices" />
            {notices.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">No notices available at this time.</p>
            ) : (
              <div className="space-y-3">
                {notices.map((notice) => {
                  const url = text(notice.file_path) && !String(notice.file_path).startsWith("data:") ? text(notice.file_path) : text(notice.image) && !String(notice.image).startsWith("data:") ? text(notice.image) : null;
                  const Tag = url ? "a" : "div";
                  const linkProps = url ? { href: url, target: "_blank" as const, rel: "noopener noreferrer" as const } : {};
                  return (
                    <Tag key={String(notice.id ?? notice.title)} {...linkProps} className={`grid grid-cols-[88px_1fr_88px] items-start gap-3 text-[12px] p-2 rounded-lg ${url ? "transition hover:bg-blue-50/50 hover:border-[var(--portal-primary)]" : ""}`}>
                      <NoticeBadge notice={notice} />
                      <div>
                        <span className="leading-snug">{text(notice.title)}</span>
                        {url && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[var(--portal-primary)]">
                            <Download className="h-3 w-3" /> View
                          </span>
                        )}
                      </div>
                      <span className="text-right text-slate-600">{text(notice.publish_date)}</span>
                    </Tag>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section id="schedule" className="mt-6 scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
            <SectionHeader title="Water Supply Schedule" />
            {schedules.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">No schedules available at this time.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead className="text-[11px] uppercase text-slate-500"><tr><th className="py-2">Ward</th><th>Area</th><th>Day</th><th>Time</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {schedules.map((schedule) => <tr key={String(schedule.id ?? schedule.area)}><td className="py-2 font-bold">{text(schedule.ward)}</td><td>{text(schedule.area)}</td><td>{text(schedule.day)}</td><td>{text(schedule.start_time)} - {text(schedule.end_time)}</td></tr>)}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section id="downloads" className="mt-6 scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
            <SectionHeader title="Downloads" action="View All Downloads" linkTo="/downloads" />
            {downloads.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">No downloads available at this time.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {downloads.map((download) => (
                  <a key={String(download.id ?? download.title)} href={text(download.file_path) && !String(download.file_path).startsWith("data:") ? String(download.file_path) : "#"} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-between gap-3 py-3 text-[13px] font-bold ${!text(download.file_path) || String(download.file_path).startsWith("data:") ? "pointer-events-none opacity-60" : ""}`}>
                    <span className="flex items-center gap-2"><Download className="h-4 w-4 text-[var(--portal-primary)]" />{text(download.title)}</span>
                    <span className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600">{text(download.category)}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="benefits" className="mt-6 scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
            <SectionHeader title="Why Use This Portal?" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {["Online Payment", "24/7 Service Access", "Accurate Billing", "Transparent Information", "Digital Meter Reading", "Efficient Management"].map((benefit) => (
                <div key={benefit} className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-4">
                  <CheckCircle2 className="h-5 w-5 shrink-0 fill-[var(--portal-secondary)] text-white" />
                  <span className="text-[14px] font-bold">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="payments" className="mt-6 scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
            <SectionHeader title="Online Payment Options" />
            <p className="mb-4 text-[13px]">Pay your water bills securely through enabled payment providers.</p>
            {providers.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">No payment providers available at this time.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {providers.map((provider) => <PaymentProvider key={String(provider.id ?? provider.provider)} provider={provider} />)}
              </div>
            )}
          </div>
        </section>

        <section id="contact" className="mt-6 scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-center gap-3 text-center text-[14px] font-extrabold text-[var(--portal-primary)]">
              <Info className="h-5 w-5 shrink-0" /> For any queries, contact us at {text(org.phone, contactNumbers[0])} or email {text(org.email, emails[0])}. We are here to help you.
            </div>
          </div>
        </section>
      </div>

      <footer className="bg-[var(--portal-primary)] text-white">
        <div className={`${shell} grid gap-7 py-8 md:grid-cols-[1.25fr_1fr_1fr_1.3fr_1.8fr]`}>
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
          <div className="border-l border-white/35 pl-5">
            <h3 className="mb-2 text-[16px] font-extrabold text-white">Our Location</h3>
            {mapEmbedUrl(bundle.contact.google_map) ? (
              <div className="overflow-hidden rounded-lg border border-white/20">
                <iframe src={mapEmbedUrl(bundle.contact.google_map)!} width="100%" height="190" style={{ border: 0 }} loading="lazy" />
              </div>
            ) : (
              <p className="text-[12px] text-white/60">Map location not set.</p>
            )}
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
