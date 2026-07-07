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
  CheckCircle2,
  Clock,
  AlertCircle,
  Info,
  TrendingUp,
  TrendingDown,
  Loader2,
} from "lucide-react";
import { useAppSelector } from "@/hooks";
import { useQuery } from "@/hooks";
import { useT } from "@/i18n";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  fetchDashboard,
  type DashboardData,
} from "../services/consumerApi";

function StatusBadge({ status }: { status: string }) {
  const t = useT() as any;
  const map: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-700",
    inactive: "bg-slate-100 text-slate-600",
    suspended: "bg-amber-100 text-amber-700",
    disconnected: "bg-red-100 text-red-700",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {t(status) || status}
    </span>
  );
}

function BillStatusBadge({ status }: { status: string }) {
  const t = useT() as any;
  const styles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    unpaid: "bg-amber-50 text-amber-700 border-amber-200",
    partial: "bg-blue-50 text-blue-700 border-blue-200",
    overdue: "bg-red-50 text-red-700 border-red-200",
  };
  const keyMap: Record<string, string> = {
    paid: "paidStatus",
    unpaid: "unpaid",
    partial: "partial",
    overdue: "overdue",
  };
  const norm = status?.toLowerCase() || "";
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[norm] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
      {t(keyMap[norm]) || status}
    </span>
  );
}

const QUICK_ACTIONS_CONFIG = [
  { to: "/consumer/bills", icon: FileText, labelKey: "navBills", descKey: "viewBillDesc", color: "bg-amber-500" },
  { to: "/consumer/payments", icon: CreditCard, labelKey: "navPayments", descKey: "payBillDesc", color: "bg-blue-500" },
  { to: "/consumer/payments", icon: QrCode, labelKey: "scanQr", descKey: "scanQrDesc", color: "bg-emerald-500" },
  { to: "/consumer/complaints", icon: Headphones, labelKey: "fileComplaint", descKey: "fileComplaintDesc", color: "bg-violet-500" },
  { to: "/consumer/connection", icon: Plug, labelKey: "navMyConnection", descKey: "myConnectionDesc", color: "bg-indigo-500" },
  { to: "/consumer/bills", icon: Receipt, labelKey: "paymentHistory", descKey: "paymentHistoryDesc", color: "bg-slate-500" },
];

const NOTIF_ICONS: Record<string, { icon: typeof CheckCircle2; color: string; bg: string }> = {
  bill_generated: { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
  payment_confirmed: { icon: CreditCard, color: "text-blue-500", bg: "bg-blue-50" },
  payment_verified: { icon: CreditCard, color: "text-blue-500", bg: "bg-blue-50" },
  complaint_received: { icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-50" },
  complaint_status: { icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-50" },
  system: { icon: Info, color: "text-violet-500", bg: "bg-violet-50" },
};

function getNotifIcon(type: string) {
  return NOTIF_ICONS[type] ?? { icon: Info, color: "text-slate-500", bg: "bg-slate-50" };
}

export default function ConsumerDashboardPage() {
  const t = useT() as any;
  const user = useAppSelector((s) => s.auth.user);

  const { data, loading } = useQuery<DashboardData>(
    "consumer-dashboard",
    fetchDashboard,
    { ttl: 60_000 },
  );

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return t("goodMorning");
    if (h < 17) return t("goodAfternoon");
    return t("goodEvening");
  })();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">{t("loadingDashboard")}</span>
      </div>
    );
  }

  const consumer = data?.consumer;
  const currentBill = data?.current_bill ?? null;
  const outstandingDue = data?.outstanding_due ?? 0;
  const lastReading = data?.last_reading ?? null;
  const openComplaintsCount = data?.open_complaints_count ?? 0;
  const chartData = data?.usage_chart ?? [];
  const recentBills = data?.recent_bills ?? [];
  const notifications = data?.notifications ?? [];

  const prevReading = lastReading?.previous_reading ?? 0;
  const currReading = lastReading?.current_reading ?? 0;
  const readingDiff = currReading - prevReading;
  const readingTrend = readingDiff > 0 ? "up" : "down";

  const statCards = [
    {
      label: t("currentBill"),
      value: currentBill ? `Rs. ${currentBill.total_amount.toLocaleString()}` : t("noBill"),
      sub: currentBill ? `${t("due")} ${currentBill.due_date}` : t("allPaid"),
      icon: Receipt,
      accent: "border-l-amber-500",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
      valueColor: "text-amber-600",
      trend: currentBill ? `${currentBill.consumption} ${t("units")} ${t("thisMonth") || 'this month'}` : t("allPaid"),
      trendUp: true,
      to: "/consumer/bills",
    },
    {
      label: t("totalOutstanding"),
      value: outstandingDue > 0 ? `Rs. ${outstandingDue.toLocaleString()}` : "Rs. 0",
      sub: outstandingDue > 0 ? t("amountPending") : t("noDues"),
      icon: CreditCard,
      accent: outstandingDue > 0 ? "border-l-red-500" : "border-l-emerald-500",
      iconBg: outstandingDue > 0 ? "bg-red-50" : "bg-emerald-50",
      iconColor: outstandingDue > 0 ? "text-red-500" : "text-emerald-500",
      valueColor: outstandingDue > 0 ? "text-red-600" : "text-emerald-600",
      trend: outstandingDue > 0 ? t("paymentOverdue") : t("allClear"),
      trendUp: false,
      to: "/consumer/payments",
    },
    {
      label: t("lastReading"),
      value: lastReading ? `${currReading} ${t("units")}` : t("noReading"),
      sub: lastReading?.reading_date ?? "—",
      icon: Droplets,
      accent: "border-l-blue-500",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-500",
      valueColor: "text-blue-600",
      trend: readingDiff !== 0 ? `${readingDiff > 0 ? "+" : ""}${readingDiff} ${t("fromLast") || 'from last'}` : t("firstReading"),
      trendUp: readingTrend === "up",
      to: "/consumer/connection",
    },
    {
      label: t("openComplaints") || "Open Complaints",
      value: String(openComplaintsCount),
      sub: openComplaintsCount > 0 ? t("awaitingResolution") : t("allResolved"),
      icon: AlertTriangle,
      accent: openComplaintsCount > 0 ? "border-l-violet-500" : "border-l-emerald-500",
      iconBg: openComplaintsCount > 0 ? "bg-violet-50" : "bg-emerald-50",
      iconColor: openComplaintsCount > 0 ? "text-violet-500" : "text-emerald-500",
      valueColor: openComplaintsCount > 0 ? "text-violet-600" : "text-emerald-600",
      trend: openComplaintsCount > 0 ? `${openComplaintsCount} ${t("open")}` : t("allResolved"),
      trendUp: openComplaintsCount > 0,
      to: "/consumer/complaints",
    },
  ];

  return (
    <div className="space-y-6 max-w-[1440px]">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {greeting}, {consumer?.name ?? user?.name ?? "Consumer"}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-sm text-slate-500">
            <span className="font-mono text-blue-600 font-semibold">{consumer?.consumer_code ?? "—"}</span>
            <span className="text-slate-300">|</span>
            <span>{consumer?.meter_number ?? "—"}</span>
            <span className="text-slate-300">|</span>
            <StatusBadge status={consumer?.connection_status ?? "active"} />
          </div>
        </div>
        <div className="text-right text-xs text-slate-400">
          <p>{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((s) => (
          <Link key={s.label} to={s.to} className="group block">
            <div className={`h-[110px] rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 ${s.accent} border-l-[5px]`}>
              <div className="flex items-start justify-between p-5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">{s.label}</p>
                  <p className={`text-xl font-bold mt-0.5 leading-tight ${s.valueColor}`}>{s.value}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>
                </div>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.iconBg} ${s.iconColor}`}>
                  <s.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="flex items-center gap-1 px-5 pb-0 -mt-1">
                {s.trendUp ? (
                  <TrendingUp className="h-3 w-3 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-400" />
                )}
                <span className="text-[10px] text-slate-400">{s.trend}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Current Bill Section */}
      {currentBill && (
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white shadow-sm overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            <div className="flex-1 p-6 lg:pr-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">{t("currentBillDue")}</p>
              <h3 className="text-lg font-bold text-slate-900 mt-1">{currentBill.bill_number}</h3>
              <p className="text-sm text-slate-500 mt-0.5">
                {t("periodEnding")} {currentBill.billing_period_end} &middot; {t("due")} {currentBill.due_date}
              </p>
              <p className="text-3xl font-bold text-amber-700 mt-3">Rs. {currentBill.due_amount.toLocaleString()}</p>
              <div className="flex items-center gap-3 mt-4">
                <Link
                  to="/consumer/bills"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-amber-700 hover:bg-amber-50 transition shadow-sm"
                >
                  <FileText className="h-4 w-4" /> {t("view")}
                </Link>
                <Link
                  to="/consumer/payments"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-sm"
                >
                  <CreditCard className="h-4 w-4" /> {t("payNow")}
                </Link>
              </div>
            </div>
            <div className="hidden lg:flex w-px bg-amber-200 my-6" />
            <div className="lg:w-[280px] p-6 flex flex-col items-center justify-center">
              <QrPanel amount={currentBill.due_amount} size="md" />
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-slate-800 mb-3">{t("quickActions")}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {QUICK_ACTIONS_CONFIG.map((a) => (
            <Link
              key={a.labelKey}
              to={a.to}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 h-[72px]"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.color} shadow-sm`}>
                <a.icon className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{t(a.labelKey)}</p>
                <p className="text-[11px] text-slate-400 truncate">{t(a.descKey)}</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-500 transition-colors" />
            </Link>
          ))}
        </div>
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 min-h-[300px]">
        {/* Water Usage Chart */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
            <h3 className="text-sm font-semibold text-slate-800">{t("waterUsage")}</h3>
          </div>
          <div className="flex-1 min-h-0 p-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barCategoryGap="25%" margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={28} />
                  <Tooltip
                    cursor={{ fill: "#f1f5f9" }}
                    contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12 }}
                    formatter={(v: any) => [`${v} ${t("units")}`, t("usage")] as any}
                    labelFormatter={(l) => `${t("month") || 'Month'}: ${l}`}
                  />
                  <Bar dataKey="units" fill="#2563eb" radius={[5, 5, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">{t("noUsageData")}</div>
            )}
          </div>
        </div>

        {/* Recent Bills */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">{t("recentBills")}</h3>
            <Link to="/consumer/bills" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentBills.length > 0 ? recentBills.map((b) => (
              <div key={b.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">{b.bill_number}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {b.billing_period_end?.slice(0, 7)} &middot; {b.consumption} {t("units")}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-sm font-bold text-slate-900">Rs. {b.total_amount.toLocaleString()}</p>
                  <BillStatusBadge status={b.status} />
                </div>
              </div>
            )) : (
              <div className="px-5 py-8 text-center text-sm text-slate-400">{t("noBillsFound")}</div>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">{t("notifications")}</h3>
            <Link to="/consumer/notifications" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {notifications.length > 0 ? notifications.map((n) => {
              const meta = getNotifIcon(n.type);
              const IconComp = meta.icon;
              return (
                <div key={n.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}>
                    <IconComp className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                  </div>
                </div>
              );
            }) : (
              <div className="px-5 py-8 text-center text-sm text-slate-400">{t("noNotifications")}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
