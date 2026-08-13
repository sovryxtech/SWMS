import { useEffect, useState, useCallback } from "react";
import {
  BarChart3, Building2, CheckCircle2, ChevronDown, ChevronRight,
  Droplet, Globe, KeyRound, Layers, LockKeyhole, Mail, MapPin,
  Menu, MessageCircle, Phone, Radar, ShieldCheck, Star, Users,
  X, Zap, FileText, CreditCard, Bell, PieChart, Eye, ArrowRight,
  Check, PhoneCall, Settings, Database, Cloud, Headphones,
  Shield, Cpu, TrendingUp,
} from "lucide-react";
import api from "@/services/api";
import { endpoints } from "@/services/endpoints";

/* ── Types ───────────────────────────────────────────────────── */

interface LandingData {
  settings: Record<string, any>;
  testimonials: any[];
  faqs: any[];
  sections: Record<string, any>;
  plans: any[];
  stats: Record<string, any>;
}

/* ── Defaults ────────────────────────────────────────────────── */

const defaults: LandingData = {
  settings: {
    company_name: "Soveryx Tech Pvt. Ltd.",
    product_name: "SWMS",
    tagline: "Smart Water Management System",
    primary_color: "#2563eb",
    secondary_color: "#0ea5e9",
    hero_badge: "SMART WATER MANAGEMENT",
    hero_title: "Digitize Your Water Utility. Manage Everything in One Platform.",
    hero_description:
      "Simplify consumer management, meter readings, billing, payments and water supply operations with a powerful cloud-based platform built for modern water utilities.",
    hero_cta_text: "Request a Demo",
    hero_cta_url: "/super-admin/login",
    hero_secondary_cta_text: "Explore Features",
    hero_secondary_cta_url: "#features",
    announcement_bar_enabled: true,
    announcement_bar_text: "Modernize your water utility operations with SWMS — Request a free demo today.",
    announcement_bar_cta: "Learn More",
    announcement_bar_link: "#features",
    footer_copyright: "© 2026 Soveryx Tech Pvt. Ltd. All rights reserved.",
    footer_description:
      "A complete digital platform for modern water supply management. Helping water utilities serve their communities better.",
    contact_email: "info@soveryxtech.com",
    contact_phone: "+977-1-4567890",
    contact_address: "Kathmandu, Nepal",
    social_facebook: "",
    social_instagram: "",
    social_linkedin: "",
    social_youtube: "",
    seo_title: "SWMS — Smart Water Management System | SaaS Platform",
    seo_description:
      "A complete cloud-based platform for water supply management, billing, meter reading, and consumer services.",
  },
  testimonials: [],
  faqs: [
    { question: "What is SWMS?", answer: "SWMS (Smart Water Management System) is a complete cloud-based SaaS platform that helps water supply organizations digitally manage consumers, meters, readings, billing, payments, complaints, and all water utility operations." },
    { question: "Who can use SWMS?", answer: "SWMS is designed for municipalities, water supply offices, drinking water organizations, utility providers, local governments, and any water management organization looking to digitize their operations." },
    { question: "Is SWMS cloud-based?", answer: "Yes. SWMS is a fully cloud-based SaaS platform. There is no software to install. You can access it from any device with a web browser." },
    { question: "Can multiple offices use the platform?", answer: "Yes. SWMS is a multi-tenant platform. Each water office gets its own isolated workspace while sharing the same reliable infrastructure." },
    { question: "Does SWMS support meter reading?", answer: "Yes. SWMS supports manual and smart meter reading with offline sync capabilities for field readers." },
    { question: "How can we request a demo?", answer: "You can request a demo by clicking the 'Request a Demo' button on this page or by contacting our team at info@soveryxtech.com." },
  ],
  plans: [],
  stats: {
    consumers_managed: 500,
    water_offices: 10,
    meters_tracked: 1000,
    platform_reliability: "99.9%",
  },
};

/* ── Helpers ─────────────────────────────────────────────────── */

function s(settings: Record<string, any>, key: string, fallback = "") {
  return settings?.[key] ?? fallback;
}

/* ── Static Data ─────────────────────────────────────────────── */

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Solutions", href: "#solutions" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const FEATURES = [
  { icon: Users, title: "Consumer Management", desc: "Manage consumer profiles, connections, accounts and lifecycle tracking." },
  { icon: Gauge, title: "Meter Management", desc: "Track meters, installations, status changes and maintenance across your network." },
  { icon: Radar, title: "Meter Reading", desc: "Record and monitor meter readings efficiently with manual and smart support." },
  { icon: FileText, title: "Smart Billing", desc: "Generate accurate bills automatically with configurable tariff rules." },
  { icon: CreditCard, title: "Payment Management", desc: "Track payments, balances and multiple payment methods including digital wallets." },
  { icon: MessageCircle, title: "Complaint Management", desc: "Manage and resolve consumer complaints with assignment and resolution tracking." },
  { icon: PieChart, title: "Reports & Analytics", desc: "Get operational and financial insights with comprehensive reporting tools." },
  { icon: MapPin, title: "GIS Network", desc: "Visualize water infrastructure and network information on interactive maps." },
  { icon: Bell, title: "Notifications", desc: "Keep consumers and staff informed with automated multi-channel notifications." },
  { icon: ShieldCheck, title: "Role-Based Access", desc: "Secure access based on user roles with granular permissions and audit logging." },
];

const SOLUTIONS = [
  { icon: Building2, title: "Municipalities", desc: "Digitize water utility operations for your municipality with a complete management platform." },
  { icon: Droplet, title: "Water Supply Offices", desc: "Streamline consumer management, billing, and revenue collection for water supply offices." },
  { icon: Layers, title: "Drinking Water Orgs", desc: "Manage drinking water distribution, quality monitoring, and consumer services efficiently." },
  { icon: Zap, title: "Utility Providers", desc: "Modernize utility operations with cloud-based tools for billing, payments, and reporting." },
  { icon: Globe, title: "Local Governments", desc: "Enable digital water governance with transparent billing and consumer service management." },
];

const STEPS = [
  { num: "01", title: "Set Up Your Organization", desc: "Create your account, configure your organization profile, and customize settings." },
  { num: "02", title: "Add Consumers & Meters", desc: "Import or add consumer records and register water meters for each connection." },
  { num: "03", title: "Record Readings & Bills", desc: "Record meter readings and let SWMS generate accurate bills automatically." },
  { num: "04", title: "Track Payments & Reports", desc: "Monitor payments, track outstanding balances, and generate comprehensive reports." },
];

const WHY_CHOOSE = [
  { icon: Cloud, title: "Cloud-Based", desc: "Access anywhere, anytime from any device." },
  { icon: Shield, title: "Secure & Reliable", desc: "Enterprise-grade security and data protection." },
  { icon: Cpu, title: "Easy to Use", desc: "Simple and intuitive workflows for all users." },
  { icon: TrendingUp, title: "Scalable", desc: "Grows with your organization's needs." },
  { icon: PhoneCall, title: "Cost Effective", desc: "Reduce operational overhead significantly." },
];

/* ── Component ───────────────────────────────────────────────── */

export default function SaasLandingPage() {
  const [data, setData] = useState<LandingData>(defaults);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  const load = useCallback(async () => {
    try {
      const { data: res } = await api.get(endpoints.globalWebsite.public);
      if (res?.data) setData((prev) => ({ ...prev, ...res.data }));
    } catch {
      /* use defaults */
    }
  }, []);

  useEffect(() => {
    load();
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [load]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const st = data.settings;
  const primary = st.primary_color || "#2563eb";
  const secondary = st.secondary_color || "#0ea5e9";
  const stats = data.stats;

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      {/* ── SEO ─────────────────────────────────────────────── */}
      <title>{s(st, "seo_title", "SWMS — Smart Water Management System")}</title>
      <meta name="description" content={s(st, "seo_description")} />
      <meta name="keywords" content={s(st, "seo_keywords")} />

      {/* ── Announcement Bar ───────────────────────────────── */}
      {st.announcement_bar_enabled && (
        <div className="relative z-50 bg-[#0c1a2e] text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-center text-[13px]">
            <span className="text-slate-300">{s(st, "announcement_bar_text")}</span>
            {st.announcement_bar_cta && (
              <a
                href={s(st, "announcement_bar_link", "#features")}
                className="ml-1 inline-flex items-center gap-1 font-semibold transition hover:opacity-80"
                style={{ color: secondary }}
              >
                {st.announcement_bar_cta}
                <ArrowRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* ── Navbar ─────────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-slate-200/80 bg-white/90 shadow-[0_1px_3px_rgba(0,0,0,0.06)] backdrop-blur-xl"
            : "bg-white"
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-3.5 lg:px-8">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: primary }}
            >
              <Droplet className="h-5 w-5 text-white" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[17px] font-bold tracking-tight text-slate-900">
                {s(st, "product_name", "SWMS")}
              </span>
              <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">
                {s(st, "tagline", "Smart Water Management")}
              </span>
            </div>
          </a>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <a
              href="#contact"
              className="rounded-lg px-4 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Login
            </a>
            <a
              href={s(st, "hero_cta_url", "#contact")}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:shadow-md"
              style={{ backgroundColor: primary }}
            >
              Request Demo
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="fixed inset-0 top-[57px] z-50 bg-white lg:hidden">
            <div className="mx-auto max-w-[1280px] px-5 py-6">
              <nav className="space-y-1">
                {NAV_LINKS.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
              <div className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Login
                </a>
                <a
                  href={s(st, "hero_cta_url", "#contact")}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg py-3 text-center text-sm font-semibold text-white shadow-sm"
                  style={{ backgroundColor: primary }}
                >
                  Request Demo
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white">
        {/* Subtle grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(${primary} 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative mx-auto max-w-[1280px] px-5 pt-16 pb-20 sm:pt-20 sm:pb-24 lg:px-8 lg:pt-24 lg:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            {/* Left content */}
            <div>
              <div
                className="mb-5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: `${primary}08`,
                  borderColor: `${primary}20`,
                  color: primary,
                }}
              >
                <Zap className="h-3 w-3" />
                {s(st, "hero_badge", "SMART WATER MANAGEMENT")}
              </div>

              <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem]">
                {s(st, "hero_title", "Digitize Your Water Utility. Manage Everything in One Platform.")}
              </h1>

              <p className="mt-5 max-w-lg text-[1.05rem] leading-relaxed text-slate-500">
                {s(st, "hero_description")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={s(st, "hero_cta_url", "#contact")}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:shadow-xl hover:shadow-blue-600/30"
                  style={{ backgroundColor: primary }}
                >
                  {s(st, "hero_cta_text", "Request a Demo")}
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={s(st, "hero_secondary_cta_url", "#features")}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  {s(st, "hero_secondary_cta_text", "Explore Features")}
                </a>
              </div>

              <p className="mt-7 flex items-center gap-2 text-sm text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Trusted by modern water supply organizations
              </p>
            </div>

            {/* Right — Dashboard Preview */}
            <div className="relative hidden lg:block">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-blue-500/5 to-cyan-500/5" />
              <div className="relative rounded-2xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-200/60">
                {/* Window chrome */}
                <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                  <div className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <div className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <div className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <span className="ml-2 text-[11px] font-medium text-slate-400">SWMS Dashboard</span>
                </div>

                <div className="p-5">
                  {/* Mini nav rail + content */}
                  <div className="flex gap-4">
                    {/* Side rail */}
                    <div className="hidden w-10 shrink-0 space-y-2.5 rounded-lg bg-slate-50 p-2 xl:block">
                      {[
                        { c: primary, active: true },
                        { c: "#94a3b8" },
                        { c: "#94a3b8" },
                        { c: "#94a3b8" },
                        { c: "#94a3b8" },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className={`mx-auto h-6 w-6 rounded-md ${item.active ? "shadow-sm" : ""}`}
                          style={{ backgroundColor: item.active ? `${primary}15` : "transparent" }}
                        >
                          <div
                            className="mx-auto mt-1.5 h-3 w-3 rounded"
                            style={{ backgroundColor: item.c, opacity: item.active ? 1 : 0.3 }}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Main content */}
                    <div className="flex-1 space-y-4">
                      {/* Stat cards */}
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { label: "Total Consumers", value: "25,842", bg: `${primary}08`, text: primary },
                          { label: "Active Meters", value: "18,291", bg: "#ecfdf5", text: "#059669" },
                          { label: "Revenue (Monthly)", value: "NPR 4.2M", bg: "#f5f3ff", text: "#7c3aed" },
                        ].map((c) => (
                          <div key={c.label} className="rounded-lg p-3" style={{ backgroundColor: c.bg }}>
                            <p className="text-[9px] font-medium" style={{ color: c.text, opacity: 0.7 }}>
                              {c.label}
                            </p>
                            <p className="mt-1 text-sm font-bold" style={{ color: c.text }}>
                              {c.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Charts row */}
                      <div className="grid grid-cols-5 gap-2.5">
                        {/* Bar chart */}
                        <div className="col-span-3 rounded-lg border border-slate-100 p-3">
                          <p className="text-[10px] font-semibold text-slate-500">Revenue Trend</p>
                          <div className="mt-2 flex items-end gap-[5px]">
                            {[35, 48, 40, 62, 55, 72, 65, 82, 78, 90, 85, 95].map((h, i) => (
                              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                                <div
                                  className="w-full rounded-sm transition-all"
                                  style={{
                                    height: `${h * 0.38}px`,
                                    backgroundColor: i === 11 ? primary : `${primary}30`,
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                          <div className="mt-1.5 flex justify-between text-[8px] text-slate-400">
                            <span>Jan</span>
                            <span>Dec</span>
                          </div>
                        </div>

                        {/* Donut / efficiency */}
                        <div className="col-span-2 rounded-lg border border-slate-100 p-3">
                          <p className="text-[10px] font-semibold text-slate-500">Collection</p>
                          <div className="mt-3 flex flex-col items-center">
                            <div className="relative h-16 w-16">
                              <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                                <circle cx="18" cy="18" r="14" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                                <circle
                                  cx="18" cy="18" r="14" fill="none"
                                  stroke="#10b981" strokeWidth="4"
                                  strokeDasharray="87.96" strokeDashoffset="3.34"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-sm font-bold text-emerald-600">96%</span>
                              </div>
                            </div>
                            <p className="mt-2 text-[9px] font-medium text-slate-500">Efficiency Rate</p>
                          </div>
                        </div>
                      </div>

                      {/* Recent activity row */}
                      <div className="rounded-lg border border-slate-100 p-3">
                        <p className="text-[10px] font-semibold text-slate-500">Recent Activity</p>
                        <div className="mt-2 space-y-1.5">
                          {[
                            { text: "New consumer registered", time: "2m ago", color: "bg-blue-500" },
                            { text: "Payment received — NPR 3,500", time: "15m ago", color: "bg-emerald-500" },
                            { text: "Meter reading synced", time: "1h ago", color: "bg-amber-500" },
                          ].map((a, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <div className={`h-1.5 w-1.5 shrink-0 rounded-full ${a.color}`} />
                              <span className="truncate text-[10px] text-slate-600">{a.text}</span>
                              <span className="ml-auto shrink-0 text-[9px] text-slate-400">{a.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────── */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-6 px-5 py-10 sm:py-12 lg:grid-cols-4 lg:px-8">
          {[
            { value: `${stats.consumers_managed.toLocaleString()}+`, label: "Consumers Managed" },
            { value: `${stats.water_offices}+`, label: "Water Offices" },
            { value: `${stats.meters_tracked.toLocaleString()}+`, label: "Meters Tracked" },
            { value: stats.platform_reliability, label: "Platform Reliability" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{item.value}</p>
              <p className="mt-1 text-[13px] text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section id="features" className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              Features
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl lg:text-[2.5rem] lg:leading-tight">
              Everything you need to manage water operations
            </h2>
            <p className="mt-3.5 text-[15px] text-slate-500">
              A comprehensive platform covering every aspect of modern water utility management.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group rounded-xl border border-slate-200/80 bg-white p-5 transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100/80"
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${primary}0A` }}
                >
                  <f.icon className="h-[18px] w-[18px]" style={{ color: primary }} />
                </div>
                <h3 className="mt-3.5 text-[15px] font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────── */}
      <section id="how-it-works" className="bg-slate-50 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              How It Works
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl lg:text-[2.5rem] lg:leading-tight">
              Get started in four simple steps
            </h2>
          </div>

          {/* Desktop connected steps */}
          <div className="relative mt-14 hidden lg:block">
            {/* Connector line */}
            <div className="absolute left-0 right-0 top-7 h-px" style={{ backgroundColor: `${primary}20` }} />

            <div className="grid grid-cols-4 gap-8">
              {STEPS.map((step) => (
                <div key={step.num} className="relative text-center">
                  <div
                    className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full text-base font-bold text-white shadow-lg"
                    style={{ backgroundColor: primary, boxShadow: `0 4px 14px ${primary}40` }}
                  >
                    {step.num}
                  </div>
                  <h3 className="mt-5 text-[15px] font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile stacked steps */}
          <div className="mt-12 space-y-6 lg:hidden">
            {STEPS.map((step) => (
              <div key={step.num} className="flex items-start gap-4">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: primary }}
                >
                  {step.num}
                </div>
                <div className="pt-1.5">
                  <h3 className="text-[15px] font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solutions ──────────────────────────────────────── */}
      <section id="solutions" className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              Solutions
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl lg:text-[2.5rem] lg:leading-tight">
              Built for every type of water organization
            </h2>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
            {SOLUTIONS.map((sol) => (
              <div
                key={sol.title}
                className="group rounded-xl border border-slate-200/80 bg-white p-5 text-center transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100/80"
              >
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl transition group-hover:scale-110"
                  style={{ backgroundColor: `${primary}0A` }}
                >
                  <sol.icon className="h-6 w-6" style={{ color: primary }} />
                </div>
                <h3 className="mt-3.5 text-[15px] font-semibold text-slate-900">{sol.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">{sol.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────── */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div
            className="relative overflow-hidden rounded-2xl px-8 py-14 text-center sm:px-14"
            style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
          >
            {/* Subtle pattern overlay */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage: "radial-gradient(white 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative">
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Ready to modernize your water management?
              </h2>
              <p className="mx-auto mt-3.5 max-w-lg text-[15px] text-white/80">
                Join modern water utilities using SWMS to manage operations more efficiently.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold shadow-lg transition hover:bg-slate-50"
                  style={{ color: primary }}
                >
                  Request a Demo
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────── */}
      <section id="pricing" className="bg-slate-50 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              Pricing
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl lg:text-[2.5rem] lg:leading-tight">
              Simple, transparent pricing
            </h2>
            <p className="mt-3.5 text-[15px] text-slate-500">
              Choose the plan that fits your organization. All plans include core features.
            </p>

            {/* Billing toggle */}
            <div className="mt-6 inline-flex items-center gap-1 rounded-full bg-slate-200/60 p-1">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                  billing === "monthly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                  billing === "yearly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Yearly <span className="ml-1 text-[11px] font-semibold text-emerald-600">Save 10%</span>
              </button>
            </div>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {(data.plans.length > 0 ? data.plans : defaults.plans.length > 0 ? defaults.plans : [
              { name: "Starter", code: "STARTER", price_monthly: 1500, price_yearly: 16200, max_consumers: 1000, max_users: 5, features: ["Up to 1,000 consumers", "Up to 5 users", "Monthly billing", "Email support"] },
              { name: "Growth", code: "GROWTH", price_monthly: 3500, price_yearly: 37800, max_consumers: 5000, max_users: 15, features: ["Up to 5,000 consumers", "Up to 15 users", "Advanced reporting", "Priority support"] },
              { name: "Enterprise", code: "ENTERPRISE", price_monthly: 7500, price_yearly: 81000, max_consumers: null, max_users: null, features: ["Unlimited consumers", "Unlimited users", "Custom integrations", "Dedicated support"] },
            ]).map((plan: any, i: number) => {
              const isPopular = i === 1;
              const price = billing === "monthly" ? plan.price_monthly : plan.price_yearly;
              const period = billing === "monthly" ? "/month" : "/year";
              const features = Array.isArray(plan.features) ? plan.features : [];

              return (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl border-2 p-6 transition sm:p-8 ${
                    isPopular
                      ? "border-transparent bg-[#0c1a2e] text-white shadow-xl shadow-slate-900/10"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-3 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                      Most Popular
                    </div>
                  )}
                  <h3 className={`text-lg font-bold ${isPopular ? "text-white" : "text-slate-900"}`}>
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className={`text-3xl font-bold sm:text-4xl ${isPopular ? "text-white" : "text-slate-900"}`}>
                      NPR {price?.toLocaleString()}
                    </span>
                    <span className={`text-[13px] ${isPopular ? "text-slate-400" : "text-slate-500"}`}>{period}</span>
                  </div>
                  {plan.max_consumers && (
                    <p className={`mt-2 text-[13px] ${isPopular ? "text-slate-400" : "text-slate-500"}`}>
                      Up to {plan.max_consumers.toLocaleString()} consumers
                    </p>
                  )}
                  <ul className="mt-6 space-y-2.5">
                    {features.map((f: string) => (
                      <li key={f} className="flex items-start gap-2.5 text-[13px]">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${isPopular ? "text-emerald-400" : "text-emerald-500"}`} />
                        <span className={isPopular ? "text-slate-300" : "text-slate-600"}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#contact"
                    className={`mt-8 block rounded-xl py-3 text-center text-[13px] font-semibold transition ${
                      isPopular
                        ? "bg-white text-slate-900 hover:bg-slate-100"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    Get Started
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Why Choose SWMS ────────────────────────────────── */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              Why Choose SWMS
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
              The platform water utilities trust
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {WHY_CHOOSE.map((item) => (
              <div key={item.title} className="rounded-xl border border-slate-200/80 bg-white p-4 text-center sm:p-5">
                <div
                  className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${primary}0A` }}
                >
                  <item.icon className="h-5 w-5" style={{ color: primary }} />
                </div>
                <h4 className="mt-3 text-[13px] font-semibold text-slate-900">{item.title}</h4>
                <p className="mt-1 text-[12px] text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────── */}
      {data.testimonials.length > 0 && (
        <section className="bg-slate-50 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
                Testimonials
              </p>
              <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
                Trusted by water professionals
              </h2>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.map((t: any) => (
                <div key={t.id} className="rounded-xl bg-white p-6 shadow-sm">
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3.5 text-[13px] leading-relaxed text-slate-600">{t.testimonial}</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold text-white"
                      style={{ backgroundColor: primary }}
                    >
                      {t.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-slate-900">{t.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {t.designation}{t.organization_name ? `, ${t.organization_name}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ────────────────────────────────────────────── */}
      <section id="faq" className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              FAQ
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {data.faqs.map((faq: any, i: number) => (
              <div key={i}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-slate-50/50 sm:px-6"
                >
                  <span className="pr-4 text-[13px] font-semibold text-slate-900 sm:text-sm">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    openFaq === i ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="px-5 pb-4 text-[13px] leading-relaxed text-slate-500 sm:px-6">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ────────────────────────────────────────── */}
      <section id="contact" className="bg-slate-50 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px] px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: primary }}>
              Contact
            </p>
            <h2 className="mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
              Get in touch
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Mail, label: "Email", value: s(st, "contact_email", "info@soveryxtech.com"), href: `mailto:${s(st, "contact_email")}` },
              { icon: Phone, label: "Phone", value: s(st, "contact_phone", "+977-1-4567890"), href: `tel:${s(st, "contact_phone")}` },
              { icon: MapPin, label: "Address", value: s(st, "contact_address", "Kathmandu, Nepal"), href: "#" },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                className="flex flex-col items-center rounded-xl bg-white p-6 text-center shadow-sm transition hover:shadow-md sm:p-8"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${primary}0A` }}
                >
                  <c.icon className="h-5 w-5" style={{ color: primary }} />
                </div>
                <p className="mt-3.5 text-[12px] font-medium text-slate-400">{c.label}</p>
                <p className="mt-0.5 text-[13px] font-semibold text-slate-900">{c.value}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-[#0c1a2e]">
        <div className="mx-auto max-w-[1280px] px-5 py-12 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {/* Brand */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                  <Droplet className="h-4 w-4 text-white" />
                </div>
                <span className="text-lg font-bold text-white">{s(st, "product_name", "SWMS")}</span>
              </div>
              <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-slate-400">
                {s(st, "footer_description")}
              </p>
              {/* Social */}
              <div className="mt-4 flex items-center gap-3">
                {[
                  { key: "social_facebook", label: "Facebook" },
                  { key: "social_instagram", label: "Instagram" },
                  { key: "social_linkedin", label: "LinkedIn" },
                  { key: "social_youtube", label: "YouTube" },
                ]
                  .filter((s) => st[s.key])
                  .map((s) => (
                    <a
                      key={s.key}
                      href={st[s.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[12px] text-slate-500 transition hover:text-white"
                    >
                      {s.label}
                    </a>
                  ))}
              </div>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-[13px] font-semibold text-white">Product</h4>
              <ul className="mt-3 space-y-2">
                {["Features", "Solutions", "Pricing", "How It Works", "FAQ"].map((l) => (
                  <li key={l}>
                    <a
                      href={`#${l.toLowerCase().replace(/ /g, "-")}`}
                      className="text-[13px] text-slate-400 transition hover:text-white"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-[13px] font-semibold text-white">Company</h4>
              <ul className="mt-3 space-y-2">
                {["About", "Contact", "Request Demo", "Privacy Policy", "Terms"].map((l) => (
                  <li key={l}>
                    <a href="#contact" className="text-[13px] text-slate-400 transition hover:text-white">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-[13px] font-semibold text-white">Resources</h4>
              <ul className="mt-3 space-y-2">
                {["Documentation", "Support", "Blog", "Updates", "Guides"].map((l) => (
                  <li key={l}>
                    <a href="#" className="text-[13px] text-slate-400 transition hover:text-white">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
            <p className="text-[12px] text-slate-500">
              {s(st, "footer_copyright", "© 2026 Soveryx Tech Pvt. Ltd. All rights reserved.")}
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-[12px] text-slate-500 transition hover:text-white">Privacy</a>
              <a href="#" className="text-[12px] text-slate-500 transition hover:text-white">Terms</a>
              <a href="#" className="text-[12px] text-slate-500 transition hover:text-white">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ── Custom Gauge Icon (not in lucide) ───────────────────────── */

function Gauge(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}
