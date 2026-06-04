import { Link } from 'react-router-dom'
import {
  Droplets,
  Gauge,
  Users,
  ArrowRight,
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Bell,
  Receipt,
  AlertTriangle,
  FileText,
  Download,
  CheckCircle2,
  ChevronRight,
  Waves,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DEMO_CREDENTIALS } from '@/mocks/credentials'

const GOV_BLUE = '#003893'
const GOV_BLUE_LIGHT = '#e8eef8'

const portals = [
  {
    title: 'Meter Reader Portal',
    desc: 'Field staff: capture readings, sync offline data, and view history.',
    icon: Gauge,
    login: '/meter-reader/login',
    cred: DEMO_CREDENTIALS.meterReader,
    accent: 'border-[#003893]/30 bg-white',
    iconBg: 'bg-[#0057b8]',
  },
  {
    title: 'Consumer Portal',
    desc: 'Pay bills, view usage, submit complaints, and manage your account.',
    icon: Users,
    login: '/consumer/login',
    register: '/consumer/register',
    cred: DEMO_CREDENTIALS.consumer,
    accent: 'border-[#003893]/30 bg-white',
    iconBg: 'bg-[#003893]',
  },
]

const quickServices = [
  { icon: Receipt, label: 'Pay Water Bill', href: '/consumer/login' },
  { icon: Users, label: 'Consumer Login', href: '/consumer/login' },
  { icon: AlertTriangle, label: 'Submit Complaint', href: '/consumer/login' },
  { icon: FileText, label: 'Bill Status', href: '/consumer/login' },
  { icon: Download, label: 'Download Forms', href: '#' },
  { icon: Phone, label: 'Emergency', href: 'tel:1660123456' },
]

const stats = [
  { value: '12,456', label: 'Registered Consumers', icon: Users },
  { value: '10,985', label: 'Active Connections', icon: Droplets },
  { value: '18.5 MLD', label: 'Daily Production', icon: Waves },
  { value: '5', label: 'Wards Covered', icon: MapPin },
]

const notices = [
  {
    date: '12 Jun 2025',
    title: 'Scheduled maintenance — Ward 2 & 3',
    tag: 'Important',
    desc: 'Supply may be interrupted on 15 June, 10:00 PM – 4:00 AM for pipeline work.',
  },
  {
    date: '08 Jun 2025',
    title: 'Online bill payment now available',
    tag: 'New',
    desc: 'Pay through eSewa, Khalti, or Fonepay via the Consumer Portal.',
  },
  {
    date: '01 Jun 2025',
    title: 'Updated tariff effective Shrawan 2082',
    tag: null,
    desc: 'Please review the tariff document in the downloads section.',
  },
]

const citizenServices = [
  'New water connection application',
  'Bill payment & payment history',
  'Complaint registration & tracking',
  'Meter reading & consumption view',
  'Profile and contact updates',
  'Service area & supply schedule',
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Government top bar */}
      <div className="text-white text-xs" style={{ background: GOV_BLUE }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span className="font-semibold">Government of Nepal</span>
            <span className="hidden text-blue-200 sm:inline">|</span>
            <span className="hidden text-blue-100 sm:inline">Ministry of Water Supply</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-blue-100">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> Office: Sun–Fri 10:00 AM – 5:00 PM
            </span>
            <a href="tel:014567890" className="flex items-center gap-1 hover:text-white">
              <Phone className="h-3 w-3" /> 01-4567890
            </a>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-blue-100 shadow-sm"
              style={{ background: `linear-gradient(135deg, ${GOV_BLUE}, #0057b8)` }}
            >
              <Droplets className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight" style={{ color: GOV_BLUE }}>
                Smart Water Management System
              </p>
              <p className="text-[11px] text-slate-500">Clean Water, Healthy Life</p>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {['Home', 'Services', 'Notices', 'Portals', 'Contact'].map((item, i) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                  i === 0
                    ? 'text-white'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-[#003893]'
                }`}
                style={i === 0 ? { background: GOV_BLUE } : undefined}
              >
                {item}
              </a>
            ))}
          </nav>
          <Link to="/consumer/login">
            <Button variant="primary" size="sm" className="shadow-sm">
              Consumer Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative overflow-hidden border-b border-blue-100"
        style={{ background: `linear-gradient(180deg, ${GOV_BLUE_LIGHT} 0%, #ffffff 70%)` }}
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full border border-blue-200 px-3 py-1 text-xs font-bold uppercase tracking-wide"
                style={{ color: GOV_BLUE, background: 'white' }}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Supply status: Normal
              </span>
              <h1
                className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl"
                style={{ color: GOV_BLUE }}
              >
                Safe drinking water for our community
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
                The Smart Water Management System supports municipal water operations—billing,
                meter readings, complaints, and citizen self-service—in line with government
                service standards.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/consumer/login">
                  <Button size="lg" variant="primary" className="shadow-md">
                    <Receipt className="h-4 w-4" /> Pay Bill Online
                  </Button>
                </Link>
                <Link to="/consumer/register">
                  <Button size="lg" variant="gov-outline">
                    Register as Consumer
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div
                className="rounded-2xl border-2 border-blue-200 bg-white p-6 shadow-xl shadow-blue-900/10"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#003893]">
                  Quick access portals
                </p>
                <div className="mt-4 space-y-3">
                  {portals.map((p) => (
                    <Link
                      key={p.title}
                      to={p.login}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-[#003893] hover:bg-blue-50/50"
                    >
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${p.iconBg} text-white`}>
                        <p.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500">Sign in →</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#003893]" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="border-b border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#003893]">
            Quick services
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {quickServices.map((s) => {
              const className =
                'group flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-center transition hover:border-[#003893] hover:bg-[#e8eef8] hover:shadow-md'
              const inner = (
                <>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-blue-100 bg-white text-[#003893] transition group-hover:bg-[#003893] group-hover:text-white">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <span className="mt-2 text-xs font-bold text-slate-700 group-hover:text-[#003893]">
                    {s.label}
                  </span>
                </>
              )
              return s.href.startsWith('tel') ? (
                <a key={s.label} href={s.href} className={className}>
                  {inner}
                </a>
              ) : (
                <Link key={s.label} to={s.href} className={className}>
                  {inner}
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10" style={{ background: GOV_BLUE }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center text-white">
                <s.icon className="mx-auto h-8 w-8 text-blue-200 opacity-90" />
                <p className="mt-2 text-2xl font-extrabold sm:text-3xl">{s.value}</p>
                <p className="mt-1 text-xs font-medium text-blue-100 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portals — main CTA */}
      <section id="portals" className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#003893]">
              Online portals
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Sign in to your workspace
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-slate-600">
              Administration, meter readers, and consumers each use a dedicated secure portal.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {portals.map((p) => (
              <div
                key={p.title}
                className={`flex flex-col rounded-2xl border-2 p-6 shadow-sm transition hover:shadow-lg ${p.accent}`}
              >
                <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${p.iconBg} text-white shadow-md`}>
                  <p.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-[#003893]">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.desc}</p>
                <div className="mt-4 rounded-lg border border-blue-100 bg-white px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[#003893]">Demo login</p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                    {p.cred.email} / {p.cred.password}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to={p.login} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full">
                      Sign in <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  {'register' in p && p.register && (
                    <Link to={p.register}>
                      <Button variant="gov-outline" size="sm">
                        Register
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services + Notices */}
      <section id="services" className="border-t border-slate-200 py-14" style={{ background: '#f8fafc' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#003893]">
                <CheckCircle2 className="h-5 w-5" />
                Citizen services
              </h2>
              <p className="mt-1 text-sm text-slate-500">Available through the Consumer Portal</p>
              <ul className="mt-5 space-y-3">
                {citizenServices.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#003893]" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/consumer/login" className="mt-6 inline-block">
                <Button variant="primary" size="sm">
                  Open Consumer Portal
                </Button>
              </Link>
            </div>

            <div id="notices" className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 text-white" style={{ background: GOV_BLUE }}>
                <h2 className="flex items-center gap-2 font-extrabold">
                  <Bell className="h-5 w-5" />
                  Notices & announcements
                </h2>
                <span className="text-xs text-blue-200">View all</span>
              </div>
              <div className="divide-y divide-slate-100">
                {notices.map((n) => (
                  <article key={n.title} className="px-6 py-4 hover:bg-blue-50/30 transition">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">{n.date}</span>
                      {n.tag && (
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold text-white ${
                            n.tag === 'Important' ? 'bg-red-600' : 'bg-[#003893]'
                          }`}
                        >
                          {n.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-bold text-slate-900">{n.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{n.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supply schedule + emergency */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border-2 border-[#003893]/20 bg-[#e8eef8] p-6 md:col-span-1">
              <h3 className="font-extrabold text-[#003893]">Water supply schedule</h3>
              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-lg bg-white p-3 border border-blue-100">
                  <p className="font-bold text-orange-700">☀️ Summer (Apr – Sep)</p>
                  <p className="mt-1 text-slate-600">Morning 5:00 – 8:00 · Evening 5:00 – 8:00</p>
                </div>
                <div className="rounded-lg bg-white p-3 border border-blue-100">
                  <p className="font-bold text-[#003893]">❄️ Winter (Oct – Mar)</p>
                  <p className="mt-1 text-slate-600">Morning 6:00 – 9:00 · Evening 4:00 – 7:00</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-1">
              <h3 className="font-extrabold text-[#003893]">Payment partners</h3>
              <p className="mt-2 text-sm text-slate-600">
                Pay your water bill online via eSewa, Khalti, Fonepay, or ConnectIPS through the
                Consumer Portal.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {['eSewa', 'Khalti', 'Fonepay', 'ConnectIPS'].map((name) => (
                  <span
                    key={name}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-6 md:col-span-1">
              <h3 className="flex items-center gap-2 font-extrabold text-red-800">
                <Phone className="h-5 w-5" />
                Emergency hotline
              </h3>
              <p className="mt-2 text-sm text-red-900/80">Pipeline leaks & supply failures — 24/7</p>
              <a
                href="tel:1660123456"
                className="mt-4 block text-3xl font-extrabold text-red-700 hover:text-red-800"
              >
                1660-123456
              </a>
              <p className="mt-2 text-xs text-red-600">Office: 01-4567890 (working hours)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="border-t border-slate-200 py-12" style={{ background: GOV_BLUE_LIGHT }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-xl font-extrabold text-[#003893]">Contact us</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-[#003893]" />
              <div className="text-sm text-slate-700">
                <p className="font-bold text-slate-900">Office address</p>
                <p className="mt-1">Water Supply Office, Municipality, District, Nepal</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 shrink-0 text-[#003893]" />
              <div className="text-sm">
                <p className="font-bold text-slate-900">Email</p>
                <a href="mailto:info@watersupply.gov.np" className="mt-1 text-[#003893] hover:underline">
                  info@watersupply.gov.np
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 shrink-0 text-[#003893]" />
              <div className="text-sm text-slate-700">
                <p className="font-bold text-slate-900">Office hours</p>
                <p className="mt-1">Sunday – Friday, 10:00 AM – 5:00 PM</p>
                <p className="text-red-600 font-medium">Saturday: Closed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-white text-sm" style={{ background: '#001a4d' }}>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3">
              <Droplets className="h-8 w-8 text-blue-300" />
              <div>
                <p className="font-bold">Smart Water Management System</p>
                <p className="text-xs text-blue-300">© {new Date().getFullYear()} Municipal Water Utility</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-xs text-blue-300">
              <Link to="/meter-reader/login" className="hover:text-white">Meter Reader</Link>
              <Link to="/consumer/login" className="hover:text-white">Consumer</Link>
              <a href="#" className="hover:text-white">Privacy</a>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-blue-400/80">
            Frontend demonstration — connect to Laravel API when backend integration is complete.
          </p>
        </div>
      </footer>
    </div>
  )
}
