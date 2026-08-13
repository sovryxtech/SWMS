import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3, Building2, CheckCircle2, ChevronDown, ChevronRight,
  Droplet, Globe, KeyRound, Layers, LockKeyhole, Mail, MapPin,
  Menu, MessageCircle, Phone, Radar, ShieldCheck, Star, Users,
  X, Zap, FileText, CreditCard, Bell, PieChart, Eye, ArrowRight,
  Check, PhoneCall, Settings, Database, Cloud, Headphones,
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

  const st = data.settings;
  const primary = st.primary_color || "#2563eb";
  const stats = data.stats;

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Solutions", href: "#solutions" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ];

  const features = [
    { icon: Users, title: "Consumer Management", desc: "Manage consumer profiles, connections, and accounts digitally with complete lifecycle tracking." },
    { icon: Gauge, title: "Meter Management", desc: "Track meters, installations, status changes, and maintenance across your entire network." },
    { icon: Radar, title: "Meter Reading", desc: "Record and monitor meter readings efficiently with manual and smart reading support." },
    { icon: FileText, title: "Smart Billing", desc: "Generate accurate bills automatically with configurable tariffs and tax calculations." },
    { icon: CreditCard, title: "Payment Management", desc: "Track payments, outstanding balances, and multiple payment methods including digital wallets." },
    { icon: MessageCircle, title: "Complaint Management", desc: "Manage and resolve consumer complaints with assignment tracking and resolution workflows." },
    { icon: PieChart, title: "Reports & Analytics", desc: "Get useful operational and financial insights with comprehensive reporting tools." },
    { icon: MapPin, title: "GIS Network", desc: "Visualize water infrastructure and network information on interactive maps." },
    { icon: Bell, title: "Notifications", desc: "Keep consumers and staff informed with automated notifications across multiple channels." },
    { icon: ShieldCheck, title: "Role-Based Access", desc: "Secure access based on user roles with granular permissions and audit logging." },
  ];

  const solutions = [
    { icon: Building2, title: "Municipalities", desc: "Digitize water utility operations for your municipality with a complete management platform." },
    { icon: Droplet, title: "Water Supply Offices", desc: "Streamline consumer management, billing, and revenue collection for water supply offices." },
    { icon: Layers, title: "Drinking Water Organizations", desc: "Manage drinking water distribution, quality monitoring, and consumer services efficiently." },
    { icon: Zap, title: "Utility Providers", desc: "Modernize utility operations with cloud-based tools for billing, payments, and reporting." },
    { icon: Globe, title: "Local Governments", desc: "Enable digital water governance with transparent billing and consumer service management." },
  ];

  const securityFeatures = [
    { icon: KeyRound, title: "Role-Based Access Control", desc: "Granular role-based permissions ensure users only access what they need." },
    { icon: LockKeyhole, title: "Secure Authentication", desc: "Token-based authentication with optional two-factor authentication." },
    { icon: ShieldCheck, title: "API Security", desc: "Secure API endpoints with token validation and input sanitization." },
    { icon: Database, title: "Tenant Isolation", desc: "Complete data isolation between organizations ensures privacy and security." },
    { icon: Settings, title: "Data Validation", desc: "Server-side validation on all inputs prevents injection and data corruption." },
    { icon: Eye, title: "Audit Logging", desc: "Complete audit trail of all system actions for compliance and monitoring." },
    { icon: Cloud, title: "Secure Cloud Architecture", desc: "Built on reliable cloud infrastructure with secure data storage." },
  ];

  const steps = [
    { num: "01", title: "Set Up Your Organization", desc: "Create your account, configure your organization profile, and customize settings." },
    { num: "02", title: "Add Consumers & Meters", desc: "Import or add consumer records and register water meters for each connection." },
    { num: "03", title: "Record Readings & Generate Bills", desc: "Record meter readings and let SWMS generate accurate bills automatically." },
    { num: "04", title: "Track Payments & Reports", desc: "Monitor payments, track outstanding balances, and generate comprehensive reports." },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      {/* ── SEO ─────────────────────────────────────────────── */}
      <title>{s(st, "seo_title", "SWMS — Smart Water Management System")}</title>
      <meta name="description" content={s(st, "seo_description")} />
      <meta name="keywords" content={s(st, "seo_keywords")} />

      {/* ── Announcement Bar ───────────────────────────────── */}
      {st.announcement_bar_enabled && (
        <div className="bg-slate-900 text-white text-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2.5">
            <span>{s(st, "announcement_bar_text")}</span>
            {st.announcement_bar_cta && (
              <a
                href={s(st, "announcement_bar_link", "#features")}
                className="ml-1 inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline"
                style={{ color: primary }}
              >
                {st.announcement_bar_cta}
                <ArrowRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* ── Navbar ─────────────────────────────────────────── */}
      <nav
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? "border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md" : "bg-white"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: primary }}>
              <Droplet className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold text-slate-900">{s(st, "product_name", "SWMS")}</span>
              <span className="ml-1.5 hidden text-xs text-slate-500 sm:inline">by {s(st, "company_name", "Soveryx Tech")}</span>
            </div>
          </a>

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium text-slate-600 transition hover:text-slate-900">
                {l.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <a href="/super-admin/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Login
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: primary }}
            >
              Request Demo
            </a>
          </div>

          <button className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 pb-4 lg:hidden">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-3 flex flex-col gap-2">
              <a href="/super-admin/login" className="text-center text-sm font-medium text-slate-600">
                Login
              </a>
              <a
                href="#contact"
                className="rounded-lg py-2.5 text-center text-sm font-semibold text-white"
                style={{ backgroundColor: primary }}
              >
                Request Demo
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div
                className="mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ backgroundColor: `${primary}15`, color: primary }}
              >
                <Zap className="h-3 w-3" />
                {s(st, "hero_badge", "SMART WATER MANAGEMENT")}
              </div>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem]">
                {s(st, "hero_title", "Digitize Your Water Utility. Manage Everything in One Platform.")}
              </h1>

              <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
                {s(st, "hero_description")}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={s(st, "hero_cta_url", "#contact")}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:shadow-xl"
                  style={{ backgroundColor: primary }}
                >
                  {s(st, "hero_cta_text", "Request a Demo")}
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={s(st, "hero_secondary_cta_url", "#features")}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                >
                  {s(st, "hero_secondary_cta_text", "Explore Features")}
                </a>
              </div>

              <p className="mt-6 flex items-center gap-1.5 text-sm text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Trusted by modern water supply organizations
              </p>
            </div>

            {/* Dashboard mockup */}
            <div className="relative hidden lg:block">
              <div className="rounded-2xl border border-slate-200 bg-white p-1 shadow-2xl shadow-slate-200/50">
                <div className="rounded-xl bg-slate-50 p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-rose-400" />
                    <div className="h-3 w-3 rounded-full bg-amber-400" />
                    <div className="h-3 w-3 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs text-slate-400">SWMS Dashboard</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Total Consumers", value: "25,842", color: "bg-blue-50 text-blue-600" },
                      { label: "Active Meters", value: "18,291", color: "bg-emerald-50 text-emerald-600" },
                      { label: "Monthly Revenue", value: "NPR 4.2M", color: "bg-violet-50 text-violet-600" },
                    ].map((c) => (
                      <div key={c.label} className={`rounded-lg p-3 ${c.color}`}>
                        <p className="text-[10px] font-medium opacity-70">{c.label}</p>
                        <p className="mt-1 text-sm font-bold">{c.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="h-24 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 p-3">
                      <p className="text-[10px] font-medium text-blue-600">Revenue Trend</p>
                      <div className="mt-2 flex items-end gap-1">
                        {[40, 55, 45, 70, 60, 80, 75, 90, 85, 95, 88, 100].map((h, i) => (
                          <div key={i} className="w-full rounded-sm bg-blue-400" style={{ height: `${h * 0.3}px` }} />
                        ))}
                      </div>
                    </div>
                    <div className="h-24 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-50 p-3">
                      <p className="text-[10px] font-medium text-emerald-600">Collection Rate</p>
                      <div className="mt-2 flex items-center justify-center">
                        <span className="text-2xl font-bold text-emerald-600">96.2%</span>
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
      <section className="border-y border-slate-100 bg-slate-50/50">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 lg:grid-cols-4 lg:px-8">
          {[
            { value: `${stats.consumers_managed.toLocaleString()}+`, label: "Consumers Managed" },
            { value: `${stats.water_offices}+`, label: "Water Offices" },
            { value: `${stats.meters_tracked.toLocaleString()}+`, label: "Meters Tracked" },
            { value: stats.platform_reliability, label: "Platform Reliability" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-slate-900">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              Features
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything you need to manage water operations
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              A comprehensive platform covering every aspect of modern water utility management.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${primary}10` }}
                >
                  <f.icon className="h-5 w-5" style={{ color: primary }} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────── */}
      <section id="how-it-works" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Get started in four simple steps
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.num} className="text-center">
                <div
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-bold text-white"
                  style={{ backgroundColor: primary }}
                >
                  {step.num}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Solutions ──────────────────────────────────────── */}
      <section id="solutions" className="py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              Solutions
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Built for every type of water organization
            </h2>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {solutions.map((sol) => (
              <div
                key={sol.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-lg hover:shadow-slate-100"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${primary}10` }}
                >
                  <sol.icon className="h-6 w-6" style={{ color: primary }} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{sol.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{sol.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security ───────────────────────────────────────── */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              Security
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Enterprise-grade security built in
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Your data is protected with industry-standard security measures.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {securityFeatures.map((f) => (
              <div key={f.title} className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${primary}10` }}
                >
                  <f.icon className="h-5 w-5" style={{ color: primary }} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">{f.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────────────────────── */}
      <section id="pricing" className="py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              Pricing
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Choose the plan that fits your organization. All plans include core features.
            </p>

            <div className="mt-6 inline-flex items-center gap-1 rounded-full bg-slate-100 p-1">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  billing === "monthly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  billing === "yearly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                }`}
              >
                Yearly <span className="ml-1 text-xs text-emerald-600">Save 10%</span>
              </button>
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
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
                  className={`relative rounded-2xl border-2 p-8 transition ${
                    isPopular ? "border-transparent bg-slate-900 text-white shadow-xl" : "border-slate-200 bg-white"
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-semibold text-white">
                      Most Popular
                    </div>
                  )}
                  <h3 className={`text-xl font-bold ${isPopular ? "text-white" : "text-slate-900"}`}>{plan.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className={`text-4xl font-bold ${isPopular ? "text-white" : "text-slate-900"}`}>
                      NPR {price?.toLocaleString()}
                    </span>
                    <span className={`text-sm ${isPopular ? "text-slate-300" : "text-slate-500"}`}>{period}</span>
                  </div>
                  {plan.max_consumers && (
                    <p className={`mt-2 text-sm ${isPopular ? "text-slate-300" : "text-slate-500"}`}>
                      Up to {plan.max_consumers.toLocaleString()} consumers
                    </p>
                  )}
                  <ul className="mt-6 space-y-3">
                    {features.map((f: string) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${isPopular ? "text-emerald-400" : "text-emerald-500"}`} />
                        <span className={isPopular ? "text-slate-300" : "text-slate-600"}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#contact"
                    className={`mt-8 block rounded-xl py-3 text-center text-sm font-semibold transition ${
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

      {/* ── Testimonials ───────────────────────────────────── */}
      {data.testimonials.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
                Testimonials
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
                Trusted by water professionals
              </h2>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.testimonials.map((t: any) => (
                <div key={t.id} className="rounded-2xl bg-white p-6 shadow-sm">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">{t.testimonial}</p>
                  <div className="mt-6 flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: primary }}
                    >
                      {t.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-500">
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
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-3xl px-4 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              FAQ
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {data.faqs.map((faq: any, i: number) => (
              <div key={i}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4">
                    <p className="text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div
            className="overflow-hidden rounded-3xl px-8 py-16 text-center sm:px-16"
            style={{ background: `linear-gradient(135deg, ${primary}, ${st.secondary_color || "#0ea5e9"})` }}
          >
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to modernize your water management?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
              Start managing your water operations smarter. Join the growing number of water utilities
              that trust SWMS.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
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
      </section>

      {/* ── Contact ────────────────────────────────────────── */}
      <section id="contact" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: primary }}>
              Contact
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Get in touch
            </h2>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              { icon: Mail, label: "Email", value: s(st, "contact_email", "info@soveryxtech.com"), href: `mailto:${s(st, "contact_email")}` },
              { icon: Phone, label: "Phone", value: s(st, "contact_phone", "+977-1-4567890"), href: `tel:${s(st, "contact_phone")}` },
              { icon: MapPin, label: "Address", value: s(st, "contact_address", "Kathmandu, Nepal"), href: "#" },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm transition hover:shadow-md"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${primary}10` }}
                >
                  <c.icon className="h-6 w-6" style={{ color: primary }} />
                </div>
                <p className="mt-4 text-sm font-medium text-slate-500">{c.label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{c.value}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: primary }}>
                  <Droplet className="h-4 w-4 text-white" />
                </div>
                <span className="text-lg font-bold text-slate-900">{s(st, "product_name", "SWMS")}</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
                {s(st, "footer_description")}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Product</h4>
              <ul className="mt-3 space-y-2">
                {["Features", "Solutions", "Pricing", "FAQ"].map((l) => (
                  <li key={l}>
                    <a href={`#${l.toLowerCase()}`} className="text-sm text-slate-500 hover:text-slate-700">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Company</h4>
              <ul className="mt-3 space-y-2">
                <li><a href="#features" className="text-sm text-slate-500 hover:text-slate-700">About</a></li>
                <li><a href="#contact" className="text-sm text-slate-500 hover:text-slate-700">Contact</a></li>
                <li><a href="#contact" className="text-sm text-slate-500 hover:text-slate-700">Request Demo</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Resources</h4>
              <ul className="mt-3 space-y-2">
                <li><a href="#" className="text-sm text-slate-500 hover:text-slate-700">Documentation</a></li>
                <li><a href="#contact" className="text-sm text-slate-500 hover:text-slate-700">Support</a></li>
                <li><a href="#" className="text-sm text-slate-500 hover:text-slate-700">Privacy Policy</a></li>
                <li><a href="#" className="text-sm text-slate-500 hover:text-slate-700">Terms</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">
            <p className="text-xs text-slate-400">
              {s(st, "footer_copyright", "© 2026 Soveryx Tech Pvt. Ltd. All rights reserved.")}
            </p>
            <div className="flex items-center gap-4">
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
                    className="text-xs text-slate-400 hover:text-slate-600"
                  >
                    {s.label}
                  </a>
                ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Gauge(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}
