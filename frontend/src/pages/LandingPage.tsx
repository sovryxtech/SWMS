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
  TrendingUp,
  Zap,
  BarChart3,
  Users,
} from "lucide-react";

import esewaLogo from "@/assets/esewa-logo.png";
import fonepayLogo from "@/assets/fonepay-logo.png";
import khaltiLogo from "@/assets/khalti-logo.png";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import heroImage from "@/assets/hero.png";
import {
  getPublicPortalBundle,
  type PortalBundle,
  type PortalRecord,
} from "@/services/portalManagement";

const shell = "w-full px-6 md:px-10";
const iconMap = {
  FileText,
  CreditCard,
  MessageCircle,
  Download,
  CalendarDays,
  Info,
  Phone,
  Mail,
  MapPin,
  FileCheck2,
  Search,
  ReceiptText,
  UserPlus,
  Users,
  TrendingUp,
  Zap,
  BarChart3,
};
const providerLogos: Record<string, string> = {
  eSewa: esewaLogo,
  Khalti: khaltiLogo,
  FonePay: fonepayLogo,
};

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
  if (typeof value === "string" && value.trim())
    return value
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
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

function SectionHeader({
  title,
  action,
  sectionId,
  linkTo,
}: {
  title: string;
  action?: string;
  sectionId?: string;
  linkTo?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-[22px] font-extrabold text-[var(--portal-primary)]">
        {title}
      </h2>
      {action && linkTo ? (
        <Link
          to={linkTo}
          className="text-[12px] font-semibold text-[var(--portal-primary)] hover:underline flex items-center gap-1"
        >
          {action} <span className="text-[16px]">→</span>
        </Link>
      ) : action && sectionId ? (
        <button
          onClick={() => scrollTo(sectionId)}
          className="cursor-pointer text-[12px] font-semibold text-[var(--portal-primary)] hover:underline flex items-center gap-1"
        >
          {action} <span className="text-[16px]">→</span>
        </button>
      ) : null}
    </div>
  );
}

function NoticeBadge({ notice }: { notice: PortalRecord }) {
  const type = text(notice.notice_type, "Notice");
  const color =
    type === "Urgent"
      ? "bg-red-600"
      : type === "Information"
        ? "bg-orange-500"
        : "bg-blue-600";
  return (
    <span
      className={`${color} rounded px-2 py-1 font-extrabold text-white text-[10px]`}
    >
      {type}
    </span>
  );
}

function PaymentProvider({ provider }: { provider: PortalRecord }) {
  const name = text(provider.provider, "");
  const logo = providerLogos[name] || null;
  const color =
    name === "eSewa"
      ? "bg-green-600"
      : name === "Khalti"
        ? "bg-purple-600"
        : name === "ConnectIPS"
          ? "bg-red-600"
          : "bg-red-500";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 text-center shadow-sm hover:shadow-md transition">
      {logo ? (
        <img src={logo} alt={name} className="h-8 mb-3 mx-auto" />
      ) : (
        <div
          className={`${color} h-10 w-10 rounded-lg mx-auto mb-3 flex items-center justify-center text-white font-bold`}
        >
          {name.slice(0, 1)}
        </div>
      )}
      <h4 className="text-[13px] font-bold mb-2">{name}</h4>
      <ul className="text-[11px] space-y-1 text-slate-600 mb-3">
        <li>✓ Instant Payment</li>
        <li>✓ Secure & Reliable</li>
        <li>✓ Available 24/7</li>
      </ul>
      <button
        className={`${color} w-full py-2 rounded text-white text-[12px] font-bold hover:opacity-90 transition`}
      >
        Pay with {name}
      </button>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="min-h-screen bg-[#eaf4fd] animate-pulse">
      <div className="h-10 bg-slate-300" />
      <div className="h-28 bg-slate-200" />
      <div className="h-12 bg-slate-300" />
    </div>
  );
}

const NAV_ITEMS = [
  { label: "Home", section: "home" },
  { label: "Services", section: "services" },
  { label: "Notices", section: "notices" },
  { label: "Water Schedule", section: "schedule" },
  { label: "Payments", section: "payments" },
  { label: "Downloads", section: "downloads" },
  { label: "Contact", section: "contact" },
];

const TOP_BAR_LINKS = [
  { label: "Latest Notices", section: "notices" },
  { label: "Downloads", section: "downloads" },
  { label: "Water Schedule", section: "schedule" },
  { label: "Contact", section: "contact" },
];

export default function LandingPage() {
  const [bundle, setBundle] = useState<PortalBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    getPublicPortalBundle()
      .then((data) => {
        setBundle(data);
        const seo = data.seo;
        const org = data.organization;
        document.title = text(seo.site_title, text(org.name, "SWMS"));
        const setMeta = (name: string, content: string) => {
          if (!content) return;
          let tag = document.querySelector(
            `meta[name="${name}"]`,
          ) as HTMLMetaElement | null;
          if (!tag) {
            tag = document.createElement("meta");
            tag.name = name;
            document.head.appendChild(tag);
          }
          tag.content = content;
        };
        setMeta("description", text(seo.meta_description));
        setMeta("keywords", text(seo.meta_keywords));
      })
      .finally(() => setLoading(false));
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
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 },
    );

    const ids = [
      "home",
      "services",
      "notices",
      "schedule",
      "downloads",
      "payments",
      "contact",
    ];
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
      {
        label: "Phone:",
        value: text(bundle.organization.phone, contactNumbers[0] ?? ""),
        icon: Phone,
      },
      {
        label: "Email:",
        value: text(bundle.organization.email, emails[0] ?? ""),
        icon: Mail,
      },
      {
        label: "Office Hours:",
        value: text(
          bundle.organization.office_hours,
          text(bundle.contact.customer_service_hours),
        ),
        icon: Clock3,
      },
    ];
  }, [bundle]);

  if (loading) return <Skeleton />;
  if (!bundle) return null;

  const org = bundle.organization;
  const home = bundle.homepage;
  const contactNumbers = list(bundle.contact.contact_numbers);
  const emails = list(bundle.contact.emails);
  const locations = list(bundle.contact.office_locations);
  const notices = bundle.notices.filter(
    (notice) =>
      text(notice.status) !== "Draft" && bool(notice.show_on_homepage),
  );
  const schedules = bundle.water_schedules.filter(
    (schedule) => text(schedule.status) !== "Inactive",
  );
  const services = bundle.quick_services
    .filter((service) => bool(service.active))
    .sort(
      (a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0),
    );
  const downloads = bundle.downloads.filter(
    (download) => bool(download.published) && text(download.file_path),
  );
  const providers = bundle.payment_providers
    .filter((provider) => bool(provider.enabled))
    .sort(
      (a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0),
    );
  const themeVars = {
    "--portal-primary": text(org.theme_color, "#003f8c"),
    "--portal-secondary": text(org.secondary_color, "#07863d"),
  } as React.CSSProperties;

  const topNotice = notices[0];

  return (
    <main
      className="min-h-screen bg-[#eaf4fd] text-[#061a38] scroll-smooth"
      style={themeVars}
    >
      {/* Top Bar */}
      <div className="bg-[var(--portal-primary)] text-white">
        <div
          className={`${shell} flex min-h-10 flex-wrap items-center justify-center gap-6 py-2 text-[13px]`}
        >
          {TOP_BAR_LINKS.map(({ label, section }) => (
            <button
              key={label}
              onClick={() => scrollTo(section)}
              className="cursor-pointer hover:underline font-medium"
            >
              {label}
            </button>
          ))}
          <span className="font-semibold">English ▼</span>
        </div>
      </div>

      {/* Header */}
      <header className="bg-white shadow-md">
        <div
          className={`${shell} flex min-h-[100px] items-center justify-between gap-6 py-4`}
        >
          <div className="flex items-center gap-4">
            <img
              src={text(org.logo_path) || swmsLogoIcon}
              alt={text(org.short_name, "SWMS")}
              className="h-[56px] w-[56px] object-contain"
            />
            <div>
              <h1 className="max-w-[520px] text-[28px] font-extrabold leading-[1.1] text-[var(--portal-primary)]">
                {text(org.name, "Soveryx Tech Pvt. Ltd.")}
              </h1>
              <div className="mt-1 flex items-center gap-3">
                <p className="text-[13px] font-semibold text-[var(--portal-primary)]">
                  {text(org.short_name, "SWMS")}
                </p>
                <span className="text-slate-300">|</span>
                <p className="text-[14px] font-bold italic text-[var(--portal-secondary)]">
                  {text(org.tagline, "Clean Water, Healthy Life")}
                </p>
              </div>
            </div>
          </div>
          <div className="hidden flex-1 items-center justify-end divide-x divide-slate-300 lg:flex">
            {contactItems.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex min-w-[170px] items-center gap-3 px-5 first:pl-0 last:pr-0"
              >
                <Icon className="h-6 w-6 text-[var(--portal-primary)] shrink-0" />
                <div className="text-[13px] leading-snug">
                  <p className="font-extrabold text-[var(--portal-primary)]">
                    {label}
                  </p>
                  <p className="mt-0.5 font-semibold text-black text-[12px]">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center p-2 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-8 w-8 text-[var(--portal-primary)]" />
            ) : (
              <Menu className="h-8 w-8 text-[var(--portal-primary)]" />
            )}
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-[var(--portal-primary)] shadow-lg">
        <div className={`${shell} relative flex min-h-12 items-center`}>
          <div className="hidden min-w-0 flex-1 items-center overflow-x-auto lg:flex">
            {NAV_ITEMS.map(({ label, section }, index) => (
              <button
                key={label}
                onClick={() => handleNavClick(section)}
                className={`flex h-12 shrink-0 cursor-pointer items-center gap-2 border-r border-white/20 px-4 text-[13px] font-bold text-white transition-colors hover:bg-white/15 ${
                  activeSection === section
                    ? "bg-white/10 border-b-2 border-white"
                    : ""
                }`}
              >
                {index === 0 ? <Home className="h-5 w-5 fill-white" /> : null}
                {label}
              </button>
            ))}
          </div>
          <Link
            to="/consumer/login"
            className="ml-auto flex h-9 w-[110px] items-center justify-center gap-2 rounded bg-red-600 text-[12px] font-bold text-white shadow hover:bg-red-700 transition"
          >
            <LockKeyhole className="h-5 w-5" /> Login
          </Link>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-white/20 bg-[var(--portal-primary)] lg:hidden">
            {NAV_ITEMS.map(({ label, section }) => (
              <button
                key={label}
                onClick={() => handleNavClick(section)}
                className={`flex w-full cursor-pointer items-center gap-2 border-b border-white/10 px-6 py-3 text-[13px] font-bold text-white transition-colors hover:bg-white/10 ${
                  activeSection === section ? "bg-white/10" : ""
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="scroll-mt-[100px]">
        {bool(home.enable_hero_section) ? (
          <section className="relative min-h-[520px] overflow-hidden bg-gradient-to-r from-white via-blue-50 to-blue-100">
            {/* Background Image */}
            <img
              src={text(home.hero_banner_image) || heroImage}
              alt=""
              className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-30"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-white from-50% to-transparent" />

            <div
              className={`${shell} relative flex min-h-[520px] flex-col lg:flex-row items-center justify-between gap-8 py-12`}
            >
              {/* Left Content */}
              <div className="max-w-[550px] z-10">
                <p className="text-[16px] font-bold text-[var(--portal-primary)] uppercase tracking-wide">
                  {text(home.hero_subtitle, "Welcome to SWMS")}
                </p>
                <h2 className="mt-3 text-[48px] font-black leading-[1.1] text-[var(--portal-primary)]">
                  {text(
                    home.hero_title,
                    "Smart Water Management for Modern Communities",
                  )}
                </h2>
                <p className="mt-4 max-w-[550px] text-[16px] font-semibold leading-[1.6] text-[#333]">
                  {text(
                    home.hero_description,
                    "Integrated digital platform for water supply management, billing, meter reading, revenue collection, and consumer services.",
                  )}
                </p>

                {/* CTA Buttons */}
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to={linkTo(home.primary_button_url)}
                    className="flex h-12 items-center gap-2 rounded bg-[var(--portal-primary)] px-6 text-[14px] font-extrabold text-white shadow-lg hover:shadow-xl transition transform hover:scale-105"
                  >
                    <CreditCard className="h-5 w-5" />{" "}
                    {text(home.primary_button_text, "Pay Water Bill")}
                  </Link>
                  <Link
                    to={linkTo(home.secondary_button_url)}
                    className="flex h-12 items-center gap-2 rounded bg-white px-6 text-[14px] font-extrabold text-[var(--portal-primary)] border-2 border-[var(--portal-primary)] shadow-lg hover:bg-blue-50 transition"
                  >
                    <Users className="h-5 w-5" />{" "}
                    {text(home.secondary_button_text, "Consumer Portal")}
                  </Link>
                  <Link
                    to={linkTo(home.third_button_url)}
                    className="flex h-12 items-center gap-2 rounded border-2 border-[var(--portal-primary)] bg-white px-6 text-[14px] font-extrabold text-[var(--portal-primary)] hover:bg-blue-50 transition"
                  >
                    <UserPlus className="h-5 w-5" />{" "}
                    {text(home.third_button_text, "Apply New Connection")}
                  </Link>
                </div>

                {/* Stats */}
                <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      25,842+
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      Consumers Served
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      32,415+
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      Water Connections
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      98.6%
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      Online Payments
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      96.2%
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      Complaints Resolved
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Dashboard Preview */}
              <div className="hidden lg:flex flex-1 justify-end">
                <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-slate-200 max-w-[380px] w-full">
                  {/* Dashboard Header */}
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b">
                    <div className="text-[12px] font-semibold text-slate-600 mb-3">
                      Water Supply Overview
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white rounded p-2">
                        <div className="text-[14px] font-bold text-[var(--portal-primary)]">
                          32,415
                        </div>
                        <div className="text-[10px] text-slate-600">
                          Total Connections
                        </div>
                      </div>
                      <div className="bg-white rounded p-2">
                        <div className="text-[14px] font-bold text-[var(--portal-primary)]">
                          128.7 ML
                        </div>
                        <div className="text-[10px] text-slate-600">
                          Water Supplied
                        </div>
                      </div>
                      <div className="bg-white rounded p-2">
                        <div className="text-[14px] font-bold text-green-600">
                          Rs. 18.7M
                        </div>
                        <div className="text-[10px] text-slate-600">
                          Revenue Collected
                        </div>
                      </div>
                      <div className="bg-white rounded p-2">
                        <div className="text-[14px] font-bold text-green-600">
                          96.2%
                        </div>
                        <div className="text-[10px] text-slate-600">
                          Collection Rate
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chart Mock */}
                  <div className="p-4">
                    <div className="text-[12px] font-semibold text-slate-600 mb-3">
                      Water Consumption (This Month)
                    </div>
                    <div className="h-32 bg-gradient-to-t from-blue-50 to-transparent rounded flex items-end justify-around px-2 gap-1">
                      {[40, 60, 35, 75, 50, 85, 70, 45].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 bg-blue-400 rounded-t opacity-70"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t">
                      <div className="text-center">
                        <div className="text-[12px] font-semibold text-[var(--portal-primary)]">
                          Kathmandu
                        </div>
                        <div className="text-[14px] font-bold text-slate-800">
                          12,400
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-[12px] font-semibold text-[var(--portal-primary)]">
                          Lalitpur
                        </div>
                        <div className="text-[14px] font-bold text-slate-800">
                          8,200
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </section>

      {/* Main Content */}
      <div className={`${shell} py-12 space-y-8`}>
        {/* Quick Services */}
        <section id="services" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md">
            <SectionHeader title="Quick Services" />
            <p className="text-[14px] text-slate-600 mb-6">
              Access our most used services with a single click
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {services.map((service) => {
                const Icon =
                  iconMap[text(service.icon, "Info") as keyof typeof iconMap] ??
                  Info;
                return (
                  <a
                    key={String(service.id ?? service.service_name)}
                    href={linkTo(service.url)}
                    className="flex h-[140px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-b from-white to-blue-50 p-4 text-center shadow-sm transition hover:border-[var(--portal-primary)] hover:shadow-md hover:bg-blue-100"
                  >
                    <Icon className="mb-3 h-[40px] w-[40px] text-[var(--portal-primary)]" />
                    <span className="text-[14px] font-bold leading-tight text-[#061a38]">
                      {text(service.service_name)}
                    </span>
                    <span className="text-[11px] text-slate-500 mt-2">→</span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Important Notices & Water Schedule */}
        <section className="grid gap-8 lg:grid-cols-2">
          {/* Important Notices */}
          <section id="notices" className="scroll-mt-[100px]">
            <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md h-full">
              <SectionHeader
                title="Important Notices"
                action="View All Notices"
                linkTo="/notices"
              />
              <div className="min-h-[250px]">
              {notices.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-slate-500">
                  No notices available at this time.
                </p>
              ) : (
                <div className="space-y-3">
                  {notices.slice(0, 3).map((notice) => {
                    const url =
                      text(notice.file_path) &&
                      !String(notice.file_path).startsWith("data:")
                        ? text(notice.file_path)
                        : text(notice.image) &&
                            !String(notice.image).startsWith("data:")
                          ? text(notice.image)
                          : null;
                    const Tag = url ? "a" : "div";
                    const linkProps = url
                      ? {
                          href: url,
                          target: "_blank" as const,
                          rel: "noopener noreferrer" as const,
                        }
                      : {};
                    return (
                      <Tag
                        key={String(notice.id ?? notice.title)}
                        {...linkProps}
                        className={`grid grid-cols-[80px_1fr_auto] items-start gap-3 p-3 rounded-lg text-[12px] border border-transparent ${url ? "transition hover:bg-blue-50 hover:border-[var(--portal-primary)] cursor-pointer" : ""}`}
                      >
                        <NoticeBadge notice={notice} />
                        <div>
                          <div className="font-bold leading-snug line-clamp-2">
                            {text(notice.title)}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1">
                            📅 {text(notice.publish_date)}
                          </div>
                        </div>
                        {url && (
                          <Download className="h-4 w-4 text-[var(--portal-primary)] shrink-0 mt-1" />
                        )}
                      </Tag>
                    );
                  })}
                </div>
              )}
              </div>
            </div>
          </section>

          {/* Water Supply Schedule */}
          <section id="schedule" className="scroll-mt-[100px]">
            <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md h-full">
              <SectionHeader
                title="Water Supply Schedule"
                action="View Full Schedule"
                sectionId="schedule"
              />
              <div className="min-h-[250px]">
              {schedules.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-slate-500">
                  No schedules available at this time.
                </p>
              ) : (
                <div className="space-y-3">
                  {schedules.slice(0, 3).map((schedule, idx) => (
                    <div
                      key={String(schedule.id ?? schedule.area)}
                      className={`p-3 rounded-lg border-l-4 ${idx === 0 ? "border-l-green-500 bg-green-50" : "border-l-blue-400 bg-blue-50"}`}
                    >
                      <div className="font-bold text-[13px] text-[var(--portal-primary)]">
                        {text(schedule.day)} • {text(schedule.start_time)} -{" "}
                        {text(schedule.end_time)}
                      </div>
                      <div className="text-[12px] text-slate-600 mt-1">
                        📍 {text(schedule.area)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Ward: {text(schedule.ward)}
                      </div>
                      {idx === 0 && (
                        <span className="inline-block mt-2 px-2 py-1 bg-green-500 text-white text-[10px] font-bold rounded">
                          Ongoing
                        </span>
                      )}
                      {idx > 0 && (
                        <span className="inline-block mt-2 px-2 py-1 bg-blue-500 text-white text-[10px] font-bold rounded">
                          Scheduled
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          </section>
        </section>

        {/* Downloads */}
        <section id="downloads" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md">
            <SectionHeader
              title="Downloads"
              action="View All Downloads"
              linkTo="/downloads"
            />
            <div className="min-h-[180px]">
            {downloads.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">
                No downloads available at this time.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                {downloads.slice(0, 5).map((download) => (
                  <a
                    key={String(download.id ?? download.title)}
                    href={
                      text(download.file_path) &&
                      !String(download.file_path).startsWith("data:")
                        ? String(download.file_path)
                        : "#"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 border-red-300 bg-red-50 text-center hover:bg-red-100 hover:border-red-500 transition ${!text(download.file_path) || String(download.file_path).startsWith("data:") ? "pointer-events-none opacity-50" : ""}`}
                  >
                    <FileText className="h-8 w-8 text-red-600 mb-2" />
                    <div className="text-[12px] font-bold text-slate-800 line-clamp-2">
                      {text(download.title)}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">
                      {text(download.category)}
                    </div>
                    <Download className="h-4 w-4 text-red-600 mt-2" />
                  </a>
                ))}
              </div>
            )}
            </div>
          </div>
        </section>

        {/* Why Use This Portal */}
        <section id="benefits" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md">
            <SectionHeader title="Why Use This Portal?" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {[
                {
                  icon: CreditCard,
                  title: "Online Payment",
                  desc: "Pay bills securely from anywhere",
                },
                {
                  icon: Clock3,
                  title: "24/7 Access",
                  desc: "Access services anytime, anywhere",
                },
                {
                  icon: BarChart3,
                  title: "Accurate Billing",
                  desc: "Get accurate and transparent bills",
                },
                {
                  icon: Info,
                  title: "Transparent Info",
                  desc: "Clear information and updates",
                },
                {
                  icon: Zap,
                  title: "Digital Meter Reading",
                  desc: "Automated and accurate readings",
                },
                {
                  icon: ShieldCheck,
                  title: "Efficient Management",
                  desc: "Better service through digital management",
                },
              ].map((benefit, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center text-center p-4 rounded-lg bg-gradient-to-br from-slate-50 to-blue-50 hover:shadow-md transition"
                >
                  <benefit.icon className="h-8 w-8 text-[var(--portal-primary)] mb-2" />
                  <div className="text-[13px] font-bold text-slate-800">
                    {benefit.title}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">
                    {benefit.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Online Payment Options */}
        <section id="payments" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md">
            <SectionHeader title="Online Payment Options" />
            <p className="text-[14px] text-slate-600 mb-6">
              Pay your water bills securely through trusted payment providers
            </p>
            {providers.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">
                No payment providers available at this time.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {providers.map((provider) => (
                  <PaymentProvider
                    key={String(provider.id ?? provider.provider)}
                    provider={provider}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Contact Info */}
        <section id="contact" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-gradient-to-r from-[var(--portal-primary)] to-blue-700 p-8 shadow-md text-white">
            <div className="flex items-center justify-center gap-3 text-center text-[15px] font-semibold">
              <Info className="h-6 w-6 shrink-0" /> For any queries, contact us
              at{" "}
              <span className="font-bold">
                {text(org.phone, contactNumbers[0])}
              </span>{" "}
              or email{" "}
              <span className="font-bold underline">
                {text(org.email, emails[0])}
              </span>
              . We are here to help you.
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-[var(--portal-primary)] text-white mt-12">
        <div
          className={`${shell} grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-5`}
        >
          <div>
            <h3 className="mb-3 text-[15px] font-extrabold">
              About {text(org.short_name, "SWMS")}
            </h3>
            <p className="text-[12px] leading-relaxed text-white/80">
              {text(
                bundle.footer.footer_description,
                text(
                  org.description,
                  "Providing clean, safe and continuous water supply services through a digital public service platform.",
                ),
              )}
            </p>
            <p className="mt-3 text-[12px] font-semibold">
              📍 {text(org.website)}
            </p>
          </div>
          <div className="lg:border-l lg:border-white/20 lg:pl-6">
            <h3 className="mb-3 text-[15px] font-extrabold">Quick Links</h3>
            <ul className="space-y-2 text-[12px]">
              {list(bundle.footer.quick_links)
                .slice(0, 4)
                .map((item) => (
                  <li key={item} className="text-white/80 hover:text-white">
                    › {item}
                  </li>
                ))}
            </ul>
          </div>
          <div className="lg:border-l lg:border-white/20 lg:pl-6">
            <h3 className="mb-3 text-[15px] font-extrabold">Useful Links</h3>
            <ul className="space-y-2 text-[12px]">
              {list(bundle.footer.useful_links)
                .slice(0, 4)
                .map((item) => (
                  <li key={item} className="text-white/80 hover:text-white">
                    › {item}
                  </li>
                ))}
            </ul>
          </div>
          <div className="lg:border-l lg:border-white/20 lg:pl-6">
            <h3 className="mb-3 text-[15px] font-extrabold">Contact Us</h3>
            <div className="space-y-2 text-[12px]">
              <div className="flex items-start gap-2">
                <Building2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{text(org.name)}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{text(org.address, locations[0])}</span>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Phone: {text(org.phone, contactNumbers[0])}</span>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Email: {text(org.email, emails[0])}</span>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              {["f", "t", "in", "yt"].map((icon) => (
                <div
                  key={icon}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-[12px] font-bold hover:bg-white/30 transition cursor-pointer"
                >
                  {icon}
                </div>
              ))}
            </div>
          </div>
          <div className="lg:border-l lg:border-white/20 lg:pl-6">
            <h3 className="mb-3 text-[15px] font-extrabold">Our Location</h3>
            {mapEmbedUrl(bundle.contact.google_map) ? (
              <div className="overflow-hidden rounded-lg border-2 border-white/20">
                <iframe
                  src={mapEmbedUrl(bundle.contact.google_map)!}
                  width="100%"
                  height="160"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            ) : (
              <p className="text-[12px] text-white/60">Map location not set.</p>
            )}
          </div>
        </div>
        <div className="border-t border-white/20">
          <div
            className={`${shell} flex flex-wrap items-center justify-between gap-3 py-4 text-[11px]`}
          >
            <p className="text-white/70">
              {text(
                bundle.footer.copyright_text,
                "© 2025 Soveryx Tech Pvt. Ltd. All Rights Reserved.",
              )}
            </p>
            <p className="text-white/70">
              {text(
                bundle.footer.developer_credit,
                "Designed & Developed by SWMS Team",
              )}
            </p>
            <div className="flex items-center gap-2 text-white/70">
              <Droplet className="h-4 w-4" />
              <ShieldCheck className="h-4 w-4" />
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
