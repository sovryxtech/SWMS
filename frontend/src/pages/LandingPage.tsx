/**
 * SWMS Landing Page - Wireframe with project assets
 *
 * This component is a visual/layout-focused landing page that uses real
 * project assets (logo, hero image, payment logos) and the project's
 * service/payment lists. Content is displayed in a wireframe style
 * (placeholder blocks + real logos and labels) to preserve the visual
 * design focus.
 *
 * Notes:
 * - Placeholder geometry, spacing and layout remain the priority.
 * - No personal or sensitive data added.
 */

import React from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  Clock,
  Receipt,
  CreditCard,
  UserPlus,
  FileText,
  MessageSquare,
  Download,
  BarChart3,
  Settings,
  Gauge,
  AlertTriangle,
  DollarSign,
  Users,
  Droplets,
  MapPin,
  CheckCircle2,
} from "lucide-react";

// Project assets
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import heroImg from "@/assets/hero.png";
import esewaLogo from "@/assets/esewa-logo.png";
import khaltiLogo from "@/assets/khalti-logo.png";
import fonepayLogo from "@/assets/fonepay-logo.png";

// Quick access services (from project)
const quickAccessServices = [
  { icon: Receipt, label: "Check Bill Details", href: "#" },
  { icon: CreditCard, label: "Payment History", href: "#" },
  { icon: UserPlus, label: "New Connection Application", href: "#" },
  { icon: FileText, label: "Application Status", href: "#" },
  { icon: MessageSquare, label: "Submit Complaint", href: "#" },
  { icon: Download, label: "Download Forms", href: "#" },
  { icon: BarChart3, label: "View Statistics", href: "#" },
  { icon: Settings, label: "Service Requests", href: "#" },
];

// Services (from project)
const services = [
  { title: "Handle Complaint", icon: FileText },
  { title: "New Connection (Domestic / Commercial)", icon: UserPlus },
  { title: "Meter Reading Information", icon: Gauge },
  { title: "Bill Information", icon: Receipt },
  { title: "Payment Information", icon: CreditCard },
  { title: "Revenue Collection", icon: DollarSign },
  { title: "Report Leakage", icon: AlertTriangle },
  { title: "Application Status", icon: FileText },
];

// Notices (kept short; from project sample)
const notices = [
  {
    date: "2026-06-18",
    type: "INFO",
    title: "Planned maintenance notice",
    color: "blue",
  },
  {
    date: "2026-06-16",
    type: "INFO",
    title: "Service update available",
    color: "blue",
  },
  {
    date: "2026-06-06",
    type: "INFO",
    title: "Meter reading schedule",
    color: "green",
  },
];

const stats = [
  {
    value: "12,458",
    label: "Total Consumers",
    subLabel: "(This Month)",
    icon: Users,
    color: "text-blue-600",
  },
  {
    value: "10,982",
    label: "Active Water Connections",
    icon: Droplets,
    color: "text-cyan-600",
  },
  {
    value: "Rs. 48,75,230",
    label: "Revenue Generated",
    subLabel: "(This Month)",
    icon: DollarSign,
    color: "text-emerald-600",
  },
  {
    value: "325",
    label: "Total Officers",
    icon: Users,
    color: "text-purple-600",
  },
  {
    value: "52",
    label: "Service Areas",
    icon: MapPin,
    color: "text-orange-600",
  },
  {
    value: "1,245",
    label: "Resolved Complaints",
    icon: CheckCircle2,
    color: "text-green-600",
  },
];

// Payment partners (use local assets where available)
const paymentPartners = [
  {
    name: "eSewa",
    logo: esewaLogo,
    accent: "bg-green-600",
    features: [
      "Pay Water Bills Online",
      "View Payment History",
      "Secure & Reliable",
      "Instant Confirmation",
    ],
  },
  {
    name: "Khalti",
    logo: khaltiLogo,
    accent: "bg-purple-600",
    features: [
      "QR & Link Payments",
      "Instant Confirmation",
      "Payment Receipts",
      "Mobile Friendly",
    ],
  },
  {
    name: "Fonepay",
    logo: fonepayLogo,
    accent: "bg-red-600",
    features: [
      "Multiple Payment Options",
      "Secure & Instant",
      "Network-wide Availability",
    ],
  },
  {
    name: "Connect IPS",
    logo: null, // logo not present in assets, will render placeholder text
    accent: "bg-blue-900",
    features: [
      "Bank to Biller Transfer",
      "Real-Time Processing",
      "Secure Transactions",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Utility Header */}
      <div className="h-10 bg-[#00235c] text-white text-xs flex items-center justify-between px-8">
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-blue-300">
            Latest Notices
          </a>
          <span className="text-blue-500">|</span>
          <a href="#" className="hover:text-blue-300">
            Sitemap
          </a>
          <span className="text-blue-500">|</span>
          <a href="#" className="hover:text-blue-300">
            FAQ
          </a>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-semibold">English</span>
          <span className="text-blue-500">|</span>
          <a href="#" className="hover:text-blue-300">
            नेपाली
          </a>
          <span className="text-blue-500">|</span>
          <button className="hover:text-blue-300">A−</button>
          <button className="hover:text-blue-300 mx-1">A</button>
          <button className="hover:text-blue-300">A+</button>
        </div>
      </div>

      {/* Organization Header */}
      <header className="h-28 bg-white border-b border-slate-200 flex items-center">
        <div className="w-full max-w-7xl mx-auto px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={swmsLogoIcon}
              alt="Logo"
              className="h-16 w-16 object-contain"
            />
            <div>
              <h1 className="text-xl font-bold text-blue-900 leading-tight">
                Kathmandu Valley
              </h1>
              <h2 className="text-2xl font-extrabold text-blue-700 leading-tight">
                Water Supply Limited
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Smart Water Management System (SWMS)
              </p>
              <p className="text-xs text-blue-600 font-medium italic">
                Clean Water, Healthy Life
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-8">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Phone className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="h-3 bg-slate-200 rounded w-20"></div>
                <div className="h-3 bg-slate-100 rounded w-24 mt-1"></div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Mail className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="h-3 bg-slate-200 rounded w-20"></div>
                <div className="h-3 bg-slate-100 rounded w-24 mt-1"></div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="h-3 bg-slate-200 rounded w-20"></div>
                <div className="h-3 bg-slate-100 rounded w-24 mt-1"></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Navigation */}
      <nav className="h-16 bg-blue-700 flex items-center shadow-md">
        <div className="w-full max-w-7xl mx-auto px-8 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="px-4 py-2 bg-[#00337c] text-white rounded">
              Home
            </div>
            <div className="px-4 py-2 text-white">About</div>
            <div className="px-4 py-2 text-white">Services</div>
            <div className="px-4 py-2 text-white">Notices</div>
            <div className="px-4 py-2 text-white">Reports</div>
          </div>
          <Link
            to="/consumer/login"
            className="bg-red-600 text-white px-4 py-2 rounded font-bold"
          >
            Login
          </Link>
        </div>
      </nav>

      {/* Alert Strip */}
      <div className="h-12 bg-red-50 border-l-4 border-red-500 flex items-center">
        <div className="w-full max-w-7xl mx-auto px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-8 h-6 bg-red-600 rounded flex-shrink-0"></div>
            <div className="flex-1">
              <div className="h-2 bg-red-200 rounded w-96"></div>
            </div>
          </div>
          <div className="h-2 bg-red-300 rounded w-20 flex-shrink-0"></div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-b from-blue-50 via-white to-slate-50">
        <div className="w-full max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-2 gap-12 items-center h-96">
            <div className="space-y-6">
              <div className="h-3 bg-blue-200 rounded w-24" />
              <div className="space-y-2">
                <div className="text-6xl font-extrabold text-[#00337c]">
                  Smart Water
                </div>
                <div className="text-6xl font-extrabold text-[#00337c]">
                  Management System
                </div>
              </div>
              <p className="text-lg text-slate-700 leading-relaxed mb-6">
                Integrated digital platform for water supply management,
                billing, meter reading, revenue collection, and consumer
                services.
              </p>

              <div className="flex flex-wrap gap-3 pt-4">
                <Link
                  to="/consumer/login"
                  className="bg-[#003c8f] text-white px-6 py-3 rounded-md font-bold"
                >
                  Consumer Portal
                </Link>
                <button className="bg-emerald-600 text-white px-6 py-3 rounded-md font-bold">
                  Pay Water Bill
                </button>
                <Link
                  to="/consumer/register"
                  className="border-2 border-[#003c8f] px-6 py-3 rounded-md font-bold text-[#003c8f]"
                >
                  Apply for New Connection
                </Link>
              </div>
            </div>

            <div className="relative h-96">
              <div className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl border border-blue-200">
                <img
                  src={heroImg}
                  alt="Hero"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Services Panel */}
      <section className="relative -mt-20 pb-16 z-10">
        <div className="w-full max-w-7xl mx-auto px-8">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl p-8">
            <h3 className="text-center font-bold text-blue-900 mb-8">
              Quick Access Services
            </h3>

            <div className="grid grid-cols-8 gap-4">
              {quickAccessServices.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  className="flex flex-col items-center gap-3 p-4 rounded-lg hover:bg-blue-50 transition text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                    <s.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-xs font-medium text-slate-700">
                    {s.label}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Information Dashboard */}
      <section className="py-16 bg-slate-50">
        <div className="w-full max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-3 gap-8 h-[500px]">
            {/* Notices */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-md flex flex-col">
              <div className="h-12 bg-blue-700" />
              <div className="flex-1 overflow-auto">
                {notices.map((n, idx) => (
                  <div
                    key={idx}
                    className="px-6 py-4 border-b border-slate-100 hover:bg-blue-50"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className={`text-xs font-bold px-2.5 py-1 rounded ${n.color === "blue" ? "bg-blue-600 text-white" : "bg-green-600 text-white"}`}
                      >
                        {n.type}
                      </div>
                      <div className="text-xs text-slate-500">{n.date}</div>
                    </div>
                    <div className="text-sm text-slate-700">{n.title}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Services */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-md flex flex-col">
              <div className="h-12 bg-blue-700" />
              <div className="flex-1 overflow-auto">
                {services.map((sv, i) => (
                  <div
                    key={i}
                    className="px-6 py-4 border-b border-slate-100 hover:bg-blue-50 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                      <sv.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="text-sm text-slate-700">{sv.title}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Statistics (2-column grid from project stats) */}
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, rowIdx) => (
                <div key={rowIdx} className="grid grid-cols-2 gap-4">
                  {stats.slice(rowIdx * 2, rowIdx * 2 + 2).map((stat, sIdx) => (
                    <div
                      key={sIdx}
                      className="bg-white rounded-lg border p-4 shadow-sm flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                        <stat.icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                      <div>
                        <p className="text-2xl font-extrabold">{stat.value}</p>
                        <p className="text-sm text-slate-600">{stat.label}</p>
                        {stat.subLabel && (
                          <p className="text-xs text-slate-500">
                            {stat.subLabel}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature + Coverage */}
      <section className="py-16 bg-white">
        <div className="w-full max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="h-8 bg-blue-900 rounded w-32" />
              <div className="grid grid-cols-2 gap-4 mb-8">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-emerald-50 rounded-lg p-4 border border-emerald-200"
                  >
                    <div className="w-5 h-5 rounded-full bg-emerald-600" />
                    <div className="h-3 bg-slate-400 rounded flex-1"></div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg h-48 flex items-center justify-center border border-blue-300">
                  <div className="text-center text-slate-600 font-semibold">
                    Mobile App Mockup
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-100 to-cyan-100 rounded-lg h-32 flex items-center justify-center border border-green-300">
                  <div className="text-center text-slate-600 font-semibold">
                    Water Meter Illustration
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="h-8 bg-blue-900 rounded w-48" />
              <div className="bg-gradient-to-br from-blue-200 via-green-200 to-purple-200 rounded-xl h-64 flex items-center justify-center border-2 border-slate-300 relative overflow-hidden">
                <div className="text-slate-600 font-semibold z-10">
                  Service Area Map
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-lg p-4 border-2 border-slate-300 shadow-sm"
                  >
                    <div className="w-4 h-4 rounded-full bg-slate-400 mb-2"></div>
                    <div className="h-3 bg-slate-500 rounded mb-1"></div>
                    <div className="h-2 bg-slate-300 rounded"></div>
                  </div>
                ))}
              </div>
              <div className="h-10 bg-blue-600 rounded w-32" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 bg-gradient-to-b from-blue-50 to-white border-t border-slate-200">
        <div className="w-full max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-5 gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg p-6 text-center border border-slate-200 shadow-sm"
              >
                <div className="w-12 h-12 rounded-full bg-blue-600 mx-auto mb-3"></div>
                <div className="h-3 bg-slate-400 rounded mb-1 w-3/4 mx-auto"></div>
                <div className="h-2 bg-slate-300 rounded w-2/3 mx-auto"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Partners */}
      <section className="py-16 bg-slate-50">
        <div className="w-full max-w-7xl mx-auto px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-blue-900 rounded w-48 mx-auto mb-2"></div>
            <div className="h-3 bg-slate-400 rounded w-96 mx-auto"></div>
          </div>

          <div className="grid grid-cols-4 gap-6">
            {paymentPartners.map((p, i) => (
              <div
                key={i}
                className="bg-white rounded-xl overflow-hidden border-2 border-slate-200 shadow-md"
              >
                <div
                  className={`h-16 bg-slate-100 flex items-center justify-center border-b-4 ${p.accent}`}
                >
                  {p.logo ? (
                    <img
                      src={p.logo}
                      alt={p.name}
                      className="h-10 object-contain"
                    />
                  ) : (
                    <div className="text-slate-600 font-semibold">{p.name}</div>
                  )}
                </div>
                <div className="p-6">
                  <div className="space-y-3 mb-6">
                    {p.features.map((f, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div
                          className={`w-3 h-3 rounded-full ${p.accent} mt-1`}
                        />
                        <div className="text-sm text-slate-700">{f}</div>
                      </div>
                    ))}
                  </div>
                  <div className={`h-10 rounded w-full ${p.accent}`} />
                  <div className="h-2 bg-slate-200 rounded w-4/5 mx-auto mt-3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#00235c] text-white">
        <div className="w-full max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-5 gap-8 mb-8">
            <div className="col-span-2 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={swmsLogoIcon}
                  alt="small logo"
                  className="w-12 h-12 object-contain"
                />
                <div className="space-y-1">
                  <div className="h-3 bg-blue-300 rounded w-32"></div>
                  <div className="h-2 bg-blue-400 rounded w-24"></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="h-2 bg-blue-400/60 rounded w-full"></div>
                <div className="h-2 bg-blue-400/60 rounded w-full"></div>
                <div className="h-2 bg-blue-400/60 rounded w-4/5"></div>
              </div>
            </div>

            <div>
              <div className="h-3 bg-blue-300 rounded w-24 mb-4"></div>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-2 bg-blue-400/60 rounded w-full mb-2"
                />
              ))}
            </div>

            <div>
              <div className="h-3 bg-blue-300 rounded w-24 mb-4"></div>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-2 bg-blue-400/60 rounded w-full mb-2"
                />
              ))}
            </div>

            <div className="space-y-3">
              <div className="h-3 bg-blue-300 rounded w-24"></div>
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-2 bg-blue-400/60 rounded w-full mb-2"
                />
              ))}

              <div className="space-y-2 pt-4">
                <div className="h-8 bg-black/40 rounded flex items-center px-2 gap-2">
                  <div className="w-4 h-4 bg-blue-300 rounded"></div>
                  <div className="space-y-0.5 flex-1">
                    <div className="h-1 bg-blue-200 rounded w-12"></div>
                    <div className="h-1.5 bg-blue-300 rounded w-16"></div>
                  </div>
                </div>
                <div className="h-8 bg-black/40 rounded flex items-center px-2 gap-2">
                  <div className="w-4 h-4 bg-blue-300 rounded"></div>
                  <div className="space-y-0.5 flex-1">
                    <div className="h-1 bg-blue-200 rounded w-12"></div>
                    <div className="h-1.5 bg-blue-300 rounded w-16"></div>
                  </div>
                </div>
              </div>

              <div className="w-16 h-16 bg-white/20 rounded mt-2"></div>
            </div>
          </div>

          <div className="border-t border-blue-800 pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
              <p className="text-xs text-blue-300">
                © {new Date().getFullYear()} Kathmandu Valley Water Supply
                Limited. All Rights Reserved.
              </p>
              <p className="text-xs text-blue-300">
                Designed & Developed by{" "}
                <span className="font-bold text-white">
                  Sovryx Tech Pvt. Ltd.
                </span>
              </p>
              <div className="flex gap-2">
                <a
                  href="#"
                  className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center"
                >
                  F
                </a>
                <a
                  href="#"
                  className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center"
                >
                  X
                </a>
                <a
                  href="#"
                  className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center"
                >
                  ▶
                </a>
              </div>
            </div>

            <div className="text-center">
              <p className="text-xs text-blue-300">
                Visitor Counter: 1,234,567 | Last Updated: June 18, 2026
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
