import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Users, Receipt, AlertTriangle, Droplets, Wallet, DollarSign,
  ClipboardList, FilePlus, Plus, BarChart3,
  Calendar, ChevronDown, Download, Upload,
  Clock, UserPlus, Bell,
} from "lucide-react";
import { PieChart, Pie, Cell } from "recharts";
import {
  StatCard, Skeleton, SkeletonStatCard, SkeletonChart, SkeletonDonut,
} from "@/components/shared";
import { usePageData } from "@/hooks/usePageData";
import {
  fetchSummary, fetchMonthlyRevenue, fetchCollectionEfficiency,
} from "../services/dashboardService";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Payment, Consumer } from "@/types";
import { useT } from "@/i18n";
import { useNepali } from "@/hooks";
import { NepaliDateDisplay } from "@/components/shared/NepaliDateDisplay";

function RefreshBar({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`fixed left-0 top-0 z-50 h-[3px] bg-blue-500 transition-all duration-500 ${
        visible ? "w-[85%] opacity-100" : "w-full opacity-0"
      }`}
      style={{ transitionProperty: "width, opacity" }}
    />
  );
}

export default function DashboardPage() {
  const t = useT();
  const { num, currency } = useNepali();
  const [period, setPeriod] = useState("this_month");

  const PERIOD_OPTIONS = [
    { labelKey: "thisMonth"    as const, value: "this_month"    },
    { labelKey: "lastMonth"    as const, value: "last_month"    },
    { labelKey: "last3Months"  as const, value: "last_3_months" },
    { labelKey: "last6Months"  as const, value: "last_6_months" },
    { labelKey: "thisYear"     as const, value: "this_year"     },
    { labelKey: "allTime"      as const, value: "all_time"      },
  ] as const;

  const { data, loading } = usePageData(`dashboard_v2_${period}`, () =>
    Promise.all([
      fetchSummary(period),
      fetchMonthlyRevenue(period),
      fetchCollectionEfficiency(period),
    ]).then(([summary, monthlyRevenue, collectionEfficiency]) => ({
      summary, monthlyRevenue, collectionEfficiency,
    })),
  );

  const { summary = null, monthlyRevenue = [], collectionEfficiency = null } = data ?? {};
  const [pendingPayments, setPendingPayments]   = useState<Payment[]>([]);
  const [recentConsumers, setRecentConsumers]   = useState<Consumer[]>([]);
  const [notifications, setNotifications]       = useState<unknown[]>([]);
  const [periodOpen, setPeriodOpen]             = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get(endpoints.payments.list, { params: { payment_status: "pending", per_page: 5, page: 1 } })
      .then((res) => setPendingPayments(res.data?.data ?? [])).catch(() => {});
    api.get(endpoints.consumers.list, { params: { per_page: 5, page: 1, connection_status: "pending" } })
      .then((res) => setRecentConsumers(res.data?.data ?? [])).catch(() => {});
    api.get(endpoints.notifications.list, { params: { per_page: 5, page: 1 } })
      .then((res) => setNotifications(res.data?.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) setPeriodOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const currentPeriodLabel = t(
    PERIOD_OPTIONS.find((o) => o.value === period)?.labelKey ?? "thisMonth"
  );

  const isFirstLoad  = !data && loading;
  const isRefreshing = !!data && loading;

  const actions = [
    { labelKey: "addConsumer"    as const, icon: Plus,          iconBg: "bg-blue-500",    to: "/add-consumer"       },
    { labelKey: "generateBill"   as const, icon: FilePlus,      iconBg: "bg-blue-500",    to: "/billing/generate"   },
    { labelKey: "recordReading"  as const, icon: ClipboardList, iconBg: "bg-blue-500",    to: "/meter-reading"      },
    { labelKey: "receivePayment" as const, icon: DollarSign,    iconBg: "bg-emerald-500", to: "/payments/record"    },
    { labelKey: "newComplaint"   as const, icon: AlertTriangle, iconBg: "bg-rose-500",    to: "/add-complaint"      },
    { labelKey: "stockIn"        as const, icon: Download,      iconBg: "bg-blue-500",    to: "/inventory/stock-in" },
    { labelKey: "stockOut"       as const, icon: Upload,        iconBg: "bg-amber-500",   to: "/inventory/stock-out"},
    { labelKey: "viewReports"    as const, icon: BarChart3,     iconBg: "bg-rose-500",    to: "/reports"            },
  ];

  const statCards = [
    { labelKey: "registeredConsumers" as const, value: num(summary?.total_consumers ?? 0),     icon: Users,         variant: "blue"    as const, statusKey: "active"      as const },
    { labelKey: "newConsumers"        as const, value: num(summary?.new_consumers ?? 0),       icon: Users,         variant: "cyan"    as const, statusKey: "thisPeriod"  as const },
    { labelKey: "revenueCollection"   as const, value: currency(summary?.total_collected ?? 0),icon: Wallet,        variant: "emerald" as const, statusKey: "collected"   as const },
    { labelKey: "outstandingBills"    as const, value: currency(summary?.outstanding ?? 0),    icon: Receipt,       variant: "amber"   as const, statusKey: "needsAction" as const },
    { labelKey: "pendingComplaints"   as const, value: num(summary?.pending_complaints ?? 0),  icon: AlertTriangle, variant: "rose"    as const, statusKey: "pending"     as const },
    { labelKey: "meterReadings"       as const, value: num(summary?.meter_readings_count ?? 0),icon: Droplets,      variant: "purple"  as const, statusKey: "recorded"    as const },
  ];

  const chartData = (() => {
    if (monthlyRevenue.length === 0) return [];
    const months = monthlyRevenue.map((r) => r.month);
    const min = months.reduce((a, b) => (a < b ? a : b));
    const max = months.reduce((a, b) => (a > b ? a : b));
    const result: { month: string; revenue: number }[] = [];
    let cur = min;
    while (cur <= max) {
      const found = monthlyRevenue.find((r) => r.month === cur);
      result.push({ month: cur, revenue: found ? found.total : 0 });
      const [y, m] = cur.split("-").map(Number);
      const d = new Date(y, m, 1);
      cur = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }
    return result;
  })();

  // ── First-ever load skeleton ──────────────────────────────────────────────
  if (isFirstLoad) {
    return (
      <div className="space-y-4 w-full min-w-0" aria-busy="true">
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <div className="grid gap-3 grid-cols-1 lg:grid-cols-[1.5fr_1.2fr] xl:grid-cols-[1.8fr_1.2fr_1fr]">
          {[220, 220, 220].map((h, i) => (
            <div key={i} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm" style={{ minHeight: 280 }}>
              <Skeleton className="mb-4 h-4 w-36" /><SkeletonChart height={h} />
            </div>
          ))}
        </div>
        <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <Skeleton className="mb-3 h-4 w-28" />
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="flex items-center gap-3">
                    <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                    <Skeleton className="h-3 flex-1" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Loaded ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4 w-full min-w-0">
      <RefreshBar visible={isRefreshing} />

      {/* Period controls */}
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <Calendar className="h-4 w-4 text-slate-400" />
          <NepaliDateDisplay date={new Date().toISOString()} format="short" />
        </button>
        <div ref={periodRef} className="relative">
          <button
            type="button"
            onClick={() => setPeriodOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            {currentPeriodLabel}
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>
          {periodOpen && (
            <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { setPeriod(opt.value); setPeriodOpen(false); }}
                  className={`flex w-full px-4 py-2.5 text-left text-xs font-medium transition hover:bg-slate-50 ${opt.value === period ? "bg-blue-50 text-blue-700" : "text-slate-700"}`}
                >
                  {t(opt.labelKey)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {isRefreshing
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonStatCard key={i} />)
          : statCards.map((s) => (
              <StatCard
                key={s.labelKey}
                label={t(s.labelKey)}
                value={s.value}
                icon={s.icon}
                variant={s.variant}
                status={t(s.statusKey)}
              />
            ))}
      </div>

      {/* Middle row — equal-height cards via grid rows */}
      <div className="grid gap-3 grid-cols-1 lg:grid-cols-[1.5fr_1.2fr] xl:grid-cols-[1.8fr_1.2fr_1fr] items-start">

        {/* Revenue chart */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md flex flex-col min-w-0" style={{ minHeight: 280 }}>
          <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("revenueOverview")}</h2>
          </div>
          {/* Fixed-height chart area — prevents card from ballooning */}
          <div className="px-3 pb-3 flex-1" style={{ height: 240, minHeight: 240 }}>
            {isRefreshing ? <SkeletonChart height={220} /> : chartData.length > 0 ? (
              <div className="flex items-end gap-[3px] pt-2" style={{ height: "100%" }}>
                {(() => {
                  const maxVal = Math.max(...chartData.map((d) => d.revenue), 1);
                  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
                  return chartData.map((d) => {
                    const [, m] = d.month.split("-");
                    const pct = maxVal > 0 ? (d.revenue / maxVal) * 100 : 0;
                    return (
                      <div key={d.month} className="flex flex-col items-center justify-end flex-1 min-w-0" style={{ height: "100%" }}>
                        <div
                          className="w-full bg-blue-500 rounded-t-sm transition-all duration-500"
                          style={{ height: `${pct}%`, minHeight: d.revenue > 0 ? 4 : 0 }}
                          title={currency(d.revenue)}
                        />
                        <span className="text-[10px] text-slate-400 mt-1 shrink-0">{months[parseInt(m) - 1]}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">{t("noData")}</div>
            )}
          </div>
        </div>

        {/* Collection efficiency */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md min-w-0 flex flex-col" style={{ minHeight: 280 }}>
          <div className="px-4 pt-3 pb-2 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("collectionEfficiency")}</h2>
          </div>
          <div className="flex-1 flex items-center justify-center px-4 pb-4">
            {isRefreshing ? (
              <div className="flex flex-col items-center gap-3 w-full">
                <SkeletonDonut size={130} />
                <div className="w-full max-w-[180px] space-y-2">
                  {[1,2,3].map(i=><div key={i} className="flex justify-between"><Skeleton className="h-3 w-20"/><Skeleton className="h-3 w-14"/></div>)}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 w-full">
                <div className="relative shrink-0" style={{ width: 130, height: 130 }}>
                  <PieChart width={130} height={130}>
                    <Pie
                      data={collectionEfficiency
                        ? [{ name: t("collected"), value: collectionEfficiency.total_collected }, { name: t("outstandingAmount"), value: Math.max(0, collectionEfficiency.total_billed - collectionEfficiency.total_collected) }]
                        : [{ name: "Empty", value: 1 }]}
                      cx={65} cy={65} innerRadius={38} outerRadius={55}
                      startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0} isAnimationActive={false}
                    >
                      <Cell fill="#10b981" /><Cell fill="#f59e0b" />
                    </Pie>
                  </PieChart>
                  <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-slate-800">
                    {collectionEfficiency ? `${collectionEfficiency.efficiency}%` : "—"}
                  </span>
                </div>
                <div className="w-full max-w-[200px] space-y-1.5">
                  {[
                    { key: "totalBilled"  as const, val: collectionEfficiency?.total_billed    ?? 0, color: "text-slate-800"   },
                    { key: "totalPaid"    as const, val: collectionEfficiency?.total_collected  ?? 0, color: "text-emerald-600" },
                    { key: "outstandingAmount" as const, val: (collectionEfficiency?.total_billed ?? 0) - (collectionEfficiency?.total_collected ?? 0), color: "text-amber-600" },
                  ].map(({ key, val, color }) => (
                    <div key={key} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-slate-500 truncate">{t(key)}</span>
                      <span className={`font-medium tabular-nums shrink-0 ${color}`}>{currency(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent notifications — capped height with internal scroll */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm min-w-0 flex flex-col" style={{ minHeight: 280 }}>
          <div className="px-4 py-3 border-b border-slate-100 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("notifications")}</h2>
          </div>
          {/* overflow-y-auto keeps this panel from growing beyond the analytics row height */}
          <div className="divide-y divide-slate-50 overflow-y-auto flex-1" style={{ maxHeight: 240 }}>
            {(notifications as { id: number; type?: string; message?: string; title?: string; created_at?: string }[]).length > 0
              ? (notifications as { id: number; type?: string; message?: string; title?: string; created_at?: string }[]).slice(0, 8).map((n) => (
                  <div key={n.id} className="flex items-start gap-2.5 px-4 py-2.5">
                    <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full mt-0.5 ${ n.type === "payment" ? "bg-blue-500" : n.type === "complaint" ? "bg-rose-500" : "bg-blue-500" }`}>
                      <Bell className="h-3 w-3 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 leading-snug line-clamp-2">{n.message ?? n.title}</p>
                    </div>
                  </div>
                ))
              : (
                <div className="flex flex-1 items-center justify-center px-4 py-8">
                  <p className="text-xs text-slate-400">{t("noNotifications")}</p>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-start">

        {/* Payment verification */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md min-w-0">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">{t("paymentVerification")}</h2>
            <Link to="/payments" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50 px-3">
            {pendingPayments.length > 0 ? pendingPayments.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center gap-2.5 py-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500">
                  <Clock className="h-3 w-3 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{p.consumer?.name ?? `#${p.consumer_id}`}</p>
                  <p className="text-[10px] text-slate-400">{currency(p.amount)} · {p.payment_method}</p>
                </div>
                <NepaliDateDisplay date={p.payment_date} format="short" className="shrink-0 text-[10px] font-medium text-slate-400" />
              </div>
            )) : (
              <div className="flex items-center justify-center py-10">
                <p className="text-xs text-slate-400">{t("noRecords")}</p>
              </div>
            )}
          </div>
        </div>

        {/* New registrations */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md min-w-0">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">{t("newConsumers")}</h2>
            <Link to="/consumer-verification" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50 px-3">
            {recentConsumers.length > 0 ? recentConsumers.slice(0, 4).map((c) => (
              <div key={c.id} className="flex items-center gap-2.5 py-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500">
                  <UserPlus className="h-3 w-3 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{c.name}</p>
                  <p className="text-[10px] text-slate-400">{c.consumer_code}</p>
                </div>
                <Link to={`/consumers/${c.id}`} className="shrink-0 text-[10px] font-semibold text-blue-600 hover:text-blue-700">
                  {t("verify")}
                </Link>
              </div>
            )) : (
              <div className="flex items-center justify-center py-10">
                <p className="text-xs text-slate-400">{t("noRecords")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm min-w-0">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">{t("quickActions")}</h2>
          </div>
          <div className="grid grid-cols-4 gap-1 p-3">
            {actions.map((action) => (
              <Link
                key={action.labelKey}
                to={action.to}
                className="flex flex-col items-center gap-1.5 rounded-xl p-1.5 text-center transition hover:bg-slate-50"
              >
                <div className={`flex items-center justify-center rounded-full ${action.iconBg} shadow-sm`} style={{ width: 38, height: 38 }}>
                  <action.icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-[10px] font-medium leading-tight text-slate-600">{t(action.labelKey)}</span>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
