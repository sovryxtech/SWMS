import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useT, type TranslationKeys } from "@/i18n";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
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

import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import heroImage from "@/assets/hero.png";
import {
  getPublicPortalBundle,
  type PortalBundle,
  type PortalRecord,
} from "@/services/portalManagement";
import { useQuery } from "@/hooks/useQuery";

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
  eSewa: "https://upload.wikimedia.org/wikipedia/commons/f/ff/Esewa_logo.webp",
  Khalti: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBAxpsECJu_o2_ejAwCFXKbm8VtMkqKaHPwsO7RWmSYw&s=10",
  FonePay: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoM9dT1GpXXAoZ88BMmGzWSPTwWFaS8WOyXnheJBJp&s",
  ConnectIPS: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVaGdi33pq16rXnZAOY961V8e3npium9fHILLEvP-sqw&s=10",
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

const SERVICE_NAME_KEY: Record<string, TranslationKeys> = {
  'Bill Inquiry': 'billInquiry',
  'Online Payment': 'onlinePayment',
  'Complaint Registration': 'complaintRegistration',
  'Track Complaint': 'trackComplaint',
  'Downloads': 'downloads',
  'Water Schedule': 'waterSchedule',
};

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
    <div className="rounded-lg border border-slate-200 bg-white p-6 text-center shadow-md hover:shadow-lg transition">
      {logo ? (
        <img src={logo} alt={name} className="h-14 mb-4 mx-auto object-contain" />
      ) : (
        <div
          className={`${color} h-14 w-14 rounded-lg mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl`}
        >
          {name.slice(0, 1)}
        </div>
      )}
      <h4 className="text-[15px] font-bold mb-3">{name}</h4>
      <ul className="text-[13px] space-y-1.5 text-slate-600 mb-4">
        <li>✓ Instant Payment</li>
        <li>✓ Secure & Reliable</li>
        <li>✓ Available 24/7</li>
      </ul>
      <Link
        to="/consumer/login"
        className={`${color} block w-full py-3 rounded text-white text-[14px] font-bold hover:opacity-90 transition`}
      >
        Pay with {name}
      </Link>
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
  const t = useT() as any;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const firstMeta = useRef(false);

  const NAV_ITEMS = [
    { label: t('navHome'), section: "home" },
    { label: t('navServices'), section: "services" },
    { label: t('navNotices'), section: "notices" },
    { label: t('navWaterSchedule'), section: "schedule" },
    { label: t('navPayments'), section: "payments" },
    { label: t('navDownloads'), section: "downloads" },
    { label: t('navContact'), section: "contact" },
  ];

  const TOP_BAR_LINKS = [
    { label: t('topBarLatestNotices'), section: "notices" },
    { label: t('navDownloads'), section: "downloads" },
    { label: t('navWaterSchedule'), section: "schedule" },
    { label: t('navContact'), section: "contact" },
  ];

  const { data: bundle, loading } = useQuery<PortalBundle>({
    key: "portal-bundle",
    fetcher: getPublicPortalBundle,
    ttl: 300_000,
  });

  useEffect(() => {
    if (!bundle || firstMeta.current) return;
    firstMeta.current = true;
    const seo = bundle.seo;
    const org = bundle.organization;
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
  }, [bundle]);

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
          className={`${shell} flex min-h-10 flex-wrap items-center justify-between gap-6 py-2 text-[13px]`}
        >
          <div className="flex flex-wrap items-center justify-center gap-6 flex-1">
            {TOP_BAR_LINKS.map(({ label, section }) => (
              <button
                key={label}
                onClick={() => scrollTo(section)}
                className="cursor-pointer hover:underline font-medium"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <LanguageToggle />
          </div>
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
              className="h-[64px] w-[64px] object-contain"
            />
            <div>
              <h1 className="max-w-[520px] text-[20px] sm:text-[28px] font-extrabold leading-[1.1] text-[var(--portal-primary)]">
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
            <LockKeyhole className="h-5 w-5" /> {t('loginBtn')}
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
          <section className="relative min-h-[300px] sm:min-h-[420px] lg:min-h-[520px] overflow-hidden">
            {/* Background Image */}
            <img
              src={text(home.hero_banner_image) || heroImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />


            <div
              className={`${shell} relative flex min-h-[300px] sm:min-h-[420px] lg:min-h-[520px] flex-col lg:flex-row items-center justify-between gap-8 py-8 sm:py-12`}
            >
              {/* Left Content */}
              <div className="max-w-[550px] z-10">
                <p className="text-[13px] sm:text-[16px] font-bold text-[var(--portal-primary)] uppercase tracking-wide">
                  {text(home.hero_subtitle, "Welcome to SWMS")}
                </p>
                <h2 className="mt-3 text-[28px] sm:text-[36px] lg:text-[48px] font-black leading-[1.1] text-[var(--portal-primary)]">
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
                      {Number(bundle.stats.total_consumers ?? 0).toLocaleString()}+
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      {t('consumersServed')}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      {Number(bundle.stats.active_connections ?? 0).toLocaleString()}+
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      {t('waterConnections')}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      {Number(bundle.stats.online_payments_pct ?? 0).toFixed(1)}%
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      {t('onlinePayments')}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[28px] font-black text-[var(--portal-primary)]">
                      {Number(bundle.stats.complaints_resolved_pct ?? 0).toFixed(1)}%
                    </div>
                    <div className="text-[12px] font-semibold text-slate-600 mt-1">
                      {t('complaintsResolved')}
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
            <SectionHeader title={t('quickServices')} />
            <p className="text-[14px] text-slate-600 mb-6">
              {t('quickServicesDesc')}
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {services.map((service) => {
                const Icon =
                  iconMap[text(service.icon, "Info") as keyof typeof iconMap] ??
                  Info;
                return (() => {
                  const url = linkTo(service.url);
                  const isHash = url.startsWith("#");
                  const content = (
                    <>
                      <Icon className="mb-3 h-[40px] w-[40px] text-[var(--portal-primary)]" />
                      <span className="text-[14px] font-bold leading-tight text-[#061a38]">
                        {t(SERVICE_NAME_KEY[text(service.service_name)] ?? text(service.service_name))}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-2">→</span>
                    </>
                  );
                  if (isHash) {
                    return (
                      <button
                        key={String(service.id ?? service.service_name)}
                        onClick={() => scrollTo(url.slice(1))}
                        className="flex h-[140px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-b from-white to-blue-50 p-4 text-center shadow-sm transition hover:border-[var(--portal-primary)] hover:shadow-md hover:bg-blue-100 cursor-pointer"
                      >
                        {content}
                      </button>
                    );
                  }
                  return (
                    <Link
                      key={String(service.id ?? service.service_name)}
                      to={url}
                      className="flex h-[140px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-b from-white to-blue-50 p-4 text-center shadow-sm transition hover:border-[var(--portal-primary)] hover:shadow-md hover:bg-blue-100"
                    >
                      {content}
                    </Link>
                  );
                })();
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
                title={t('importantNotices')}
                action={t('viewAllNotices')}
                linkTo="/notices"
              />
              <div className="min-h-[250px]">
              {notices.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-slate-500">
                  {t('noNoticesAvailable')}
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
                title={t('waterSupplySchedule')}
                action={t('viewFullSchedule')}
                linkTo="/water-schedule"
              />
              {schedules.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-slate-500">
                  {t('noSchedulesAvailable')}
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
                          {t('ongoing')}
                        </span>
                      )}
                      {idx > 0 && (
                        <span className="inline-block mt-2 px-2 py-1 bg-blue-500 text-white text-[10px] font-bold rounded">
                          {t('scheduled')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </section>

        {/* Downloads */}
        <section id="downloads" className="scroll-mt-[100px]">
          <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-md">
            <SectionHeader
              title={t('downloads')}
              action={t('viewAllDownloads')}
              linkTo="/downloads"
            />
            <div className="min-h-[180px]">
            {downloads.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">
                {t('noDownloadsAvailable')}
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
            <SectionHeader title={t('whyUsePortal')} />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {[
                {
                  icon: CreditCard,
                  title: t('benefitOnlinePayment'),
                  desc: t('benefitOnlinePaymentDesc'),
                },
                {
                  icon: Clock3,
                  title: t('benefit247Access'),
                  desc: t('benefit247Desc'),
                },
                {
                  icon: BarChart3,
                  title: t('benefitAccurateBilling'),
                  desc: t('benefitAccurateBillingDesc'),
                },
                {
                  icon: Info,
                  title: t('benefitTransparentInfo'),
                  desc: t('benefitTransparentInfoDesc'),
                },
                {
                  icon: Zap,
                  title: t('benefitDigitalMeter'),
                  desc: t('benefitDigitalMeterDesc'),
                },
                {
                  icon: ShieldCheck,
                  title: t('benefitEfficientMgmt'),
                  desc: t('benefitEfficientMgmtDesc'),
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
            <SectionHeader title={t('onlinePaymentOptions')} />
            <p className="text-[14px] text-slate-600 mb-6">
              {t('onlinePaymentSub')}
            </p>
            {providers.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-slate-500">
                {t('noPaymentProviders')}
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
            <div className="flex flex-wrap items-center justify-center gap-3 text-center text-[13px] sm:text-[15px] font-semibold">
              <Info className="h-6 w-6 shrink-0" /> {t('forAnyQueries')}{" "}
              <span className="font-bold">
                {text(org.phone, contactNumbers[0])}
              </span>{" "}
              {t('orEmail')}{" "}
              <span className="font-bold underline">
                {text(org.email, emails[0])}
              </span>
              . {t('weAreHereToHelp')}
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-[var(--portal-primary)] text-white mt-12">
        <div
          className={`${shell} grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_2fr]`}
        >
          <div>
            <h3 className="mb-3 text-[15px] font-extrabold">
              {t('aboutShortName')} {text(org.short_name, "SWMS")}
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
            <h3 className="mb-3 text-[15px] font-extrabold">{t('quickLinks')}</h3>
            <ul className="space-y-2 text-[12px]">
              {list(bundle.footer.quick_links)
                .slice(0, 4)
                .map((item, i) => (
                  <li key={i} className="text-white/80 hover:text-white">
                    › {item}
                  </li>
                ))}
            </ul>
          </div>
          <div className="lg:border-l lg:border-white/20 lg:pl-6">
            <h3 className="mb-3 text-[15px] font-extrabold">{t('usefulLinks')}</h3>
            <ul className="space-y-2 text-[12px]">
              {list(bundle.footer.useful_links)
                .slice(0, 4)
                .map((item, i) => (
                  <li key={i} className="text-white/80 hover:text-white">
                    › {item}
                  </li>
                ))}
            </ul>
          </div>
          <div className="lg:border-l lg:border-white/20 lg:pl-6">
            <h3 className="mb-3 text-[15px] font-extrabold">{t('contactUsFooter')}</h3>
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
                <span>{t('phoneLbl') || 'Phone'}: {text(org.phone, contactNumbers[0])}</span>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{t('emailLbl') || 'Email'}: {text(org.email, emails[0])}</span>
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
            <h3 className="mb-3 text-[15px] font-extrabold">{t('ourLocation')}</h3>
            {mapEmbedUrl(bundle.contact.google_map) ? (
              <div className="w-full">
                <iframe
                  src={mapEmbedUrl(bundle.contact.google_map)!}
                  width="100%"
                  height="200"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            ) : (
              <p className="text-[12px] text-white/60">{t('mapLocationNotSet')}</p>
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
