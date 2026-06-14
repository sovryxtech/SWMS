import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Receipt,
  AlertTriangle,
  Droplets,
  Wallet,
  DollarSign,
  ClipboardList,
  FilePlus,
  Plus,
  CheckCircle2,
  Package,
  BarChart3,
  TrendingUp,
  Calendar,
  ChevronDown,
  Eye,
  Download,
  Upload,
  Wrench,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { StatusBadge } from "@/components/shared/StatusBadge";

/* ── Data ─────────────────────────────────────────────────────────── */

const stats = [
  {
    label: "Total Consumers",
    value: "12,458",
    trend: "+3.5%",
    sub: "from last month",
    trendUp: true,
    icon: Users,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  {
    label: "Total Meters",
    value: "13,982",
    trend: "+2.8%",
    sub: "from last month",
    trendUp: true,
    icon: Droplets,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
  {
    label: "Total Revenue",
    value: "Rs. 28,45,380",
    trend: "+12.5%",
    sub: "from last month",
    trendUp: true,
    icon: Wallet,
    iconBg: "bg-sky-100",
    iconColor: "text-sky-600",
  },
  {
    label: "Pending Bills",
    value: "2,156",
    trend: null,
    sub: "Rs. 18,75,860",
    trendUp: false,
    icon: Receipt,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
  },
  {
    label: "Complaints",
    value: "86",
    trend: null,
    sub: "23 are in progress",
    trendUp: false,
    icon: AlertTriangle,
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
  },
  {
    label: "Low Stock Items",
    value: "15",
    trend: null,
    sub: "Items need attention",
    trendUp: false,
    icon: Package,
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
  },
];

const revenueData = [
  { month: "Nov", revenue: 8500 },
  { month: "Dec", revenue: 12000 },
  { month: "Jan", revenue: 18000 },
  { month: "Feb", revenue: 21000 },
  { month: "Mar", revenue: 26000 },
  { month: "Apr", revenue: 31000 },
  { month: "May", revenue: 38000 },
];

const actions = [
  {
    label: "Add Consumer",
    icon: Plus,
    iconBg: "bg-blue-500",
    to: "/consumers",
  },
  {
    label: "Generate Bill",
    icon: FilePlus,
    iconBg: "bg-blue-500",
    to: "/billing",
  },
  {
    label: "Record Reading",
    icon: ClipboardList,
    iconBg: "bg-blue-500",
    to: "/meter-reading",
  },
  {
    label: "Receive Payment",
    icon: DollarSign,
    iconBg: "bg-emerald-500",
    to: "/payments",
  },
  {
    label: "New Complaint",
    icon: AlertTriangle,
    iconBg: "bg-rose-500",
    to: "/complaints",
  },
  {
    label: "Stock In",
    icon: Download,
    iconBg: "bg-blue-500",
    to: "/inventory",
  },
  {
    label: "Stock Out",
    icon: Upload,
    iconBg: "bg-amber-500",
    to: "/inventory",
  },
  {
    label: "View Reports",
    icon: BarChart3,
    iconBg: "bg-rose-500",
    to: "/reports",
  },
];

const bills = [
  {
    id: "BIL-2081-1345",
    consumer: "Ram Kumar Shrestha",
    month: "Baishakh 2081",
    due: "2081-02-32",
    amount: "Rs. 1,250",
    status: "pending",
  },
  {
    id: "BIL-2081-1344",
    consumer: "Sita Devi Adhikari",
    month: "Baishakh 2081",
    due: "2081-02-32",
    amount: "Rs. 950",
    status: "paid",
  },
  {
    id: "BIL-2081-1343",
    consumer: "Mohan Bahadur Khadka",
    month: "Baishakh 2081",
    due: "2081-02-32",
    amount: "Rs. 1,800",
    status: "partial",
  },
  {
    id: "BIL-2081-1342",
    consumer: "Laxmi Kumari Thapa",
    month: "Baishakh 2081",
    due: "2081-02-32",
    amount: "Rs. 1,150",
    status: "pending",
  },
  {
    id: "BIL-2081-1341",
    consumer: "Gopal Prasad Paudel",
    month: "Baishakh 2081",
    due: "2081-02-32",
    amount: "Rs. 850",
    status: "paid",
  },
];

const notifications = [
  {
    time: "10:30 AM",
    text: "Payment of Rs. 1,250 received from Ram Kumar Shrestha.",
    icon: DollarSign,
    iconBg: "bg-blue-500",
  },
  {
    time: "10:15 AM",
    text: "Meter reading of MTR-1256 recorded successfully.",
    icon: CheckCircle2,
    iconBg: "bg-blue-500",
  },
  {
    time: "09:45 AM",
    text: "New complaint received from Ward No. 7.",
    icon: AlertTriangle,
    iconBg: "bg-amber-500",
  },
  {
    time: "09:10 AM",
    text: "Stock of 15mm Pipe is running low.",
    icon: Package,
    iconBg: "bg-rose-500",
  },
];

const lowStock = [
  { item: "15mm Pipe", available: "12 mtr", icon: Wrench },
  { item: "20mm Valve", available: "5 pcs", icon: Wrench },
  { item: "Water Meter 15mm", available: "3 pcs", icon: Droplets },
  { item: "PPR Pipe 25mm", available: "8 mtr", icon: Wrench },
];

const systemOverview = [
  {
    label: "Total Users",
    value: "42",
    icon: Users,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
  {
    label: "Active Users",
    value: "28",
    icon: Users,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
  {
    label: "Today's Readings",
    value: "1,245",
    icon: Droplets,
    iconBg: "bg-sky-100",
    iconColor: "text-sky-600",
  },
  {
    label: "Today's Collection",
    value: "Rs. 1,45,230",
    icon: Wallet,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
];

/* ── Component ────────────────────────────────────────────────────── */

export default function DashboardPage() {
  const navigate = useNavigate();

  const handleAddConsumer = () => {
    navigate("/add-consumer");
  };

  return (
    <div className="space-y-5">
      {/* Agentation is rendered globally via AppRouter */}
      {/* ── Date / filter row ─────────────────────────────────────── */}
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <Calendar className="h-4 w-4 text-slate-400" />
          May 24, 2024
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          This Month
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </button>
      </div>

      {/* ── Stat cards ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:bg-slate-50 hover:shadow-md"
          >
            <div className="mb-3 flex items-center gap-2.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${stat.iconBg}`}
              >
                <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
              </div>
              <p className="text-xs font-medium leading-tight text-slate-500">
                {stat.label}
              </p>
            </div>
            <p className="text-xl font-bold text-slate-900">{stat.value}</p>
            <div className="mt-1.5 flex items-center gap-2">
              {stat.trend && stat.trendUp && (
                <>
                  <TrendingUp className="h-3 w-3 text-emerald-500" />
                  <span className="text-xs font-semibold text-emerald-600">
                    {stat.trend}
                  </span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Middle row: chart | quick actions | notifications ─────── */}
      <div className="grid gap-4 xl:grid-cols-[2fr_1.5fr_1.3fr]">
        {/* Revenue chart */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Revenue Overview
            </h2>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              This Year
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>
          <div className="h-[260px] px-2 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={revenueData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v / 1000}K`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    borderColor: "#e2e8f0",
                    fontSize: 12,
                    boxShadow: "0 4px 20px rgba(15,23,42,0.1)",
                  }}
                  formatter={(value) => [
                    `Rs. ${Number(value ?? 0).toLocaleString()}`,
                    "Revenue",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#revenueGrad)"
                  dot={{
                    r: 4,
                    fill: "#fff",
                    stroke: "#3b82f6",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 5, fill: "#3b82f6" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Quick Actions
            </h2>
          </div>
          <div className="grid grid-cols-4 p-2">
            {actions.map((action) =>
              action.label === "Add Consumer" ? (
                <button
                  id="add-consumer-btn"
                  key={action.label}
                  type="button"
                  onClick={handleAddConsumer}
                  className="flex flex-col items-center gap-2 rounded-xl p-3 text-center transition hover:bg-slate-50 cursor-pointer"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${action.iconBg} shadow-sm`}
                  >
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-[10px] font-medium leading-tight text-slate-600">
                    {action.label}
                  </span>
                </button>
              ) : (
                <Link
                  key={action.label}
                  to={action.to}
                  className="flex flex-col items-center gap-2 rounded-xl p-3 text-center transition hover:bg-slate-50"
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${action.iconBg} shadow-sm`}
                  >
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-[10px] font-medium leading-tight text-slate-600">
                    {action.label}
                  </span>
                </Link>
              )
            )}
          </div>
        </div>

        {/* Recent notifications */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Notifications
            </h2>
            <Link
              to="/reports"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-50 px-3 py-1">
            {notifications.map((note) => (
              <div key={note.time} className="flex items-start gap-3 py-3 rounded-lg transition hover:bg-slate-50">
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${note.iconBg}`}
                >
                  <note.icon className="h-3.5 w-3.5 text-white" />
                </div>
                <p className="flex-1 text-xs leading-relaxed text-slate-700">
                  {note.text}
                </p>
                <span className="shrink-0 pt-0.5 text-[10px] font-medium text-slate-400">
                  {note.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom row: bills | low stock + system overview ───────── */}
      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        {/* Recent bills */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Bills
            </h2>
            <Link
              to="/billing"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bill No.</th>
                  <th>Consumer Name</th>
                  <th>Month</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) => (
                  <tr key={bill.id} className="transition hover:bg-slate-50">
                    <td className="font-medium text-slate-800">{bill.id}</td>
                    <td>{bill.consumer}</td>
                    <td className="text-slate-500">{bill.month}</td>
                    <td className="text-slate-500">{bill.due}</td>
                    <td className="font-medium text-slate-800">
                      {bill.amount}
                    </td>
                    <td>
                      <StatusBadge status={bill.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                        aria-label="View bill"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>Showing 1 to 5 of 1,256 entries</span>
            <div className="flex items-center gap-1">
              {["«", "1", "2", "3", "4", "...", "252", "»"].map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className={`rounded px-2 py-1 transition ${p === "1" ? "bg-blue-600 text-white" : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 hover:text-blue-600"}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          {/* Low stock alert */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">
                Low Stock Alert
              </h2>
              <Link
                to="/inventory"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View All
              </Link>
            </div>
            <div className="space-y-0.5 px-3 pb-3">
              {lowStock.map((item) => (
                <div
                  key={item.item}
                  className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition hover:bg-slate-50"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                    <item.icon className="h-3.5 w-3.5 text-slate-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-800">
                      {item.item}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Available: {item.available}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-rose-700">
                    Low Stock
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* System overview */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">
                System Overview
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 px-3 pb-4">
              {systemOverview.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3 transition hover:bg-slate-100 hover:border-slate-200"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
                  >
                    <item.icon className={`h-4 w-4 ${item.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p className="truncate text-sm font-bold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
