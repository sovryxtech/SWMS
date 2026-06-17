import { Link } from 'react-router-dom'
import {
  Droplets,
  Gauge,
  Users,
  Phone,
  Mail,
  MapPin,
  Clock,
  Bell,
  Receipt,
  AlertTriangle,
  CheckCircle2,
  Waves,
  Settings,
  BarChart3,
  CreditCard,
  UserPlus,
  MessageSquare,
  Home,
} from 'lucide-react'
import { DEMO_CREDENTIALS } from '@/mocks/credentials'
import swmsLogoFull from '@/assets/swms-logo-full.png'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'

const portals = [
  {
    title: 'Meter Reader Portal',
    desc: 'Field staff: capture readings and sync data',
    icon: Gauge,
    login: '/meter-reader/login',
    cred: DEMO_CREDENTIALS.meterReader,
    bgColor: 'bg-blue-600',
  },
  {
    title: 'Consumer Portal',
    desc: 'Pay bills, view usage, submit complaints',
    icon: Users,
    login: '/consumer/login',
    register: '/consumer/register',
    cred: DEMO_CREDENTIALS.consumer,
    bgColor: 'bg-blue-700',
  },
]

const serviceIcons = [
  { icon: Receipt, label: 'Online Bill Payment', color: 'text-blue-600' },
  { icon: CreditCard, label: 'Instant Payments', color: 'text-emerald-600' },
  { icon: UserPlus, label: 'New Connection', color: 'text-purple-600' },
  { icon: Settings, label: 'Account Management', color: 'text-orange-600' },
  { icon: MessageSquare, label: 'Complaints', color: 'text-red-600' },
  { icon: BarChart3, label: 'Usage Reports', color: 'text-cyan-600' },
  { icon: Phone, label: 'Customer Support', color: 'text-green-600' },
  { icon: Settings, label: 'Settings', color: 'text-slate-600' },
]

const stats = [
  { value: '12,456', label: 'Registered Consumers', icon: Users },
  { value: '10,985', label: 'Active Connections', icon: Droplets },
  { value: '18.5 MLD', label: 'Daily Production', icon: Waves },
  { value: '5', label: 'Wards Covered', icon: MapPin },
]

const notices = [
  {
    date: '2089-02-29',
    title: 'Scheduled maintenance — Ward 2 & 3',
    tag: 'Important',
    desc: 'Supply may be interrupted on Jestha 1, 10:00 PM – 4:00 AM',
  },
  {
    date: '2089-02-25',
    title: 'Online bill payment now available',
    tag: 'Update',
    desc: 'Pay through eSewa, Khalti, Fonepay via Consumer Portal',
  },
  {
    date: '2089-02-18',
    title: 'Updated tariff effective Shrawan 2082',
    tag: null,
    desc: 'Please review the tariff document in downloads',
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
    <div className="min-h-screen bg-white">
      {/* Top navigation bar */}
      <div className="bg-[#00235c] text-white text-xs">
        <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-blue-200">Home</a>
            <a href="#" className="hover:text-blue-200">About</a>
            <a href="#" className="hover:text-blue-200">FAQ</a>
            <a href="#" className="hover:text-blue-200">Services</a>
            <a href="#" className="hover:text-blue-200">Feedback</a>
          </div>
          <div className="flex items-center gap-4">
            <span>English</span>
            <span className="text-blue-300">Nepali</span>
            <button className="hover:text-blue-200">A-</button>
            <button className="hover:text-blue-200">A</button>
            <button className="hover:text-blue-200">A+</button>
          </div>
        </div>
      </div>

      {/* Header with logo and contact info */}
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and title */}
            <Link to="/" className="flex items-center gap-3">
              <img 
                src={swmsLogoIcon} 
                alt="SWMS Logo" 
                className="h-16 w-16 object-contain"
              />
              <div>
                <p className="text-sm font-bold text-blue-900 leading-tight">
                  Sovryx Technologies
                </p>
                <p className="text-lg font-extrabold text-blue-700 leading-tight">
                  Smart Water Management System
                </p>
                <p className="text-xs text-slate-500">Clean Water, Healthy Life</p>
              </div>
            </Link>

            {/* Contact info */}
            <div className="hidden lg:flex items-center gap-8">
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Phone No.</p>
                  <p className="font-bold text-blue-900">01-1234567</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-bold text-blue-900">info@swms.gov.np</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Working Time</p>
                  <p className="font-bold text-blue-900">Sun – Fri: 10:00 AM – 5:00 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main navigation */}
      <nav className="bg-blue-700 shadow-md">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <a href="#" className="flex items-center gap-2 px-4 py-3 bg-blue-800 text-white font-medium">
                <Home className="h-4 w-4" />
                Home
              </a>
              <a href="#" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">About Us</a>
              <a href="#" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">Services</a>
              <a href="#" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">Online Services</a>
              <a href="#notices" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">Notices</a>
              <a href="#" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">Publications</a>
              <a href="#" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">Gallery</a>
              <a href="#contact" className="px-4 py-3 text-white hover:bg-blue-600 font-medium">Contact</a>
            </div>
            <Link to="/consumer/login">
              <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-bold text-sm shadow-lg">
                Login
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Alert banner */}
      <div className="bg-red-50 border-l-4 border-red-500 py-2">
        <div className="mx-auto max-w-7xl px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <p className="text-sm text-red-800">
              <span className="font-bold">Important Notice:</span> Water supply interruption on June 15th from 10:00 PM to 4:00 AM due to emergency pipeline maintenance work.
            </p>
          </div>
          <a href="#notices" className="text-sm text-red-700 hover:text-red-900 font-medium whitespace-nowrap">
            View all notices →
          </a>
        </div>
      </div>

      {/* Hero section with image */}
      <section className="relative bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left content */}
            <div className="space-y-6">
              <div>
                <p className="text-sm text-blue-700 font-semibold mb-3">Welcome!</p>
                <h1 className="text-5xl font-extrabold text-blue-900 leading-tight mb-4">
                  Smart Water Management System (SWMS)
                </h1>
                <p className="text-lg text-slate-700 leading-relaxed">
                  Comprehensive water supply management for municipal operations—billing, meter readings, 
                  complaint handling, and citizen self-service—aligned with government service standards and 
                  modern digital infrastructure.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/consumer/login">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-all">
                    Online Bill Payment
                  </button>
                </Link>
                <Link to="/consumer/register">
                  <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg transition-all">
                    New Consumer Registration
                  </button>
                </Link>
                <a href="#notices">
                  <button className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 rounded-lg font-bold transition-all">
                    View Notices & Updates
                  </button>
                </a>
              </div>
            </div>

            {/* Right: Hero image placeholder with overlays */}
            <div className="relative">
              {/* Main image placeholder */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <div className="aspect-video bg-gradient-to-br from-blue-400 via-cyan-500 to-blue-600 flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent" />
                  <img 
                    src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&auto=format&fit=crop" 
                    alt="Water Treatment Facility"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-sm font-semibold mb-1">Modern Water Treatment Infrastructure</p>
                    <p className="text-xs opacity-90">Serving 12,456+ consumers with clean, safe drinking water</p>
                  </div>
                </div>
              </div>

              {/* Overlay stats cards */}
              <div className="absolute -bottom-6 left-4 right-4 grid grid-cols-3 gap-3">
                <div className="bg-white rounded-lg p-3 shadow-lg border-l-4 border-blue-600">
                  <p className="text-xs text-slate-500">Daily Production</p>
                  <p className="text-lg font-extrabold text-blue-900">18.5 MLD</p>
                </div>
                <div className="bg-white rounded-lg p-3 shadow-lg border-l-4 border-emerald-600">
                  <p className="text-xs text-slate-500">Active Connections</p>
                  <p className="text-lg font-extrabold text-emerald-900">10,985</p>
                </div>
                <div className="bg-white rounded-lg p-3 shadow-lg border-l-4 border-purple-600">
                  <p className="text-xs text-slate-500">Wards Covered</p>
                  <p className="text-lg font-extrabold text-purple-900">5</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service icons section */}
      <section className="py-10 bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-xs font-bold text-blue-900 uppercase tracking-wider text-center mb-6">
            Our Quick Services
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {serviceIcons.map((service, idx) => (
              <a
                key={idx}
                href="#"
                className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-slate-50 transition-all group"
              >
                <div className={`w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-50 transition-all ${service.color}`}>
                  <service.icon className="h-7 w-7" />
                </div>
                <span className="text-xs font-medium text-slate-700 text-center leading-tight">{service.label}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Stats section */}
      <section className="py-16 bg-blue-900">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-2">Our Impact</h2>
            <p className="text-blue-200">Serving our community with excellence</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center text-white">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center mb-4">
                  <s.icon className="h-8 w-8 text-blue-200" />
                </div>
                <p className="text-4xl font-extrabold mb-2">{s.value}</p>
                <p className="text-sm text-blue-200">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portal sign-in section */}
      <section id="portals" className="py-16 bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center mb-12">
            <p className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-3">
              Online Portals / Login
            </p>
            <h2 className="text-4xl font-extrabold text-slate-900 mb-3">
              Sign in to your workspace
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Secure, role-based access for meter readers and consumers. Each portal is optimized for specific workflows.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {portals.map((p) => (
              <div
                key={p.title}
                className="bg-white rounded-2xl border-2 border-slate-200 p-8 hover:border-blue-500 hover:shadow-xl transition-all"
              >
                <div className={`w-20 h-20 rounded-2xl ${p.bgColor} flex items-center justify-center mb-6 shadow-lg`}>
                  <p.icon className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-blue-900 mb-3">{p.title}</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">{p.desc}</p>
                
                <div className="rounded-xl bg-blue-50 p-4 mb-6 border border-blue-100">
                  <p className="text-xs font-bold text-blue-900 uppercase mb-2">Demo Credentials</p>
                  <p className="font-mono text-xs text-slate-700 mb-1">{p.cred.email}</p>
                  <p className="font-mono text-xs text-slate-700">{p.cred.password}</p>
                </div>
                
                <div className="flex gap-3">
                  <Link to={p.login} className="flex-1">
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold transition-all">
                      Sign in
                    </button>
                  </Link>
                  {'register' in p && p.register && (
                    <Link to={p.register} className="flex-1">
                      <button className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-3 rounded-lg font-bold transition-all">
                        Register
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services and Notices */}
      <section id="services" className="py-16 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid lg:grid-cols-2 gap-10">
            {/* Citizen Services */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-blue-900">Citizen Services</h2>
                  <p className="text-xs text-slate-500">Available through Consumer Portal</p>
                </div>
              </div>
              
              <ul className="space-y-3">
                {citizenServices.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-700 bg-white rounded-lg p-4 border border-slate-200">
                    <CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
              
              <Link to="/consumer/login" className="mt-6 inline-block">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold shadow-lg transition-all">
                  Open Consumer Portal
                </button>
              </Link>
            </div>

            {/* Notices */}
            <div id="notices" className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg">
              <div className="bg-blue-900 px-8 py-5 flex items-center justify-between">
                <h2 className="flex items-center gap-3 text-white font-bold text-xl">
                  <Bell className="h-6 w-6" />
                  Notices & Announcements
                </h2>
                <button className="text-xs text-blue-200 hover:text-white font-medium">View all →</button>
              </div>
              <div className="divide-y divide-slate-100">
                {notices.map((n) => (
                  <article key={n.title} className="px-8 py-5 hover:bg-blue-50 transition cursor-pointer">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-slate-500">{n.date}</span>
                      {n.tag && (
                        <span className={`text-xs font-bold px-2.5 py-1 rounded ${n.tag === 'Important' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'}`}>
                          {n.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">{n.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{n.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule, Payments, Emergency */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Supply Schedule */}
            <div className="bg-blue-50 rounded-2xl border-2 border-blue-200 p-6">
              <h3 className="flex items-center gap-2 font-bold text-blue-900 mb-5 text-lg">
                <Clock className="h-6 w-6" />
                Water Supply Schedule
              </h3>
              <div className="space-y-4">
                <div className="bg-white rounded-xl p-4 border-2 border-orange-200">
                  <p className="font-bold text-orange-700 mb-2 flex items-center gap-2">
                    ☀️ Summer (Apr – Sep)
                  </p>
                  <p className="text-sm text-slate-600">Morning: <span className="font-bold">5:00 – 8:00 AM</span></p>
                  <p className="text-sm text-slate-600">Evening: <span className="font-bold">5:00 – 8:00 PM</span></p>
                </div>
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
                  <p className="font-bold text-blue-700 mb-2 flex items-center gap-2">
                    ❄️ Winter (Oct – Mar)
                  </p>
                  <p className="text-sm text-slate-600">Morning: <span className="font-bold">6:00 – 9:00 AM</span></p>
                  <p className="text-sm text-slate-600">Evening: <span className="font-bold">4:00 – 7:00 PM</span></p>
                </div>
              </div>
            </div>

            {/* Payment Partners */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg">
              <h3 className="flex items-center gap-2 font-bold text-blue-900 mb-5 text-lg">
                <Receipt className="h-6 w-6" />
                Payment Partners
              </h3>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Pay your water bill online securely through any of our trusted digital payment partners.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {['eSewa', 'Khalti', 'Fonepay', 'ConnectIPS'].map((name) => (
                  <div key={name} className="text-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 hover:bg-blue-50 hover:border-blue-300 transition-all">
                    <span className="text-sm font-bold text-slate-700">{name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Hotline */}
            <div className="bg-red-50 rounded-2xl border-2 border-red-300 p-6">
              <h3 className="flex items-center gap-2 font-bold text-red-800 mb-4 text-lg">
                <Phone className="h-6 w-6" />
                Emergency Hotline
              </h3>
              <p className="text-sm text-red-700 mb-2 font-medium">Pipeline leaks & supply failures</p>
              <p className="text-xs text-red-600 mb-4">Available 24/7</p>
              <a href="tel:1660123456" className="text-4xl font-extrabold text-red-700 hover:text-red-800 block mb-6 transition-colors">
                1660-123456
              </a>
              <div className="pt-4 border-t border-red-200">
                <p className="text-xs text-red-600 font-medium mb-1">Office Hours</p>
                <p className="text-sm text-red-700 font-bold">01-4567890</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact section */}
      <section id="contact" className="py-12 bg-blue-50 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold text-blue-900 text-center mb-10">Get in Touch</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-2">Office Address</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Water Supply Office<br/>
                  Municipality Building<br/>
                  District, Nepal
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center shrink-0">
                <Mail className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-2">Email</p>
                <a href="mailto:info@swms.gov.np" className="text-sm text-blue-600 hover:underline">
                  info@swms.gov.np
                </a>
              </div>
            </div>
            
            <div className="flex items-start gap-4 bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-2">Office Hours</p>
                <p className="text-sm text-slate-600">
                  Sunday – Friday<br/>
                  10:00 AM – 5:00 PM<br/>
                  <span className="text-red-600 font-medium">Saturday: Closed</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#00235c] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Important Pages */}
            <div>
              <h3 className="font-bold text-white mb-4 text-sm">Important Pages</h3>
              <ul className="space-y-2 text-xs text-blue-200">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Our Services</a></li>
                <li><a href="#" className="hover:text-white">Water Quality Reports</a></li>
                <li><a href="#" className="hover:text-white">Tariff Information</a></li>
                <li><a href="#" className="hover:text-white">FAQ</a></li>
              </ul>
            </div>

            {/* Legal Info */}
            <div>
              <h3 className="font-bold text-white mb-4 text-sm">Legal Information</h3>
              <ul className="space-y-2 text-xs text-blue-200">
                <li><a href="#" className="hover:text-white">Terms & Conditions</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Refund Policy</a></li>
                <li><a href="#" className="hover:text-white">Copyright Notice</a></li>
                <li><a href="#" className="hover:text-white">Sitemap</a></li>
              </ul>
            </div>

            {/* Important Links */}
            <div>
              <h3 className="font-bold text-white mb-4 text-sm">Related Links</h3>
              <ul className="space-y-2 text-xs text-blue-200">
                <li><a href="#" className="hover:text-white">Ministry of Water Supply</a></li>
                <li><a href="#" className="hover:text-white">Government of Nepal</a></li>
                <li><a href="#" className="hover:text-white">National Water Supply</a></li>
                <li><a href="#" className="hover:text-white">Municipal Services</a></li>
                <li><a href="#" className="hover:text-white">Resource Center</a></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-bold text-white mb-4 text-sm">Contact Information</h3>
              <div className="space-y-3 text-xs text-blue-200">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                  <p>Water Supply Office<br/>Municipality Building<br/>District, Nepal</p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0" />
                  <p>Tel: 01-1234567<br/>Emergency: 1660-123456</p>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0" />
                  <p>info@swms.gov.np</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-blue-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img 
                src={swmsLogoIcon} 
                alt="SWMS Logo" 
                className="h-12 w-12 object-contain brightness-0 invert opacity-70"
              />
              <div>
                <p className="font-bold text-sm">Sovryx SWMS</p>
                <p className="text-xs text-blue-300">© {new Date().getFullYear()} Sovryx Technologies. All rights reserved.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <p className="text-xs text-blue-300">Designed & Developed by SWMS Team</p>
              <div className="flex gap-2">
                <a href="#" className="w-8 h-8 rounded-full bg-blue-800 hover:bg-blue-700 flex items-center justify-center transition-colors">
                  <span className="text-xs font-bold">f</span>
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-blue-800 hover:bg-blue-700 flex items-center justify-center transition-colors">
                  <span className="text-xs font-bold">t</span>
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-blue-800 hover:bg-blue-700 flex items-center justify-center transition-colors">
                  <span className="text-xs font-bold">y</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
