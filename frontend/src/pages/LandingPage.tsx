import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Droplets, Users, Phone, Mail, Globe, CheckCircle,
  ArrowRight, ChevronRight, Receipt, AlertTriangle, FileText,
  MapPin, Clock, Download, Bell, Gauge, Info,
  Wrench, RefreshCw, ShieldCheck, Search,
  Building2, Waves, FlaskConical, Play,
} from 'lucide-react'

// ─── Payment Gateway SVG Logos ────────────────────────────────────────────
const EsewaLogo = () => (
  <svg viewBox="0 0 80 28" className="h-7 w-auto" fill="none">
    <rect width="80" height="28" rx="4" fill="#60BB46"/>
    <text x="8" y="20" fontFamily="Arial" fontWeight="bold" fontSize="14" fill="white">eSewa</text>
  </svg>
)
const KhaltiLogo = () => (
  <svg viewBox="0 0 80 28" className="h-7 w-auto" fill="none">
    <rect width="80" height="28" rx="4" fill="#5C2D91"/>
    <text x="8" y="20" fontFamily="Arial" fontWeight="bold" fontSize="14" fill="white">Khalti</text>
  </svg>
)
const FonepayLogo = () => (
  <svg viewBox="0 0 90 28" className="h-7 w-auto" fill="none">
    <rect width="90" height="28" rx="4" fill="#E31E24"/>
    <text x="6" y="20" fontFamily="Arial" fontWeight="bold" fontSize="13" fill="white">fonepay</text>
  </svg>
)
const ConnectIPSLogo = () => (
  <svg viewBox="0 0 100 28" className="h-7 w-auto" fill="none">
    <rect width="100" height="28" rx="4" fill="#003893"/>
    <text x="6" y="20" fontFamily="Arial" fontWeight="bold" fontSize="11" fill="white">ConnectIPS</text>
  </svg>
)
const VisaLogo = () => (
  <svg viewBox="0 0 60 28" className="h-7 w-auto" fill="none">
    <rect width="60" height="28" rx="4" fill="#1A1F71"/>
    <text x="8" y="20" fontFamily="Arial" fontWeight="bold" fontSize="16" fill="white" fontStyle="italic">VISA</text>
  </svg>
)
const MastercardLogo = () => (
  <svg viewBox="0 0 60 28" className="h-7 w-auto" fill="none">
    <rect width="60" height="28" rx="4" fill="#EB001B"/>
    <circle cx="22" cy="14" r="10" fill="#EB001B"/>
    <circle cx="38" cy="14" r="10" fill="#F79E1B"/>
    <ellipse cx="30" cy="14" rx="5" ry="10" fill="#FF5F00"/>
  </svg>
)

// ─── Nepal Flag SVG ───────────────────────────────────────────────────────
const NepalFlag = () => (
  <svg viewBox="0 0 16 20" className="h-5 w-auto" fill="none">
    <polygon points="0,0 16,6 0,12" fill="#003893" stroke="#DC143C" strokeWidth="1"/>
    <polygon points="0,8 13,14 0,20" fill="#DC143C" stroke="#003893" strokeWidth="0.5"/>
  </svg>
)

// ─── Data ─────────────────────────────────────────────────────────────────
const quickActions = [
  { icon: Receipt,       label: 'Pay Water Bill',           sub: 'Pay online securely',       color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200' },
  { icon: Droplets,      label: 'New Connection',           sub: 'Apply for new connection',  color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
  { icon: AlertTriangle, label: 'Submit Complaint',         sub: 'Report an issue quickly',   color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
  { icon: Search,        label: 'Check Status',             sub: 'Track your application',    color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  { icon: Download,      label: 'Download Forms',           sub: 'Get required forms',        color: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-200' },
  { icon: Phone,         label: 'Emergency Contact',        sub: 'Get help in emergencies',   color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200' },
]

const stats = [
  { icon: Users,     label: 'Total Consumers',          value: '12,456',   color: 'text-blue-600',   bg: 'bg-blue-50' },
  { icon: Droplets,  label: 'Active Water Connections', value: '10,985',   color: 'text-green-600',  bg: 'bg-green-50' },
  { icon: Waves,     label: 'Daily Water Production',   value: '18.5 MLD', color: 'text-cyan-600',   bg: 'bg-cyan-50' },
  { icon: Building2, label: 'Water Reservoirs',         value: '8',        color: 'text-purple-600', bg: 'bg-purple-50' },
  { icon: MapPin,    label: 'Wards Covered',            value: '5',        color: 'text-teal-600',   bg: 'bg-teal-50' },
  { icon: Clock,     label: 'Avg. Daily Supply',        value: '6–8 Hrs',  color: 'text-orange-600', bg: 'bg-orange-50' },
]

const services = [
  { icon: Droplets,      label: 'New Water Connection',  desc: 'Apply online for a new residential or commercial connection.' },
  { icon: RefreshCw,     label: 'Connection Transfer',   desc: 'Transfer ownership of an existing connection.' },
  { icon: Gauge,         label: 'Meter Replacement',     desc: 'Request replacement of damaged or faulty meters.' },
  { icon: Receipt,       label: 'Bill Payment',          desc: 'Pay water bills online via eSewa, Khalti, or bank.' },
  { icon: AlertTriangle, label: 'Complaint Registration',desc: 'Submit service complaints and track progress.' },
  { icon: FlaskConical,  label: 'Water Quality Request', desc: 'Request water quality testing for your area.' },
  { icon: Wrench,        label: 'Reconnection Request',  desc: 'Apply for reconnection after disconnection.' },
  { icon: ShieldCheck,   label: 'Service Verification',  desc: 'Verify consumer details and connection information.' },
]

const notices = [
  { date: 'MAY 12', year: '2025', title: 'Scheduled Maintenance Notice', desc: 'Water supply will be temporarily interrupted on May 15 from 10:00 PM to 4:00 AM due to pipeline maintenance work.', tag: 'New', ago: '2 days ago' },
  { date: 'MAY 10', year: '2025', title: 'Tariff Update Notice',         desc: 'New water tariff rates effective from Shrawan 2082. Please check the tariff section for more details.',              tag: '',    ago: '4 days ago' },
  { date: 'MAY 08', year: '2025', title: 'Public Information Notice',    desc: 'Consumers are requested to update their contact information for better service delivery.',                           tag: '',    ago: '6 days ago' },
]

const downloads = [
  { name: 'New Connection Form',      size: '245 KB' },
  { name: 'Ownership Transfer Form',  size: '180 KB' },
  { name: 'Complaint Form',           size: '120 KB' },
  { name: 'Water Tariff Document',    size: '310 KB' },
  { name: 'Annual Report 2080/81',    size: '2.1 MB' },
  { name: 'Consumer Guidelines',      size: '450 KB' },
]

const faqs = [
  { q: 'How can I pay my bill?',                        a: 'Pay online through our portal using eSewa, Khalti, Fonepay, or ConnectIPS. You can also visit the committee office.' },
  { q: 'How do I apply for a new connection?',          a: 'Submit an online application through the Citizen Portal or visit the office with required documents.' },
  { q: 'What should I do if there is no water supply?', a: 'Contact the emergency support number 9851XXXXXX or submit a complaint through the portal.' },
  { q: 'How can I report a leakage?',                   a: 'Submit a complaint through the portal or call the 24/7 hotline 1660-123456.' },
  { q: 'How do I check my bill online?',                a: 'Enter your Consumer ID or Meter Number in the Quick Bill Payment section on this page.' },
]

const waterQuality = [
  { label: 'pH Level',       value: '7.2',      unit: '',      good: true,  range: 'Normal: 6.5–8.5' },
  { label: 'Turbidity',      value: '0.35',     unit: 'NTU',   good: true,  range: 'Limit: < 1 NTU' },
  { label: 'Chlorine Level', value: '0.6',      unit: 'ppm',   good: true,  range: 'Normal: 0.2–1.0' },
  { label: 'Quality Rating', value: 'Safe',     unit: '',      good: true,  range: 'WHO Standard' },
]

const wardColors = [
  { color: 'bg-blue-500',   label: 'Ward 1' },
  { color: 'bg-green-500',  label: 'Ward 2' },
  { color: 'bg-yellow-500', label: 'Ward 3' },
  { color: 'bg-orange-500', label: 'Ward 4' },
  { color: 'bg-purple-500', label: 'Ward 5' },
  { color: 'bg-red-400',    label: 'Reservoir' },
  { color: 'bg-slate-500',  label: 'Main Pipeline' },
  { color: 'bg-cyan-500',   label: 'Service Zones' },
]


// ─── Component ────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [supplyStatus] = useState<'normal' | 'maintenance' | 'emergency'>('normal')
  const [billId, setBillId] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const statusConfig = {
    normal:      { dot: 'bg-green-500 animate-pulse', text: '🟢 Normal Operation',       msg: 'All service areas are receiving water supply according to schedule.',  cls: 'bg-green-50 border-green-300 text-green-800' },
    maintenance: { dot: 'bg-yellow-500 animate-pulse', text: '🟡 Maintenance Ongoing',   msg: 'Water supply may be affected in selected wards.',                       cls: 'bg-yellow-50 border-yellow-300 text-yellow-800' },
    emergency:   { dot: 'bg-red-500 animate-pulse',    text: '🔴 Emergency Interruption',msg: 'Emergency pipeline repair in progress. Please conserve water.',         cls: 'bg-red-50 border-red-300 text-red-800' },
  }
  const status = statusConfig[supplyStatus]

  return (
    <div className="min-h-screen bg-white text-slate-800" style={{ fontFamily: "'Segoe UI', system-ui, sans-serif" }}>

      {/* ══ GOVERNMENT TOP BAR ══════════════════════════════════════════════ */}
      <div className="bg-[#003893] text-white text-xs py-1.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <NepalFlag />
            <span className="font-semibold">Government of Nepal</span>
            <span className="text-blue-300 hidden sm:inline">|</span>
            <span className="text-blue-200 hidden sm:inline">Ministry of Water Supply</span>
          </div>
          <div className="flex items-center gap-4 text-blue-200">
            <span className="hidden md:flex items-center gap-1.5">
              <Clock className="h-3 w-3" /> Office: 10:00 AM – 5:00 PM
            </span>
            <a href="tel:014567890" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone className="h-3 w-3" /> 01-4567890
            </a>
          </div>
        </div>
      </div>

      {/* ══ HEADER ══════════════════════════════════════════════════════════ */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-[68px]">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#003893] to-[#0066cc] shadow-md border-2 border-blue-100">
                <Droplets className="h-7 w-7 text-white" />
                <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-green-500 border-2 border-white flex items-center justify-center">
                  <CheckCircle className="h-2.5 w-2.5 text-white" />
                </div>
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#003893] leading-tight">Drinking Water & Sanitation</p>
                <p className="text-sm font-extrabold text-[#003893] leading-tight">Consumer Committee</p>
                <p className="text-[10px] text-slate-500 font-medium">Clean Water, Healthy Life</p>
              </div>
            </div>

            {/* Nav */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {['Home','About Us','Services','Payment','Notices','Information','Contact Us'].map((item, i) => (
                <a key={item} href="#"
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${i === 0 ? 'bg-[#003893] text-white' : 'text-slate-600 hover:text-[#003893] hover:bg-blue-50'}`}>
                  {item}
                </a>
              ))}
            </nav>

            {/* Emergency + Login */}
            <div className="flex items-center gap-2">
              <a href="tel:1660123456"
                className="hidden sm:flex items-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 text-white px-3 py-2 text-xs font-bold transition-colors shadow-sm">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <Phone className="h-3.5 w-3.5" />
                </div>
                <div className="leading-tight">
                  <div className="text-[10px] text-green-200">Emergency Hotline</div>
                  <div className="font-extrabold">1660-123456</div>
                </div>
              </a>
              <Link to="/login">
                <Button variant="primary" size="sm" className="shadow-sm">Admin Login</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>


      {/* ══ HERO ════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden min-h-[380px] flex items-center">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1548407260-da850faa41e3?w=1600&q=80"
            alt="Water infrastructure"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003893]/90 via-[#003893]/75 to-[#003893]/30" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Left text */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 px-3 py-1.5 text-xs text-blue-100 mb-5">
                <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                Water Supply: Normal Operation
              </div>
              <h1 className="text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4">
                Clean Water,<br />
                <span className="text-green-300">Better Life</span>
              </h1>
              <p className="text-blue-100 text-base leading-relaxed mb-8 max-w-md">
                Providing safe, reliable, and sustainable drinking water services to our community. Your health is our priority.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/citizen-portal">
                  <Button size="lg" className="bg-white text-[#003893] hover:bg-blue-50 font-bold rounded-lg shadow-lg">
                    Citizen Portal <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-lg font-bold">
                  <Receipt className="h-4 w-4" /> Pay Water Bill
                </Button>
                <Button size="lg" className="bg-white/10 hover:bg-white/20 border border-white/30 text-white rounded-lg">
                  <Play className="h-4 w-4 fill-white" /> Watch Demo
                </Button>
              </div>
            </div>

            {/* Right: water tower image card */}
            <div className="hidden lg:flex justify-end">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 w-80 h-64">
                <img
                  src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&q=80"
                  alt="Water tower"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#003893]/80 to-transparent p-4">
                  <p className="text-white text-xs font-bold">Municipal Water Tower</p>
                  <p className="text-blue-200 text-[10px]">Capacity: 500,000 Liters</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ QUICK ACTIONS ═══════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Actions</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickActions.map((a) => (
              <button key={a.label}
                className={`flex flex-col items-center gap-2.5 rounded-xl border-2 ${a.border} ${a.bg} p-4 text-center hover:shadow-lg transition-all group cursor-pointer active:scale-95`}>
                <div className={`flex h-12 w-12 items-center justify-center rounded-full bg-white border-2 ${a.border} shadow-sm group-hover:scale-110 transition-transform`}>
                  <a.icon className={`h-5 w-5 ${a.color}`} />
                </div>
                <div>
                  <p className={`text-xs font-bold ${a.color} leading-tight`}>{a.label}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{a.sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ══ STATS BAR ═══════════════════════════════════════════════════════ */}
      <section className="bg-gradient-to-r from-[#f0f4ff] to-[#f8faff] border-b border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {stats.map((s, i) => (
              <div key={s.label} className={`flex items-center gap-3 ${i < 5 ? 'lg:border-r lg:border-slate-200 lg:pr-5' : ''}`}>
                <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${s.bg} shadow-sm`}>
                  <s.icon className={`h-6 w-6 ${s.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-slate-900 leading-tight">{s.value}</p>
                  <p className="text-[10px] text-slate-500 leading-tight font-medium">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ══ SCHEDULE + STATUS + ABOUT ═══════════════════════════════════════ */}
      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-3 gap-5">

            {/* Water Supply Schedule */}
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Water Supply Schedule</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="rounded-xl bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 p-4">
                  <p className="text-xs font-bold text-orange-700 mb-3 flex items-center gap-2">
                    <span className="text-base">☀️</span> Summer Schedule (Apr – Sep)
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-orange-100">
                      <span className="text-slate-500 font-medium">🌅 Morning</span>
                      <span className="font-bold text-orange-700">5:00 AM – 8:00 AM</span>
                    </div>
                    <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-orange-100">
                      <span className="text-slate-500 font-medium">🌆 Evening</span>
                      <span className="font-bold text-orange-700">5:00 PM – 8:00 PM</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 p-4">
                  <p className="text-xs font-bold text-blue-700 mb-3 flex items-center gap-2">
                    <span className="text-base">❄️</span> Winter Schedule (Oct – Mar)
                  </p>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-blue-100">
                      <span className="text-slate-500 font-medium">🌅 Morning</span>
                      <span className="font-bold text-blue-700">6:00 AM – 9:00 AM</span>
                    </div>
                    <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-blue-100">
                      <span className="text-slate-500 font-medium">🌆 Evening</span>
                      <span className="font-bold text-blue-700">4:00 PM – 7:00 PM</span>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 italic text-center">* Schedule may change during maintenance or emergencies.</p>
              </div>
            </div>

            {/* Water Supply Status */}
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <Droplets className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Water Supply Status</h3>
              </div>
              <div className="p-4 space-y-4">
                <div className={`rounded-xl border-2 ${status.cls} p-5 text-center`}>
                  <p className="font-extrabold text-base mb-2">{status.text}</p>
                  <p className="text-xs leading-relaxed">{status.msg}</p>
                </div>
                <p className="text-[10px] text-slate-400 text-center">Last Updated: May 12, 2025 08:30 AM</p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-600 mb-2">Status Legend:</p>
                  {[
                    { dot: 'bg-green-500',  label: 'Normal Operation',       sub: 'All areas supplied' },
                    { dot: 'bg-yellow-500', label: 'Maintenance Ongoing',    sub: 'Some areas affected' },
                    { dot: 'bg-red-500',    label: 'Emergency Interruption', sub: 'Repair in progress' },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center gap-2.5 text-xs text-slate-600">
                      <span className={`h-3 w-3 rounded-full ${s.dot} flex-shrink-0`} />
                      <div>
                        <span className="font-semibold">{s.label}</span>
                        <span className="text-slate-400 ml-1">— {s.sub}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* About Us */}
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <Info className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">About Us</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="rounded-xl overflow-hidden h-28">
                  <img
                    src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80"
                    alt="Water committee"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our committee is responsible for the distribution of safe drinking water, maintenance of water infrastructure, sanitation management, and consumer services within our service area.
                </p>
                <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
                  <p className="text-xs font-bold text-blue-700 mb-1 flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5" /> Our Mission
                  </p>
                  <p className="text-xs text-slate-600">Provide clean, safe, and affordable drinking water to every household.</p>
                </div>
                <div className="rounded-lg bg-green-50 border border-green-100 p-3">
                  <p className="text-xs font-bold text-green-700 mb-1 flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5" /> Our Vision
                  </p>
                  <p className="text-xs text-slate-600">A healthy community with reliable water and sanitation services.</p>
                </div>
                <button className="flex items-center gap-1.5 text-xs font-bold text-[#003893] hover:underline">
                  Read More About Us <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ══ OUR SERVICES ════════════════════════════════════════════════════ */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-bold text-[#003893] uppercase tracking-widest mb-2">Our Services</p>
            <div className="flex items-center justify-center gap-4 mb-2">
              <div className="h-px flex-1 max-w-[100px] bg-gradient-to-r from-transparent to-slate-300" />
              <h2 className="text-2xl font-extrabold text-slate-900">Citizen Services</h2>
              <div className="h-px flex-1 max-w-[100px] bg-gradient-to-l from-transparent to-slate-300" />
            </div>
            <p className="text-sm text-slate-500">Everything you need, available online 24/7</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((s) => (
              <div key={s.label}
                className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-lg hover:border-[#003893] transition-all group cursor-pointer">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 border border-blue-100 mb-4 group-hover:bg-[#003893] transition-colors shadow-sm">
                  <s.icon className="h-6 w-6 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{s.label}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">{s.desc}</p>
                <span className="text-xs font-bold text-[#003893] flex items-center gap-1 group-hover:gap-2 transition-all">
                  Apply Now <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="primary" size="lg" className="shadow-md">
              View All Services <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* ══ NOTICES + WATER QUALITY + ONLINE SERVICES ═══════════════════════ */}
      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-3 gap-5">

            {/* Notices */}
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-white" />
                  <h3 className="text-white font-bold text-sm">Notices & Announcements</h3>
                </div>
                <button className="text-blue-200 text-xs hover:text-white flex items-center gap-1 transition-colors">
                  View All <ChevronRight className="h-3 w-3" />
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {notices.map((n) => (
                  <div key={n.title} className="p-4 hover:bg-blue-50/50 transition-colors cursor-pointer group">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex flex-col items-center rounded-lg bg-[#003893] text-white px-2 py-1 min-w-[40px] text-center">
                          <span className="text-[10px] font-bold leading-tight">{n.date.split(' ')[0]}</span>
                          <span className="text-[9px] text-blue-200 leading-tight">{n.date.split(' ')[1]}</span>
                          <span className="text-[9px] text-blue-300 leading-tight">{n.year}</span>
                        </div>
                        {n.tag && (
                          <span className="text-[10px] font-bold text-white bg-red-500 rounded-full px-2 py-0.5 animate-pulse">{n.tag}</span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.ago}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mb-1 group-hover:text-[#003893] transition-colors">{n.title}</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{n.desc}</p>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-slate-50 border-t border-slate-200">
                <button className="w-full text-xs font-bold text-[#003893] hover:underline flex items-center justify-center gap-1">
                  View All Notices <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Water Quality */}
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Water Quality Information</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-600">Latest Status (May 10, 2025)</p>
                  <span className="text-[10px] bg-green-100 text-green-700 border border-green-200 rounded-full px-2 py-0.5 font-bold">WHO Certified</span>
                </div>
                <div className="space-y-2">
                  {waterQuality.map((q) => (
                    <div key={q.label} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-semibold text-slate-700">{q.label}</span>
                        <span className={`text-xs font-extrabold ${q.good ? 'text-green-600' : 'text-red-600'}`}>
                          {q.value}{q.unit && <span className="text-[10px] font-normal ml-0.5">{q.unit}</span>}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">{q.range}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl bg-green-50 border-2 border-green-300 p-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 flex-shrink-0">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-green-700">✅ Safe for Consumption</p>
                    <p className="text-[10px] text-green-600">All parameters within safe limits</p>
                  </div>
                </div>
                <div className="rounded-lg overflow-hidden h-24">
                  <img
                    src="https://images.unsplash.com/photo-1559825481-12a05cc00344?w=400&q=80"
                    alt="Clean water"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Quick Online Services */}
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <Globe className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Quick Online Services</h3>
              </div>
              <div className="p-4 space-y-3">
                {/* Quick Bill Payment */}
                <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-[#003893] flex items-center gap-1.5">
                    <Receipt className="h-3.5 w-3.5" /> Quick Bill Payment
                  </p>
                  <input
                    className="w-full rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs focus:border-[#003893] focus:outline-none focus:ring-2 focus:ring-[#003893]/20"
                    placeholder="Enter Consumer ID / Meter No."
                    value={billId}
                    onChange={(e) => setBillId(e.target.value)}
                  />
                  <Button variant="primary" size="sm" className="w-full justify-center font-bold">
                    Pay Now <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  {/* Payment logos */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <EsewaLogo />
                    <KhaltiLogo />
                    <FonepayLogo />
                  </div>
                </div>
                {/* Bill Status */}
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-green-600" /> Bill Status
                  </p>
                  <p className="text-[11px] text-slate-500">View your current bill, due amount and payment history.</p>
                  <Button variant="gov-outline" size="sm" className="w-full justify-center text-xs font-bold">
                    View Bill Details
                  </Button>
                </div>
                {/* Application Tracking */}
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Search className="h-3.5 w-3.5 text-purple-600" /> Application Tracking
                  </p>
                  <p className="text-[11px] text-slate-500">Track status of your applications and complaints.</p>
                  <Button variant="gov-outline" size="sm" className="w-full justify-center text-xs font-bold">
                    Track Status
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ══ DOWNLOADS + MAP + EMERGENCY + OFFICE ════════════════════════════ */}
      <section className="py-10 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-4 gap-5">

            {/* Downloads */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <Download className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Public Documents</h3>
              </div>
              <div className="p-3 space-y-1.5">
                {downloads.map((d) => (
                  <button key={d.name}
                    className="w-full flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 px-3 py-2.5 transition-colors group">
                    <span className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <div className="flex h-7 w-7 items-center justify-center rounded bg-red-100 border border-red-200 flex-shrink-0">
                        <FileText className="h-3.5 w-3.5 text-red-500" />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-800 leading-tight">{d.name}</p>
                        <p className="text-[10px] text-slate-400">{d.size}</p>
                      </div>
                    </span>
                    <Download className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* Service Area Map */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Service Area Map</h3>
              </div>
              <div className="p-3 space-y-2">
                <div className="rounded-lg overflow-hidden border border-slate-200 h-40 relative">
                  <img
                    src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&q=80"
                    alt="Service area map"
                    className="h-full w-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white/90 rounded-lg px-3 py-2 text-center shadow">
                      <MapPin className="h-5 w-5 text-[#003893] mx-auto mb-1" />
                      <p className="text-xs font-bold text-[#003893]">5 Wards Covered</p>
                      <p className="text-[10px] text-slate-500">Click to view interactive map</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {wardColors.map((w) => (
                    <div key={w.label} className="flex items-center gap-1.5 text-[10px] text-slate-600 font-medium">
                      <span className={`h-3 w-3 rounded-sm ${w.color} flex-shrink-0`} />
                      {w.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Emergency Contacts */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="bg-red-600 px-4 py-3 flex items-center gap-2">
                <Phone className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Emergency Contacts</h3>
              </div>
              <div className="p-3 space-y-2">
                {[
                  { icon: Building2,    label: 'Office',             value: '01-4567890',  color: 'text-blue-600' },
                  { icon: Wrench,       label: 'Technical Support',  value: '9841234567',  color: 'text-green-600' },
                  { icon: AlertTriangle,label: 'Pipeline Emergency', value: '9851234567',  color: 'text-orange-600' },
                ].map((c) => (
                  <a key={c.label} href={`tel:${c.value}`}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-red-50 hover:border-red-200 px-3 py-2.5 transition-colors group">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-200 flex-shrink-0">
                      <c.icon className={`h-4 w-4 ${c.color}`} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">{c.label}</p>
                      <p className="text-xs font-extrabold text-slate-900 group-hover:text-red-600 transition-colors">{c.value}</p>
                    </div>
                  </a>
                ))}
                <a href="tel:1660123456"
                  className="block rounded-xl bg-gradient-to-r from-red-600 to-red-700 p-4 text-center hover:from-red-700 hover:to-red-800 transition-colors shadow-md">
                  <p className="text-white text-[10px] font-semibold mb-0.5">24/7 Emergency Hotline</p>
                  <p className="text-white text-xl font-extrabold flex items-center justify-center gap-2">
                    <Phone className="h-5 w-5" /> 1660-123456
                  </p>
                  <p className="text-red-200 text-[10px] mt-0.5">Free call from any network</p>
                </a>
              </div>
            </div>

            {/* Office Information */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="bg-[#003893] px-4 py-3 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-white" />
                <h3 className="text-white font-bold text-sm">Office Information</h3>
              </div>
              <div className="p-3 space-y-3">
                <div className="rounded-xl overflow-hidden h-24">
                  <img
                    src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80"
                    alt="Office building"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-100 p-3">
                  <p className="text-xs font-bold text-blue-700 mb-2 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Office Hours
                  </p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Sunday – Friday</span>
                      <span className="font-bold text-slate-900">10:00 AM – 5:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Saturday</span>
                      <span className="font-bold text-red-500">Closed</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5">Closed on Public Holidays</p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                  <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-red-500" /> Address
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Water Supply Office<br />
                    Municipality Name<br />
                    District, Nepal
                  </p>
                </div>
                <div className="space-y-1.5">
                  <a href="mailto:info@watersupply.gov.np" className="flex items-center gap-2 text-xs text-slate-600 hover:text-[#003893] transition-colors">
                    <Mail className="h-3.5 w-3.5 text-blue-500" /> info@watersupply.gov.np
                  </a>
                  <a href="#" className="flex items-center gap-2 text-xs text-slate-600 hover:text-[#003893] transition-colors">
                    <Globe className="h-3.5 w-3.5 text-blue-500" /> www.watersupply.gov.np
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ══ PAYMENT METHODS ═════════════════════════════════════════════════ */}
      <section className="py-10 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-6">
            <p className="text-xs font-bold text-[#003893] uppercase tracking-widest mb-1">Online Payment</p>
            <h2 className="text-xl font-extrabold text-slate-900">We Accept All Major Payment Methods</h2>
            <p className="text-sm text-slate-500 mt-1">Pay your water bill securely using your preferred payment method</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {[
              { Logo: EsewaLogo,      name: 'eSewa',       desc: 'Digital Wallet',    color: 'border-green-200 bg-green-50' },
              { Logo: KhaltiLogo,     name: 'Khalti',      desc: 'Digital Wallet',    color: 'border-purple-200 bg-purple-50' },
              { Logo: FonepayLogo,    name: 'Fonepay',     desc: 'Mobile Payment',    color: 'border-red-200 bg-red-50' },
              { Logo: ConnectIPSLogo, name: 'ConnectIPS',  desc: 'Bank Transfer',     color: 'border-blue-200 bg-blue-50' },
              { Logo: VisaLogo,       name: 'Visa',        desc: 'Credit/Debit Card', color: 'border-indigo-200 bg-indigo-50' },
              { Logo: MastercardLogo, name: 'Mastercard',  desc: 'Credit/Debit Card', color: 'border-orange-200 bg-orange-50' },
            ].map(({ Logo, name, desc, color }) => (
              <div key={name} className={`flex flex-col items-center gap-2 rounded-xl border-2 ${color} px-5 py-4 min-w-[110px] hover:shadow-md transition-all cursor-pointer`}>
                <Logo />
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-800">{name}</p>
                  <p className="text-[10px] text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-3.5 w-3.5 text-green-600" />
            </div>
            <span>All transactions are secured with 256-bit SSL encryption</span>
          </div>
        </div>
      </section>

      {/* ══ FAQ ═════════════════════════════════════════════════════════════ */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-bold text-[#003893] uppercase tracking-widest mb-2">FAQ</p>
            <h2 className="text-2xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-2">
            {faqs.map((f, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-blue-50 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="flex items-center gap-3 text-sm font-bold text-slate-900">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#003893] text-white text-[10px] font-extrabold">
                      {i + 1}
                    </span>
                    {f.q}
                  </span>
                  <ChevronRight className={`h-4 w-4 text-slate-400 flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 pl-14">
                    <p className="text-sm text-slate-600 leading-relaxed">{f.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA BANNER ══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-14 bg-gradient-to-r from-[#003893] to-[#0066cc]">
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://images.unsplash.com/photo-1559825481-12a05cc00344?w=1400&q=60"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 border-2 border-white/30 flex-shrink-0">
                <Droplets className="h-8 w-8 text-blue-200" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-white">Save Water Today for a Better Tomorrow</h2>
                <p className="text-blue-200 text-sm mt-1">Let's work together for a sustainable and healthy community.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="bg-white text-[#003893] hover:bg-blue-50 font-bold rounded-lg shadow-lg">
                <Receipt className="h-4 w-4" /> Pay Bill Online
              </Button>
              <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-lg font-bold">
                <AlertTriangle className="h-4 w-4" /> Report Leakage / Issue
              </Button>
            </div>
          </div>
        </div>
      </section>


      {/* ══ FOOTER ══════════════════════════════════════════════════════════ */}
      <footer className="bg-[#001a4d] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 border-2 border-white/20">
                  <Droplets className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-white leading-tight">Drinking Water &</p>
                  <p className="text-sm font-extrabold text-white leading-tight">Sanitation Committee</p>
                  <p className="text-[10px] text-blue-300 font-medium">Clean Water, Healthy Life</p>
                </div>
              </div>
              <p className="text-xs text-blue-300 leading-relaxed">
                We are committed to providing safe, reliable and sustainable water services to every household in our service area.
              </p>
              {/* Social */}
              <div className="flex items-center gap-2">
                <a href="#" aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 hover:bg-blue-500 transition-colors shadow-sm">
                  <svg className="h-4 w-4 fill-white" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
                <a href="#" aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 hover:bg-red-500 transition-colors shadow-sm">
                  <svg className="h-4 w-4 fill-white" viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>
                </a>
                <a href="#" aria-label="Website"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 hover:bg-teal-500 transition-colors shadow-sm">
                  <Globe className="h-4 w-4 text-white" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <p className="text-sm font-extrabold text-white mb-4 pb-2 border-b border-white/10">Quick Links</p>
              <ul className="space-y-2">
                {['Home', 'Services', 'Bill Payment', 'Notices', 'Downloads', 'Contact Us'].map((l) => (
                  <li key={l}>
                    <a href="#" className="text-xs text-blue-300 hover:text-white flex items-center gap-1.5 transition-colors group">
                      <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" /> {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Helpful Links */}
            <div>
              <p className="text-sm font-extrabold text-white mb-4 pb-2 border-b border-white/10">Helpful Links</p>
              <ul className="space-y-2">
                {['About Us', 'Water Quality', 'Tariff Information', 'FAQs', 'Privacy Policy', 'Terms & Conditions'].map((l) => (
                  <li key={l}>
                    <a href="#" className="text-xs text-blue-300 hover:text-white flex items-center gap-1.5 transition-colors group">
                      <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" /> {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact + Payment */}
            <div className="space-y-4">
              <div>
                <p className="text-sm font-extrabold text-white mb-4 pb-2 border-b border-white/10">Contact Us</p>
                <ul className="space-y-2.5 text-xs text-blue-300">
                  <li>
                    <a href="tel:014567890" className="flex items-center gap-2 hover:text-white transition-colors">
                      <Phone className="h-3.5 w-3.5 flex-shrink-0" /> 01-4567890
                    </a>
                  </li>
                  <li>
                    <a href="mailto:info@watersupply.gov.np" className="flex items-center gap-2 hover:text-white transition-colors">
                      <Mail className="h-3.5 w-3.5 flex-shrink-0" /> info@watersupply.gov.np
                    </a>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                    <span>Water Supply Office, Municipality Name, District, Nepal</span>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-extrabold text-white mb-3">We Accept</p>
                <div className="flex flex-wrap gap-2">
                  <EsewaLogo />
                  <KhaltiLogo />
                  <FonepayLogo />
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <ConnectIPSLogo />
                  <VisaLogo />
                  <MastercardLogo />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-400">
            <p>© 2025 Drinking Water & Sanitation Consumer Committee. All Rights Reserved.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms & Conditions</a>
              <a href="#" className="hover:text-white transition-colors">Sitemap</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  )
}
