import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  CircleGauge,
  Clock3,
  CreditCard,
  Download,
  Droplet,
  FileCheck2,
  FileText,
  Home,
  Info,
  Landmark,
  LockKeyhole,
  Mail,
  Map,
  MapPin,
  MessageCircle,
  Phone,
  ReceiptText,
  ShieldCheck,
  Timer,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";

import esewaLogo from "@/assets/esewa-logo.png";
import fonepayLogo from "@/assets/fonepay-logo.png";
import khaltiLogo from "@/assets/khalti-logo.png";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";

const shell = "mx-auto max-w-[1224px]";

const navItems = [
  "Home",
  "About Us",
  "Services",
  "Consumer Information",
  "Notices & News",
  "Reports & Statistics",
  "Downloads",
  "Complaints & Feedback",
  "Contact",
];

const contactItems: Array<{
  label: string;
  value: string;
  icon: typeof Phone;
}> = [
  { label: "Phone:", value: "01-1234567", icon: Phone },
  { label: "Email:", value: "info@kwso.gov.np", icon: Mail },
  { label: "Office Hours:", value: "10:00 AM - 5:00 PM", icon: Clock3 },
];

const quickServices = [
  { label: "Check\nBill Details", icon: FileText },
  { label: "Payment\nHistory", icon: CreditCard },
  { label: "New Connection\nApplication", icon: UserPlus },
  { label: "Application\nStatus", icon: FileCheck2 },
  { label: "Submit\nComplaint", icon: MessageCircle },
  { label: "Download\nForms", icon: Download },
  { label: "View\nStatistics", icon: BarChart3 },
  { label: "Service\nRequests", icon: Wrench },
];

const notices = [
  {
    type: "NOTICE",
    color: "bg-red-600",
    title: "Water supply may be interrupted due to maintenance work.",
    date: "2026-06-18",
  },
  {
    type: "INFO",
    color: "bg-blue-600",
    title: "New online payment options are now available.",
    date: "2026-06-15",
  },
  {
    type: "NEWS",
    color: "bg-emerald-700",
    title: "Our mobile app is now available on Google Play and App Store.",
    date: "2026-06-10",
  },
  {
    type: "INFO",
    color: "bg-blue-600",
    title: "Regular meter reading will be conducted from June 20.",
    date: "2026-06-05",
  },
  {
    type: "NOTICE",
    color: "bg-red-600",
    title: "Public awareness program on water conservation.",
    date: "2026-06-01",
  },
];

const services = [
  ["Submit Complaint", UserPlus],
  ["New Connection (Domestic / Commercial)", UserPlus],
  ["Meter Reading Information", CircleGauge],
  ["Billing Information", ReceiptText],
  ["Payment Information", CreditCard],
  ["Revenue Collection", Landmark],
  ["Report Leakage", FileText],
  ["Application Status", FileCheck2],
] as const;

const stats = [
  ["12,458", "Total Consumers", Users],
  ["10,982", "Active Connections", Wrench],
  ["Rs. 48,75,230", "Revenue Collection\n(This Month)", CircleGauge],
  ["325", "Field Officers", UserCheck],
  ["52", "Service Areas", MapPin],
  ["1,245", "Resolved Complaints", ShieldCheck],
] as const;

const benefits = [
  "Online Payment",
  "24/7 Service Access",
  "Accurate Billing",
  "Transparent Information",
  "Digital Meter Reading",
  "Efficient Management",
  "Save Water",
  "Environment Friendly",
];

const trustItems = [
  ["Clean & Safe Water", "For Healthy Life", Droplet],
  ["24/7", "Service Access", Clock3],
  ["Transparent", "Billing System", ShieldCheck],
  ["Regular", "Water Supply", Timer],
  ["Leakage Control", "For Water Conservation", Wrench],
] as const;

const paymentOptions = [
  {
    name: "eSewa",
    logo: esewaLogo,
    color: "bg-[#159342]",
    ring: "text-[#159342]",
    button: "Pay with eSewa",
    note: "* eSewa service charge may apply",
    features: [
      "Pay Water Bills Online",
      "View Payment History",
      "Secure & Reliable",
      "Available 24/7",
    ],
  },
  {
    name: "Khalti",
    logo: khaltiLogo,
    color: "bg-[#551b8c]",
    ring: "text-[#551b8c]",
    button: "Pay with Khalti",
    note: "* Khalti service charge may apply",
    features: [
      "Pay Water Bills via Khalti",
      "QR Scan & Pay",
      "Instant Payment Confirmation",
      "Secure & Easy to Use",
    ],
  },
  {
    name: "Fonepay",
    logo: fonepayLogo,
    color: "bg-[#e50012]",
    ring: "text-[#e50012]",
    button: "Pay with Fonepay",
    note: "* Applicable bank charges may apply",
    features: [
      "Pay Water Bills via Fonepay",
      "Multiple Payment Options",
      "Secure & Instant Payment",
      "Wide Network Support",
    ],
  },
  {
    name: "Connect IPS",
    logo: null,
    color: "bg-[#0046ad]",
    ring: "text-[#0046ad]",
    button: "Pay with Connect IPS",
    note: "* Bank charges may apply",
    features: [
      "Pay Water Bills via Connect IPS",
      "Direct Bank Transfer",
      "Secure & Reliable",
      "Real-time Payment",
    ],
  },
];

const footerGroups = [
  {
    title: "Important Links",
    links: [
      "Consumer Portal",
      "Meter Reading Info",
      "Bill Payment",
      "Tariff Rates",
      "Service Areas",
      "Application Status",
    ],
  },
  {
    title: "Consumer Information",
    links: [
      "How to Pay Bills",
      "New Connection Guide",
      "Required Documents",
      "Rights & Responsibilities",
      "Water Conservation Tips",
      "Frequently Asked Questions (FAQ)",
    ],
  },
  {
    title: "Resources",
    links: [
      "Download Forms",
      "Annual Reports",
      "Publications",
      "News & Updates",
      "Tenders",
      "Vacancy",
    ],
  },
];

function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[22px] font-extrabold text-[#003f8c]">{title}</h2>
      {action ? (
        <a
          href="#"
          className="flex items-center gap-1 text-[12px] font-semibold text-[#003f8c]"
        >
          {action} <span className="text-[16px] leading-none">→</span>
        </a>
      ) : null}
    </div>
  );
}

function QrMark() {
  return (
    <div className="grid h-[76px] w-[76px] grid-cols-7 grid-rows-7 gap-[2px] border-4 border-white bg-white p-[3px] shadow-sm">
      {Array.from({ length: 49 }).map((_, i) => {
        const x = i % 7;
        const y = Math.floor(i / 7);
        const finder =
          (x < 2 && y < 2) || (x > 4 && y < 2) || (x < 2 && y > 4);
        const noise = [3, 5, 10, 17, 19, 24, 26, 30, 34, 37, 40, 45].includes(
          i,
        );
        return (
          <span
            key={i}
            className={`${finder || noise ? "bg-black" : "bg-white"}`}
          />
        );
      })}
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#eaf4fd] text-[#061a38]">
      <div className="bg-[#003f8c] text-white">
        <div className={`${shell} flex h-10 items-center justify-end gap-4 text-[13px]`}>
          {["Latest Notices", "Sitemap", "FAQ", "Contact", "Employee Email"].map(
            (item) => (
              <a
                key={item}
                href="#"
                className="border-r border-white/45 pr-4 last:border-r-0"
              >
                {item}
              </a>
            ),
          )}
          <span className="ml-28">English</span>
          <span className="text-white/60">|</span>
          <span>Nepali</span>
          <span className="text-white/60">|</span>
          <span>A-</span>
          <span>A</span>
          <span>A+</span>
          <Clock3 className="h-4 w-4" />
        </div>
      </div>

      <header className="bg-white">
        <div className={`${shell} flex h-[160px] items-center justify-between gap-8`}>
          <div className="flex items-center gap-8">
            <div className="flex w-[76px] shrink-0 flex-col items-center">
              <img
                src={swmsLogoIcon}
                alt="KVWSL"
                className="h-[78px] w-[66px] object-contain"
              />
              <span className="-mt-1 text-[16px] font-extrabold text-[#003f8c]">
                SWMS
              </span>
            </div>
            <div>
              <h1 className="max-w-[430px] text-[32px] font-extrabold leading-[1.05] text-[#003f8c]">
                
                <br />
                Soveryx Tech Pvt. Ltd.
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#003f8c]">
                Smart Water Management System (SWMS)
              </p>
              <p className="mt-1 text-[16px] font-bold italic text-[#0a67ad]">
                Clean Water, Healthy Life
              </p>
            </div>
          </div>

          <div className="hidden flex-1 items-center justify-end divide-x divide-slate-300 lg:flex">
            {contactItems.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex min-w-[210px] items-center gap-4 px-7 first:pl-0 last:pr-0"
              >
                <Icon className="h-8 w-8 text-[#003f8c]" />
                <div className="text-[14px] leading-tight">
                  <p className="font-extrabold text-[#003f8c]">{label}</p>
                  <p className="mt-1 font-semibold text-black">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <nav className="bg-[#003f8c] shadow-[0_3px_9px_rgba(0,0,0,0.18)]">
        <div className={`${shell} flex h-12 items-center`}>
          <div className="flex min-w-0 flex-1 items-center overflow-hidden">
            {navItems.map((item, index) => (
              <a
                key={item}
                href="#"
                className={`flex h-12 shrink-0 items-center gap-2 border-r border-white/25 px-4 text-[13px] font-bold text-white ${
                  index === 0 ? "bg-[#0053b4]" : ""
                }`}
              >
                {index === 0 ? <Home className="h-5 w-5 fill-white" /> : null}
                {item}
              </a>
            ))}
          </div>
          <Link
            to="/consumer/login"
            className="ml-2 flex h-9 w-[118px] items-center justify-center gap-2 rounded bg-[#e32724] text-[13px] font-bold text-white shadow"
          >
            <LockKeyhole className="h-5 w-5" />
            Login
            <ChevronDown className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      <section className="border-b border-red-200 bg-[#fff4f1]">
        <div className={`${shell} flex h-12 items-center gap-5 text-[13px]`}>
          <AlertTriangle className="h-6 w-6 text-[#e32724]" />
          <span className="rounded bg-[#e32724] px-3 py-2 font-extrabold text-white">
            Important Notice
          </span>
          <span className="font-bold">Date: June 18, 2026</span>
          <span className="text-slate-500">|</span>
          <span className="flex-1">
            Water supply may be interrupted between 10:00 AM and 4:00 PM due to
            maintenance work.
          </span>
          <a href="#" className="font-extrabold text-[#003f8c]">
            View All Notices <span className="text-lg">→</span>
          </a>
        </div>
      </section>

      <section className="relative h-[320px] overflow-hidden bg-white">
        <div className="absolute inset-0 bg-[linear-gradient(102deg,#ffffff_0%,#ffffff_43%,rgba(255,255,255,0.86)_61%,rgba(255,255,255,0.2)_100%)]" />
        <div className="absolute left-[33%] top-[-130px] h-[520px] w-[900px] rotate-[-12deg] rounded-[50%] border-[5px] border-slate-200/70" />
        <div className="absolute left-[42%] top-[-85px] h-[460px] w-[820px] rotate-[-12deg] rounded-[50%] border-[5px] border-slate-200/70" />
        <div className="absolute right-[6%] top-[120px] h-[260px] w-[620px] rotate-[28deg] border-t-[6px] border-[#7f45d8]/70" />
        <div className="relative mx-auto h-full max-w-[1224px]">
          <div className="flex h-full max-w-[620px] flex-col justify-center pb-3">
            <p className="text-[24px] font-extrabold leading-none text-[#003f8c]">
              Welcome to
            </p>
            <h2 className="mt-3 text-[43px] font-black leading-[1.08] text-[#003f8c]">
              Smart Water
              <br />
              Management System (SWMS)
            </h2>
            <p className="mt-2 max-w-[535px] text-[17px] font-bold leading-[1.48] text-[#092f65]">
              Integrated digital platform for water supply management, billing,
              meter reading, revenue collection, and consumer services.
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <Link
                to="/consumer/login"
                className="flex h-12 items-center gap-2 rounded bg-[#0057bd] px-5 text-[14px] font-extrabold text-white shadow"
              >
                <FileText className="h-5 w-5" />
                Consumer Portal
              </Link>
              <a
                href="/consumer/login"
                className="flex h-12 items-center gap-2 rounded bg-[#07863d] px-6 text-[14px] font-extrabold text-white shadow"
              >
                <ReceiptText className="h-5 w-5" />
                Pay Water Bill
              </a>
              <Link
                to="/consumer/register"
                className="flex h-12 items-center gap-2 rounded border border-[#003f8c] bg-white px-6 text-[14px] font-extrabold text-[#003f8c] shadow-sm"
              >
                <UserPlus className="h-5 w-5" />
                Apply for New Connection
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className={`${shell}`}>
        <section className="rounded-md border border-slate-300 bg-white p-5 shadow-[0_2px_10px_rgba(0,54,129,0.15)]">
          <SectionHeader title="Quick Access Services" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {quickServices.map(({ label, icon: Icon }) => (
              <a
                key={label}
                href="#"
                className="flex h-[145px] flex-col items-center justify-center rounded-md border border-slate-200 bg-white p-3 text-center shadow-sm transition hover:border-[#003f8c] hover:bg-blue-50"
              >
                <Icon className="mb-3 h-[46px] w-[46px] text-[#003f8c]" />
                <span className="whitespace-pre-line text-[16px] font-bold leading-tight text-[#061a38]">
                  {label}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="mt-3 grid gap-3 lg:grid-cols-[1.05fr_0.72fr_1fr]">
          <div className="h-[365px] rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="Notices & News" action="View All Notices" />
            <div className="space-y-3">
              {notices.map((notice) => (
                <div
                  key={`${notice.type}-${notice.date}`}
                  className="grid grid-cols-[58px_1fr_88px] items-start gap-3 text-[12px]"
                >
                  <span
                    className={`rounded px-2 py-1 text-center text-[11px] font-extrabold text-white ${notice.color}`}
                  >
                    {notice.type}
                  </span>
                  <span className="leading-snug">{notice.title}</span>
                  <span className="text-right text-slate-600">
                    {notice.date}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="h-[365px] rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="Services" action="View All Services" />
            <div className="divide-y divide-slate-200">
              {services.map(([label, Icon]) => (
                <a
                  key={label}
                  href="#"
                  className="flex items-center gap-3 py-[9px] text-[12px] font-bold"
                >
                  <Icon className="h-4 w-4 text-[#003f8c]" />
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="h-[365px] rounded-md border border-slate-300 bg-white p-4 shadow-sm">
            <SectionHeader title="SWMS Statistics" action="View All Statistics" />
            <div className="grid grid-cols-2 gap-3">
              {stats.map(([value, label, Icon], index) => (
                <div
                  key={value}
                  className="flex h-[77px] items-center gap-4 rounded-md border border-slate-200 bg-white px-4 py-3"
                >
                  <Icon
                    className={`h-9 w-9 ${
                      index === 2 ? "text-[#058743]" : "text-[#003f8c]"
                    }`}
                  />
                  <div>
                    <p className="text-[22px] font-black leading-tight text-[#003f8c]">
                      {value}
                    </p>
                    <p className="whitespace-pre-line text-[12px] font-semibold leading-tight">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr]">
          <div className="relative h-[240px] overflow-hidden rounded-md border border-slate-300 bg-[#f7fbff] p-5 shadow-sm">
            <h2 className="mb-2 text-[22px] font-extrabold text-[#003f8c]">
              Why SWMS?
            </h2>
            <div className="grid max-w-[390px] grid-cols-2 gap-x-8 gap-y-[18px]">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 fill-[#058743] text-white" />
                  <span className="text-[13px] font-bold">{benefit}</span>
                </div>
              ))}
            </div>
            <div className="absolute bottom-0 right-6 hidden h-[190px] w-[255px] md:block">
              <div className="absolute bottom-5 left-7 h-[145px] w-[74px] rounded-[18px] border-[7px] border-[#061a38] bg-white shadow-lg">
                <div className="mx-auto mt-1 h-1.5 w-7 rounded-full bg-slate-400" />
                <div className="m-2 grid grid-cols-3 gap-1">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-4 rounded bg-[#e8f3ff] last:col-span-3 last:h-9 last:rounded-full last:bg-[#0a67d0]"
                    />
                  ))}
                </div>
              </div>
              <div className="absolute bottom-4 right-7 h-[86px] w-[86px] rounded-full border-[10px] border-slate-400 bg-[radial-gradient(circle,#f6f1dc_0_45%,#9b8a65_46%_51%,#d8d2ba_52%)] shadow-xl" />
              <div className="absolute inset-y-0 right-0 w-[120px] bg-[radial-gradient(circle_at_20%_30%,rgba(14,139,213,0.38)_0_3px,transparent_4px),radial-gradient(circle_at_70%_55%,rgba(14,139,213,0.45)_0_4px,transparent_5px)]" />
            </div>
          </div>

          <div className="h-[240px] rounded-md border border-slate-300 bg-[#f7fbff] p-5 shadow-sm">
            <SectionHeader title="Water Supply Service Areas" />
            <div className="grid items-center gap-4 md:grid-cols-[1fr_180px]">
              <div className="relative h-[150px]">
                <div className="absolute left-1 top-8 h-20 w-40 rotate-[-8deg] rounded-[38%_62%_50%_44%] bg-[#6aa8fb] opacity-80" />
                <div className="absolute left-24 top-4 h-28 w-48 rotate-[5deg] rounded-[45%_42%_55%_50%] bg-[#83c2f4] opacity-80" />
                <div className="absolute left-[240px] top-0 h-32 w-48 rotate-[9deg] rounded-[46%_54%_35%_65%] bg-[#66c58b] opacity-85" />
                <div className="absolute left-[120px] top-10 text-[15px] font-semibold">
                  Kathmandu
                </div>
                <div className="absolute left-[150px] top-[105px] text-[15px] font-semibold">
                  Lalitpur
                </div>
                <div className="absolute left-[315px] top-[62px] text-[15px] font-semibold">
                  Bhaktapur
                </div>
              </div>
              <div className="space-y-4 text-[13px]">
                {[
                  ["Kathmandu Area", "bg-[#0055b8]"],
                  ["Lalitpur Area", "bg-[#3d91e4]"],
                  ["Bhaktapur Area", "bg-[#5ab47d]"],
                ].map(([label, color]) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className={`h-4 w-4 rounded-full ${color}`} />
                    {label}
                  </div>
                ))}
                <button className="mt-4 flex h-[50px] items-center gap-3 rounded border border-[#003f8c] bg-white px-5 font-extrabold text-[#003f8c]">
                  <Map className="h-6 w-6" />
                  View All Areas
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-3 grid h-[64px] rounded-md border border-slate-300 bg-white shadow-sm sm:grid-cols-2 lg:grid-cols-5">
          {trustItems.map(([title, subtitle, Icon]) => (
            <div
              key={title}
              className="flex items-center justify-center gap-4 border-b border-r border-slate-200 px-4 last:border-r-0 sm:border-b-0"
            >
              <Icon className="h-8 w-8 text-[#003f8c]" />
              <div>
                <p className="text-[13px] font-extrabold text-[#003f8c]">
                  {title}
                </p>
                <p className="text-[12px]">{subtitle}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-3 rounded-md border border-slate-300 bg-white p-4 shadow-sm">
          <h2 className="text-[22px] font-extrabold text-[#003f8c]">
            Online Payment Options
          </h2>
          <p className="mb-3 text-[13px]">
            Pay your water bills securely through our partner platforms.
          </p>
          <div className="grid gap-4 lg:grid-cols-4">
            {paymentOptions.map((option) => (
              <article
                key={option.name}
                className="h-[224px] rounded-md border border-slate-300 bg-white p-4"
              >
                <div className="mb-5 flex h-[50px] items-center justify-center">
                  {option.logo ? (
                    <img
                      src={option.logo}
                      alt={option.name}
                      className="max-h-[42px] max-w-[170px] object-contain"
                    />
                  ) : (
                    <div className="font-serif text-[24px] italic text-[#0046ad]">
                      connect<span className="font-bold">IPS</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  {option.features.map((feature) => (
                    <p
                      key={feature}
                      className="flex items-center gap-2 text-[12px] font-semibold"
                    >
                      <CheckCircle2 className={`h-4 w-4 ${option.ring}`} />
                      {feature}
                    </p>
                  ))}
                </div>
                <button
                  className={`mt-4 h-[25px] w-full rounded text-[12px] font-extrabold text-white ${option.color}`}
                >
                  {option.button}
                </button>
                <p className="mt-2 text-center text-[10px] text-slate-600">
                  {option.note}
                </p>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-2 flex h-[32px] items-center justify-center gap-3 bg-white text-[13px] font-extrabold text-[#003f8c]">
          <Info className="h-5 w-5" />
          For any queries, contact us at 01-1234567 or email info@kwso.gov.np.
          We are here to help you!
        </div>
      </div>

      <footer className="mt-0 bg-[#003f8c] text-white">
        <div className={`${shell} grid gap-7 py-8 md:grid-cols-[1.25fr_1fr_1.35fr_1fr_1.55fr]`}>
          <div>
            <h3 className="mb-2 text-[16px] font-extrabold text-white">
              About KVWSL
            </h3>
            <p className="text-[12px] leading-relaxed">
              Kathmandu Valley Water Supply Limited is committed to providing
              clean, safe and continuous water supply services to the people of
              the Kathmandu Valley.
            </p>
            <p className="mt-1 text-[13px] font-bold">Visit: www.kvwsl.gov.np</p>
          </div>
          {footerGroups.map((group) => (
            <div key={group.title} className="border-l border-white/35 pl-5">
              <h3 className="mb-2 text-[16px] font-extrabold text-white">
                {group.title}
              </h3>
              <ul className="space-y-1 text-[12px]">
                {group.links.map((link) => (
                  <li key={link}>› {link}</li>
                ))}
              </ul>
            </div>
          ))}
          <div className="border-l border-white/35 pl-5">
            <h3 className="mb-2 text-[16px] font-extrabold text-white">
              Contact Us
            </h3>
            <div className="grid grid-cols-[18px_1fr] gap-x-2 gap-y-1 text-[12px]">
              <MapPin className="h-4 w-4" />
              <span>Kathmandu Valley Water Supply Limited</span>
              <MapPin className="h-4 w-4" />
              <span>Tripureshwor, Kathmandu, Nepal</span>
              <Phone className="h-4 w-4" />
              <span>Phone: 01-1234567</span>
              <Mail className="h-4 w-4" />
              <span>Email: info@kwso.gov.np</span>
              <Info className="h-4 w-4" />
              <span>Website: www.kwso.gov.np</span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div className="flex gap-3">
                {["f", "t", "▶"].map((item) => (
                  <span
                    key={item}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-[17px] font-black"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <QrMark />
            </div>
          </div>
        </div>
        <div className="border-t border-white/20">
          <div className={`${shell} flex h-[64px] items-center justify-between text-[12px]`}>
            <p>© 2026 Soveryx Tech Pvt. Ltd. All Rights Reserved.</p>
            <p>Designed & Developed by SWMS Team</p>
            <div className="hidden gap-2 md:flex">
              <span className="rounded bg-black px-3 py-1 text-[10px]">
                GET IT ON
                <br />
                Google Play
              </span>
              <span className="rounded bg-black px-3 py-1 text-[10px]">
                Download on the
                <br />
                App Store
              </span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
