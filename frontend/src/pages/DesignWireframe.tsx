/**
 * SWMS Landing Page - Visual Design Wireframe
 *
 * Purpose: Enterprise Government Portal UI Layout
 * Desktop-First: 1440px
 * Grid: 12 columns, 24px gutter
 * Section Spacing: 48px
 *
 * This is a pure layout wireframe with placeholder content.
 * Focus: Geometry, spacing, alignment, visual hierarchy, component structure.
 */

import React from 'react'
import {
  ChevronDown,
  Home,
  FileText,
  Users,
  Phone,
  Mail,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Settings,
  BarChart3,
  CreditCard,
  Download,
  Shield,
  Droplets,
  MessageSquare,
  Gauge,
  AlertTriangle,
  Smartphone,
  Waves,
  DollarSign,
  UserPlus,
  Receipt,
  Facebook,
  Twitter,
  Youtube,
} from 'lucide-react'

/**
 * SECTION 1: UTILITY HEADER BAR
 * Height: 40px
 * Background: Deep blue (#00235c)
 * Contains: Navigation links | Language switcher | Accessibility controls
 */
const UtilityHeader = () => (
  <div className="h-10 bg-[#00235c] text-white text-xs flex items-center justify-between px-8">
    {/* Left: Quick navigation links */}
    <div className="flex items-center gap-6">
      <a href="#" className="hover:text-blue-300 transition">
        [Link]
      </a>
      <span className="text-blue-500">|</span>
      <a href="#" className="hover:text-blue-300 transition">
        [Link]
      </a>
      <span className="text-blue-500">|</span>
      <a href="#" className="hover:text-blue-300 transition">
        [Link]
      </a>
      <span className="text-blue-500">|</span>
      <a href="#" className="hover:text-blue-300 transition">
        [Link]
      </a>
      <span className="text-blue-500">|</span>
      <a href="#" className="hover:text-blue-300 transition">
        [Link]
      </a>
    </div>

    {/* Right: Language & Accessibility */}
    <div className="flex items-center gap-4">
      <span className="font-semibold">[Language]</span>
      <span className="text-blue-500">|</span>
      <a href="#" className="hover:text-blue-300">
        [Alt Lang]
      </a>
      <span className="text-blue-500">|</span>
      <button className="hover:text-blue-300">A−</button>
      <button className="hover:text-blue-300 mx-1">A</button>
      <button className="hover:text-blue-300">A+</button>
      <button className="ml-2 hover:text-blue-300">☀️</button>
    </div>
  </div>
)

/**
 * SECTION 2: ORGANIZATION HEADER
 * Height: 120px
 * Layout: 3-column grid
 * - Left (20%): Logo area
 * - Center (55%): Organization identity
 * - Right (25%): Contact information (3 cards)
 */
const OrganizationHeader = () => (
  <header className="h-28 bg-white border-b border-slate-200 flex items-center">
    <div className="w-full max-w-7xl mx-auto px-8 flex items-center justify-between gap-12">
      {/* Logo Area - 20% */}
      <div className="flex-shrink-0 w-20">
        <div className="w-20 h-20 rounded-lg bg-blue-100 flex items-center justify-center border-2 border-blue-300">
          <div className="text-blue-600 font-bold text-center text-xs">
            [LOGO]
          </div>
        </div>
      </div>

      {/* Organization Identity - 55% */}
      <div className="flex-1 space-y-1">
        <div className="h-4 bg-blue-100 rounded w-48"></div>
        <div className="h-6 bg-blue-200 rounded w-64"></div>
        <div className="h-3 bg-slate-100 rounded w-52 mt-2"></div>
        <div className="h-3 bg-slate-50 rounded w-56"></div>
      </div>

      {/* Contact Information - 25% (3 cards) */}
      <div className="flex-shrink-0 flex gap-4">
        {/* Contact Card 1 */}
        <div className="w-32 flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Phone className="h-5 w-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <div className="h-2 bg-slate-300 rounded w-12"></div>
            <div className="h-3 bg-slate-400 rounded w-16 mt-1"></div>
          </div>
        </div>

        {/* Contact Card 2 */}
        <div className="w-32 flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Mail className="h-5 w-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <div className="h-2 bg-slate-300 rounded w-12"></div>
            <div className="h-3 bg-slate-400 rounded w-16 mt-1"></div>
          </div>
        </div>

        {/* Contact Card 3 */}
        <div className="w-32 flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Clock className="h-5 w-5 text-blue-600" />
          </div>
          <div className="min-w-0">
            <div className="h-2 bg-slate-300 rounded w-12"></div>
            <div className="h-3 bg-slate-400 rounded w-16 mt-1"></div>
          </div>
        </div>
      </div>
    </div>
  </header>
)

/**
 * SECTION 3: PRIMARY NAVIGATION BAR
 * Height: 60px
 * Layout: Navigation items + Login CTA
 * Background: Primary government blue
 */
const PrimaryNavigation = () => (
  <nav className="h-16 bg-blue-700 flex items-center shadow-md">
    <div className="w-full max-w-7xl mx-auto px-8 flex items-center justify-between">
      {/* Navigation Menu */}
      <div className="flex items-center gap-8">
        {Array(7)
          .fill(null)
          .map((_, i) => (
            <div key={i} className="h-3 bg-blue-200 rounded w-20 opacity-70"></div>
          ))}
      </div>

      {/* Login CTA */}
      <div className="h-8 bg-red-500 rounded px-4 flex items-center min-w-24"></div>
    </div>
  </nav>
)

/**
 * SECTION 4: ALERT STRIP
 * Height: 48px
 * Layout: Icon | Alert text | Link
 * Background: Light alert tone
 */
const AlertStrip = () => (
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
)

/**
 * SECTION 5: HERO SECTION
 * Height: 500px
 * Layout: 2-column split
 * - Left (45%): Content block with heading, description, 3 CTAs
 * - Right (55%): Large illustration area
 */
const HeroSection = () => (
  <section className="py-16 bg-gradient-to-b from-blue-50 via-white to-slate-50">
    <div className="w-full max-w-7xl mx-auto px-8">
      <div className="grid grid-cols-2 gap-12 items-center h-96">
        {/* Left: Hero Content - 45% */}
        <div className="space-y-6">
          {/* Welcome label */}
          <div className="h-3 bg-blue-200 rounded w-24"></div>

          {/* Main heading */}
          <div className="space-y-2">
            <div className="h-10 bg-blue-900 rounded w-full"></div>
            <div className="h-10 bg-blue-900 rounded w-4/5"></div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="h-4 bg-slate-300 rounded w-full"></div>
            <div className="h-4 bg-slate-300 rounded w-5/6"></div>
            <div className="h-4 bg-slate-300 rounded w-4/5"></div>
          </div>

          {/* CTA Buttons (3) */}
          <div className="flex flex-wrap gap-3 pt-4">
            <div className="h-10 bg-blue-600 rounded w-32"></div>
            <div className="h-10 bg-green-600 rounded w-32"></div>
            <div className="h-10 border-2 border-blue-600 rounded w-40"></div>
          </div>
        </div>

        {/* Right: Hero Illustration - 55% */}
        <div className="relative h-96">
          {/* Main illustration area */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-cyan-400 to-blue-500 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center border border-blue-200">
            {/* Decorative elements */}
            <div className="absolute top-10 right-10 w-32 h-32 bg-blue-300 rounded-full opacity-40"></div>
            <div className="absolute bottom-10 left-10 w-24 h-24 bg-cyan-300 rounded-full opacity-30"></div>

            {/* Illustration placeholder */}
            <div className="text-blue-100 font-semibold text-center z-10">
              [Water Infrastructure
              <br />
              Illustration]
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
)

/**
 * SECTION 6: QUICK SERVICES PANEL
 * Floating card overlapping hero bottom
 * 8 Equal service cards in single row
 * Each: Icon + Label
 */
const QuickServicesPanel = () => (
  <section className="relative -mt-20 pb-16 z-10">
    <div className="w-full max-w-7xl mx-auto px-8">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl p-8">
        {/* Section Title */}
        <h3 className="text-center font-bold text-blue-900 mb-8 h-5 bg-blue-200 rounded w-40 mx-auto"></h3>

        {/* 8 Service Cards Grid */}
        <div className="grid grid-cols-8 gap-4">
          {Array(8)
            .fill(null)
            .map((_, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-3 p-4 rounded-lg hover:bg-blue-50 transition text-center"
              >
                {/* Icon */}
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto"></div>

                {/* Label */}
                <div className="h-2 bg-slate-300 rounded w-full"></div>
                <div className="h-2 bg-slate-200 rounded w-4/5"></div>
              </div>
            ))}
        </div>
      </div>
    </div>
  </section>
)

/**
 * SECTION 7: INFORMATION DASHBOARD
 * 3-column layout
 * - Column A: Scrollable notices card
 * - Column B: Service list card
 * - Column C: Statistics grid (2x3)
 */
const InformationDashboard = () => (
  <section className="py-16 bg-slate-50">
    <div className="w-full max-w-7xl mx-auto px-8">
      <div className="grid grid-cols-3 gap-8 h-[500px]">
        {/* Column A: Notices */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-md flex flex-col">
          {/* Header */}
          <div className="h-12 bg-blue-700 flex-shrink-0"></div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-hidden space-y-0">
            {Array(5)
              .fill(null)
              .map((_, i) => (
                <div
                  key={i}
                  className="px-6 py-4 border-b border-slate-100 hover:bg-blue-50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-2 bg-red-500 rounded w-8"></div>
                    <div className="h-2 bg-slate-300 rounded w-16"></div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-3 bg-slate-400 rounded w-full"></div>
                    <div className="h-3 bg-slate-300 rounded w-5/6"></div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Column B: Services */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-md flex flex-col">
          {/* Header */}
          <div className="h-12 bg-blue-700 flex-shrink-0"></div>

          {/* Service List */}
          <div className="flex-1 overflow-hidden space-y-0">
            {Array(5)
              .fill(null)
              .map((_, i) => (
                <div
                  key={i}
                  className="px-6 py-4 border-b border-slate-100 hover:bg-blue-50 transition flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex-shrink-0"></div>
                  <div className="h-3 bg-slate-400 rounded flex-1"></div>
                </div>
              ))}
          </div>
        </div>

        {/* Column C: Statistics Grid (2 columns, 3 rows) */}
        <div className="space-y-4">
          {Array(3)
            .fill(null)
            .map((_, rowIdx) => (
              <div key={rowIdx} className="grid grid-cols-2 gap-4">
                {Array(2)
                  .fill(null)
                  .map((_, colIdx) => (
                    <div
                      key={colIdx}
                      className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition"
                    >
                      <div className="h-8 bg-blue-600 rounded mb-2"></div>
                      <div className="h-3 bg-slate-300 rounded mb-1"></div>
                      <div className="h-2 bg-slate-200 rounded"></div>
                    </div>
                  ))}
              </div>
            ))}
        </div>
      </div>
    </div>
  </section>
)

/**
 * SECTION 8: FEATURE + COVERAGE SECTION
 * 2-column layout
 * - Left: Feature checklist grid + Mobile mockup + Illustration
 * - Right: Service area map + Legend + CTA
 */
const FeatureCoverageSection = () => (
  <section className="py-16 bg-white">
    <div className="w-full max-w-7xl mx-auto px-8">
      <div className="grid grid-cols-2 gap-12">
        {/* Left: Features */}
        <div className="space-y-8">
          {/* Feature grid heading */}
          <div className="h-8 bg-blue-900 rounded w-32"></div>

          {/* Feature checklist - 2 columns */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {Array(8)
              .fill(null)
              .map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-emerald-50 rounded-lg p-4 border border-emerald-200"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-600 flex-shrink-0"></div>
                  <div className="h-3 bg-slate-400 rounded flex-1"></div>
                </div>
              ))}
          </div>

          {/* Mobile mockup + illustration */}
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg h-48 flex items-center justify-center border border-blue-300">
              <div className="text-center text-slate-600 font-semibold">
                [Mobile App Mockup]
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-100 to-cyan-100 rounded-lg h-32 flex items-center justify-center border border-green-300">
              <div className="text-center text-slate-600 font-semibold">
                [Water Meter Illustration]
              </div>
            </div>
          </div>
        </div>

        {/* Right: Coverage Map + Legend */}
        <div className="space-y-8">
          {/* Title */}
          <div className="h-8 bg-blue-900 rounded w-48"></div>

          {/* Map placeholder */}
          <div className="bg-gradient-to-br from-blue-200 via-green-200 to-purple-200 rounded-xl h-64 flex items-center justify-center border-2 border-slate-300 relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute top-12 left-12 w-20 h-20 bg-blue-400 rounded-full opacity-60"></div>
            <div className="absolute top-20 right-20 w-16 h-16 bg-purple-400 rounded-full opacity-60"></div>
            <div className="absolute bottom-16 left-1/3 w-16 h-16 bg-green-400 rounded-full opacity-60"></div>

            <div className="text-slate-600 font-semibold z-10">
              [Service Area Map]
            </div>
          </div>

          {/* Legend - 3 columns */}
          <div className="grid grid-cols-3 gap-4">
            {Array(3)
              .fill(null)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg p-4 border-2 border-slate-300 shadow-sm hover:shadow-md transition"
                >
                  <div className="w-4 h-4 rounded-full bg-slate-400 mb-2"></div>
                  <div className="h-3 bg-slate-500 rounded mb-1"></div>
                  <div className="h-2 bg-slate-300 rounded"></div>
                </div>
              ))}
          </div>

          {/* CTA Button */}
          <div className="h-10 bg-blue-600 rounded w-32"></div>
        </div>
      </div>
    </div>
  </section>
)

/**
 * SECTION 9: TRUST INDICATORS STRIP
 * 5 equal cards in horizontal row
 * Icon above, label below
 */
const TrustIndicators = () => (
  <section className="py-12 bg-gradient-to-b from-blue-50 to-white border-t border-slate-200">
    <div className="w-full max-w-7xl mx-auto px-8">
      <div className="grid grid-cols-5 gap-6">
        {Array(5)
          .fill(null)
          .map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg p-6 text-center border border-slate-200 shadow-sm hover:shadow-md transition"
            >
              {/* Icon area */}
              <div className="w-12 h-12 rounded-full bg-blue-600 mx-auto mb-3"></div>

              {/* Label */}
              <div className="h-3 bg-slate-400 rounded mb-1 w-3/4 mx-auto"></div>
              <div className="h-2 bg-slate-300 rounded w-2/3 mx-auto"></div>
            </div>
          ))}
      </div>
    </div>
  </section>
)

/**
 * SECTION 10: PAYMENT PARTNERS SECTION
 * 4 equal partner cards
 * Logo placeholder | Bullet list | CTA button | Accent color strip
 */
const PaymentPartnersSection = () => (
  <section className="py-16 bg-slate-50">
    <div className="w-full max-w-7xl mx-auto px-8">
      {/* Section title */}
      <div className="text-center mb-12">
        <div className="h-8 bg-blue-900 rounded w-48 mx-auto mb-2"></div>
        <div className="h-3 bg-slate-400 rounded w-96 mx-auto"></div>
      </div>

      {/* 4 Payment Partner Cards */}
      <div className="grid grid-cols-4 gap-6">
        {/* Card 1 - Green accent */}
        <div className="bg-white rounded-xl overflow-hidden border-2 border-slate-200 shadow-md hover:border-green-500 hover:shadow-xl transition">
          <div className="h-16 bg-slate-100 flex items-center justify-center border-b-4 border-green-600">
            <div className="text-slate-600 font-semibold">[Logo]</div>
          </div>
          <div className="p-6">
            {/* Features list */}
            <div className="space-y-3 mb-6">
              {Array(4)
                .fill(null)
                .map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-4 h-4 rounded-full bg-green-600 flex-shrink-0 mt-0.5"></div>
                    <div className="h-2 bg-slate-300 rounded flex-1"></div>
                  </div>
                ))}
            </div>

            {/* CTA Button - Green */}
            <div className="h-10 bg-green-600 rounded w-full"></div>
            <div className="h-2 bg-slate-200 rounded w-4/5 mx-auto mt-3"></div>
          </div>
        </div>

        {/* Card 2 - Purple accent */}
        <div className="bg-white rounded-xl overflow-hidden border-2 border-slate-200 shadow-md hover:border-purple-500 hover:shadow-xl transition">
          <div className="h-16 bg-slate-100 flex items-center justify-center border-b-4 border-purple-600">
            <div className="text-slate-600 font-semibold">[Logo]</div>
          </div>
          <div className="p-6">
            <div className="space-y-3 mb-6">
              {Array(4)
                .fill(null)
                .map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-4 h-4 rounded-full bg-purple-600 flex-shrink-0 mt-0.5"></div>
                    <div className="h-2 bg-slate-300 rounded flex-1"></div>
                  </div>
                ))}
            </div>
            <div className="h-10 bg-purple-600 rounded w-full"></div>
            <div className="h-2 bg-slate-200 rounded w-4/5 mx-auto mt-3"></div>
          </div>
        </div>

        {/* Card 3 - Red accent */}
        <div className="bg-white rounded-xl overflow-hidden border-2 border-slate-200 shadow-md hover:border-red-500 hover:shadow-xl transition">
          <div className="h-16 bg-slate-100 flex items-center justify-center border-b-4 border-red-600">
            <div className="text-slate-600 font-semibold">[Logo]</div>
          </div>
          <div className="p-6">
            <div className="space-y-3 mb-6">
              {Array(4)
                .fill(null)
                .map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-4 h-4 rounded-full bg-red-600 flex-shrink-0 mt-0.5"></div>
                    <div className="h-2 bg-slate-300 rounded flex-1"></div>
                  </div>
                ))}
            </div>
            <div className="h-10 bg-red-600 rounded w-full"></div>
            <div className="h-2 bg-slate-200 rounded w-4/5 mx-auto mt-3"></div>
          </div>
        </div>

        {/* Card 4 - Dark blue accent */}
        <div className="bg-white rounded-xl overflow-hidden border-2 border-slate-200 shadow-md hover:border-blue-900 hover:shadow-xl transition">
          <div className="h-16 bg-slate-100 flex items-center justify-center border-b-4 border-blue-900">
            <div className="text-slate-600 font-semibold">[Logo]</div>
          </div>
          <div className="p-6">
            <div className="space-y-3 mb-6">
              {Array(4)
                .fill(null)
                .map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-4 h-4 rounded-full bg-blue-900 flex-shrink-0 mt-0.5"></div>
                    <div className="h-2 bg-slate-300 rounded flex-1"></div>
                  </div>
                ))}
            </div>
            <div className="h-10 bg-blue-900 rounded w-full"></div>
            <div className="h-2 bg-slate-200 rounded w-4/5 mx-auto mt-3"></div>
          </div>
        </div>
      </div>

      {/* Contact footer text */}
      <div className="text-center mt-8">
        <div className="h-2 bg-slate-300 rounded w-full max-w-2xl mx-auto"></div>
      </div>
    </div>
  </section>
)

/**
 * SECTION 11: FOOTER
 * Large government footer with 5 columns
 * Bottom row: Copyright | Social icons | App buttons | QR code
 */
const Footer = () => (
  <footer className="bg-[#00235c] text-white">
    <div className="w-full max-w-7xl mx-auto px-8 py-12">
      {/* Main Footer Grid - 5 Columns */}
      <div className="grid grid-cols-5 gap-8 mb-8">
        {/* Column 1: Organization Info (spans 2 cols) */}
        <div className="col-span-2 space-y-4">
          {/* Logo + org name */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-400 rounded-lg flex-shrink-0"></div>
            <div className="space-y-1">
              <div className="h-3 bg-blue-300 rounded w-32"></div>
              <div className="h-2 bg-blue-400 rounded w-24"></div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="h-2 bg-blue-400/60 rounded w-full"></div>
            <div className="h-2 bg-blue-400/60 rounded w-full"></div>
            <div className="h-2 bg-blue-400/60 rounded w-4/5"></div>
          </div>

          {/* Contact info list */}
          <div className="space-y-2 pt-4">
            {Array(4)
              .fill(null)
              .map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-400 flex-shrink-0"></div>
                  <div className="h-2 bg-blue-300 rounded flex-1 w-32"></div>
                </div>
              ))}
          </div>
        </div>

        {/* Column 2: Links */}
        <div className="space-y-2">
          <div className="h-3 bg-blue-300 rounded w-24 mb-4"></div>
          {Array(6)
            .fill(null)
            .map((_, i) => (
              <div key={i} className="h-2 bg-blue-400/60 rounded w-full"></div>
            ))}
        </div>

        {/* Column 3: Consumer Info */}
        <div className="space-y-2">
          <div className="h-3 bg-blue-300 rounded w-24 mb-4"></div>
          {Array(6)
            .fill(null)
            .map((_, i) => (
              <div key={i} className="h-2 bg-blue-400/60 rounded w-full"></div>
            ))}
        </div>

        {/* Column 4: Resources + Apps */}
        <div className="space-y-3">
          <div className="h-3 bg-blue-300 rounded w-24"></div>
          {Array(4)
            .fill(null)
            .map((_, i) => (
              <div key={i} className="h-2 bg-blue-400/60 rounded w-full"></div>
            ))}

          {/* App download buttons */}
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

          {/* QR placeholder */}
          <div className="w-16 h-16 bg-white/20 rounded mt-2"></div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-blue-800 pt-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
          {/* Copyright */}
          <div className="h-2 bg-blue-400/60 rounded w-48"></div>

          {/* Credit line */}
          <div className="h-2 bg-blue-400/60 rounded w-56"></div>

          {/* Social icons */}
          <div className="flex gap-2">
            {Array(3)
              .fill(null)
              .map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-blue-800 hover:bg-blue-700 transition"
                ></div>
              ))}
          </div>
        </div>

        {/* Visitor counter */}
        <div className="text-center">
          <div className="h-2 bg-blue-400/60 rounded w-64 mx-auto"></div>
        </div>
      </div>
    </div>
  </footer>
)

/**
 * MAIN WIREFRAME COMPONENT
 */
export default function DesignWireframe() {
  return (
    <div className="min-h-screen bg-white">
      {/* 1. Utility Header Bar */}
      <UtilityHeader />

      {/* 2. Organization Header */}
      <OrganizationHeader />

      {/* 3. Primary Navigation Bar */}
      <PrimaryNavigation />

      {/* 4. Alert Strip */}
      <AlertStrip />

      {/* 5. Hero Section */}
      <HeroSection />

      {/* 6. Quick Services Panel */}
      <QuickServicesPanel />

      {/* 7. Information Dashboard */}
      <InformationDashboard />

      {/* 8. Feature + Coverage Section */}
      <FeatureCoverageSection />

      {/* 9. Trust Indicators Strip */}
      <TrustIndicators />

      {/* 10. Payment Partners Section */}
      <PaymentPartnersSection />

      {/* 11. Footer */}
      <Footer />
    </div>
  )
}
