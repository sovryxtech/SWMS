import { Link } from "react-router-dom";
import QrPanel from "@/components/payments/QrPanel";
import {
  Receipt,
  CreditCard,
  Droplets,
  AlertTriangle,
  ChevronRight,
  Plug,
  FileText,
  QrCode,
  Headphones,
} from "lucide-react";
import {
  getMockBills,
  getMockComplaints,
  getMockReadings,
  MOCK_CONSUMER,
} from "@/mocks/mockData";
import { useAppSelector } from "@/hooks";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const METER_NUMBER = "MTR-00852";

export default function ConsumerDashboardPage() {
  const user = useAppSelector((s) => s.auth.user);
  const bills = getMockBills();
  const current = bills.find((b) =>
    ["unpaid", "partial", "overdue"].includes(b.status),
  );
  const readings = getMockReadings().slice(0, 6).reverse();
  const complaints = getMockComplaints();
  const openComplaints = complaints.filter(
    (c) => !["closed", "resolved"].includes(c.status),
  ).length;

  const outstanding = current?.due_amount ?? 0;
  const lastReading = readings[readings.length - 1]?.current_reading ?? 0;

  const chartData = readings.map((r) => ({
    month: r.reading_date.slice(0, 7),
    units: r.consumption,
  }));

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const statCards = [
    {
      label: "Current Bill",
      value: current
        ? `Rs. ${current.total_amount.toLocaleString()}`
        : "No Bill",
      sub: current ? `Due by ${current.due_date}` : "All paid",
      icon: Receipt,
      bg: "bg-amber-100",
      color: "text-amber-600",
      valueColor: "text-amber-700",
      to: "/consumer/bills",
    },
    {
      label: "Outstanding Due",
      value: outstanding > 0 ? `Rs. ${outstanding.toLocaleString()}` : "Rs. 0",
      sub: outstanding > 0 ? "Amount pending" : "No dues",
      icon: CreditCard,
      bg: "bg-rose-100",
      color: "text-rose-600",
      valueColor: outstanding > 0 ? "text-rose-700" : "text-blue-600",
      to: "/consumer/payments",
    },
    {
      label: "Last Reading",
      value: `${lastReading} Units`,
      sub: readings[readings.length - 1]?.reading_date ?? "—",
      icon: Droplets,
      bg: "bg-sky-100",
      color: "text-sky-600",
      valueColor: "text-sky-700",
      to: "/consumer/connection",
    },
    {
      label: "Open Complaints",
      value: String(openComplaints),
      sub: openComplaints > 0 ? "Awaiting resolution" : "All resolved",
      icon: AlertTriangle,
      bg: "bg-violet-100",
      color: "text-violet-600",
      valueColor: openComplaints > 0 ? "text-violet-700" : "text-blue-600",
      to: "/consumer/complaints",
    },
  ];

  const quickActions = [
    {
      to: "/consumer/bills",
      icon: FileText,
      label: "View Bill",
      desc: "View your current bill",
      color: "bg-amber-600",
    },
    {
      to: "/consumer/payments",
      icon: CreditCard,
      label: "Pay Bill",
      desc: "Pay online or via QR",
      color: "bg-sky-600",
    },
    {
      to: "/consumer/payments",
      icon: QrCode,
      label: "Pay via QR",
      desc: "Scan QR to pay instantly",
      color: "bg-teal-600",
    },
    {
      to: "/consumer/complaints",
      icon: Headphones,
      label: "File Complaint",
      desc: "Register a new complaint",
      color: "bg-rose-600",
    },
    {
      to: "/consumer/connection",
      icon: Plug,
      label: "My Connection",
      desc: "View meter & connection",
      color: "bg-indigo-600",
    },
    {
      to: "/consumer/bills",
      icon: Receipt,
      label: "Payment History",
      desc: "Past payments & receipts",
      color: "bg-slate-600",
    },
  ];

  const recentBills = bills.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {greeting}, {user?.name ?? MOCK_CONSUMER.name} 👋
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Consumer ID:{" "}
          <span className="font-mono font-semibold text-sky-700">
            {MOCK_CONSUMER.consumer_code}
          </span>
          {" · "}Meter:{" "}
          <span className="font-mono font-semibold">{METER_NUMBER}</span>
          {" · "}Connection:{" "}
          <span className="font-semibold capitalize text-blue-600">
            {MOCK_CONSUMER.connection_status}
          </span>
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Link key={s.label} to={s.to} className="block">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${s.bg}`}
                >
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">{s.label}</p>
                  <p
                    className={`text-xl font-extrabold leading-tight ${s.valueColor}`}
                  >
                    {s.value}
                  </p>
                  <p className="text-[10px] text-slate-400">{s.sub}</p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700">
                View Details <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Current Bill Banner */}
      {current && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                Current Bill Due
              </p>
              <p className="text-lg font-bold text-slate-900">
                {current.bill_number}
              </p>
              <p className="text-sm text-slate-600">
                Period ending {current.billing_period_end} · Due{" "}
                {current.due_date}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-amber-900">
                Rs. {current.due_amount.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <QrPanel amount={current.due_amount} size="sm" />
              </div>

              <div className="flex gap-3">
                <Link
                  to="/consumer/bills"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-50 transition"
                >
                  <FileText className="h-4 w-4" /> View Bill
                </Link>
                <Link
                  to="/consumer/payments"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm"
                >
                  <CreditCard className="h-4 w-4" /> Pay Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((a) => (
            <Link
              key={a.label}
              to={a.to}
              className="flex items-center gap-3 sm:gap-4 bg-white px-4 sm:px-5 py-4 transition hover:bg-slate-50"
            >
              <div
                className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full ${a.color} shadow-sm`}
              >
                <a.icon className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  {a.label}
                </p>
                <p className="text-[10px] sm:text-xs text-slate-400">
                  {a.desc}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
            </Link>
          ))}
        </div>
      </div>

      {/* Water Usage Chart */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">
            Water Usage (units)
          </h2>
        </div>
        <div className="p-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="units" fill="#0284c7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Bills */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Recent Bills</h2>
          <Link
            to="/consumer/bills"
            className="text-xs font-semibold text-sky-600 hover:text-sky-700"
          >
            View all →
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {recentBills.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between px-5 py-3.5"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {b.bill_number}
                </p>
                <p className="text-xs text-slate-500">
                  {b.billing_period_end} · {b.consumption} units
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">
                  Rs. {b.total_amount.toLocaleString()}
                </p>
                <span
                  className={`text-[10px] font-bold uppercase rounded-full px-2 py-0.5 ${
                    b.status === "paid"
                      ? "bg-blue-100 text-blue-700"
                      : b.status === "unpaid"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {b.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
