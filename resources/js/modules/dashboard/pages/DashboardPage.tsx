import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users, Receipt, AlertTriangle, Droplets, Wallet, DollarSign,
  ClipboardList, FilePlus, Plus, BarChart3,
  Calendar, ChevronDown, Download, Upload,
  Clock, UserPlus, Bell, AlertCircle, RefreshCw,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
} from "recharts";
import { PieChart, Pie, Cell } from "recharts";
import {
  StatCard, Skeleton, SkeletonStatCard, SkeletonChart, SkeletonDonut,
} from "@/components/shared";
import {
  fetchSummary, fetchMonthlyRevenue, fetchCollectionEfficiency,
  fetchDashboardPaymentVerification, fetchDashboardNewConsumers,
  fetchDashboardNotifications,
} from "../services/dashboardService";
import type {
  DashboardPayment, DashboardConsumer, DashboardNotification,
} from "../services/types";
import { NepaliDateDisplay } from "@/components/shared/NepaliDateDisplay";
import { useT } from "@/i18n";
import { useNepali } from "@/hooks";

/* ── Helpers ──────────────────────────────────────────────────────────────── */

function relativeTime(dateStr: string, t: ReturnType<typeof useT>): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  if (diffMs < 0) return t("justNow");
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return t("justNow");
  if (mins < 60) return `${mins}${t("minutesAgo")}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}${t("hoursAgo")}`;
  const days = Math.floor(hrs / 24);
  return `${days}${t("daysAgo")}`;
}

const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function formatMonthLabel(m: string): string {
  const parts = m.split("-");
  if (parts.length < 2) return m;
  const monthIdx = parseInt(parts[1], 10) - 1;
  return MONTHS_SHORT[monthIdx] ?? m;
}

/* ── Refresh progress bar ─────────────────────────────────────────────────── */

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

/* ── Compact empty state ──────────────────────────────────────────────────── */

function EmptyState({ message, sub }: { message: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 mb-2">
        <Bell className="h-4 w-4 text-slate-400" />
      </div>
      <p className="text-xs font-medium text-slate-500">{message}</p>
      {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

/* ── Recharts custom tooltip ──────────────────────────────────────────────── */

function RevenueTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  const { currency } = useNepali();
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-[10px] font-medium text-slate-500">{label}</p>
      <p className="text-sm font-bold text-slate-800">{currency(payload[0].value)}</p>
    </div>
  );
}

/* ── Dashboard data hook ──────────────────────────────────────────────────── */

interface DashboardData {
  summary: Awaited<ReturnType<typeof fetchSummary>> | null;
  monthlyRevenue: Awaited<ReturnType<typeof fetchMonthlyRevenue>>;
  collectionEfficiency: Awaited<ReturnType<typeof fetchCollectionEfficiency>> | null;
}

const _dashCache = new Map<string, DashboardData>();

function useDashboardCore(period: string) {
  const [data, setData] = useState<DashboardData | null>(() => _dashCache.get(period) ?? null);
  const [loading, setLoading] = useState(!_dashCache.has(period));
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const seqRef = useRef(0);

  const load = useCallback(async (key: string, seq: number) => {
    setLoading(true);
    setError(null);
    try {
      const [summary, monthlyRevenue, collectionEfficiency] = await Promise.all([
        fetchSummary(key),
        fetchMonthlyRevenue(key),
        fetchCollectionEfficiency(key),
      ]);
      if (!mountedRef.current || seq !== seqRef.current) return;
      const payload: DashboardData = { summary, monthlyRevenue, collectionEfficiency };
      _dashCache.set(key, payload);
      setData(payload);
      setError(null);
    } catch (err: unknown) {
      if (!mountedRef.current || seq !== seqRef.current) return;
      const msg = err instanceof Error ? err.message : "Failed to load dashboard data";
      setError(msg);
    } finally {
      if (mountedRef.current && seq === seqRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const seq = ++seqRef.current;

    const cached = _dashCache.get(period);
    if (cached) {
      setData(cached);
      setLoading(false);
      setError(null);
      return;
    }

    load(period, seq);

    return () => { mountedRef.current = false; };
  }, [period, load]);

  const refresh = useCallback(() => {
    _dashCache.delete(period);
    load(period, ++seqRef.current);
  }, [period, load]);

  return { data, loading, error, refresh };
}

/* ── Main Dashboard ───────────────────────────────────────────────────────── */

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

  /* ── Core dashboard data (summary + chart + collection) ────────────────── */
  const { data, loading, error } = useDashboardCore(period);

  const { summary = null, monthlyRevenue = [], collectionEfficiency = null } = data ?? {};

  /* ── Secondary data (payments, consumers, notifications) ───────────────── */
  const [pendingPayments, setPendingPayments]     = useState<DashboardPayment[]>([]);
  const [recentConsumers, setRecentConsumers]     = useState<DashboardConsumer[]>([]);
  const [notifications, setNotifications]         = useState<DashboardNotification[]>([]);
  const [secondaryLoading, setSecondaryLoading]   = useState(true);

  useEffect(() => {
    let cancelled = false;
    setSecondaryLoading(true);

    Promise.all([
      fetchDashboardPaymentVerification(period),
      fetchDashboardNewConsumers(period),
      fetchDashboardNotifications(),
    ])
      .then(([payments, consumers, notifs]) => {
        if (cancelled) return;
        setPendingPayments(payments);
        setRecentConsumers(consumers);
        setNotifications(notifs);
      })
      .catch(() => { /* silent — secondary data is non-critical */ })
      .finally(() => { if (!cancelled) setSecondaryLoading(false); });

    return () => { cancelled = true; };
  }, [period]);

  /* ── Period dropdown ───────────────────────────────────────────────────── */
  const [periodOpen, setPeriodOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);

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

  /* ── Quick actions ─────────────────────────────────────────────────────── */
  const actions = [
    { labelKey: "addConsumer"     as const, icon: Plus,          iconBg: "bg-blue-500",    to: "/add-consumer"       },
    { labelKey: "generateBill"    as const, icon: FilePlus,      iconBg: "bg-blue-500",    to: "/billing/generate"   },
    { labelKey: "recordReading"   as const, icon: ClipboardList, iconBg: "bg-blue-500",    to: "/meter-reading"      },
    { labelKey: "receivePayment"  as const, icon: DollarSign,    iconBg: "bg-emerald-500", to: "/payments/record"    },
    { labelKey: "newComplaint"    as const, icon: AlertTriangle, iconBg: "bg-rose-500",    to: "/add-complaint"      },
    { labelKey: "viewReports"     as const, icon: Download,      iconBg: "bg-blue-500",    to: "/reports"            },
    { labelKey: "meterReading"    as const, icon: Upload,        iconBg: "bg-amber-500",   to: "/meter-reading"      },
    { labelKey: "reportsAnalytics" as const, icon: BarChart3,    iconBg: "bg-rose-500",    to: "/reports"            },
  ];

  /* ── KPI cards ─────────────────────────────────────────────────────────── */
  const statCards = [
    { labelKey: "registeredConsumers" as const, value: num(summary?.total_consumers ?? 0),     icon: Users,         variant: "blue"    as const, statusKey: "active"      as const },
    { labelKey: "newConsumers"        as const, value: num(summary?.new_consumers ?? 0),       icon: Users,         variant: "cyan"    as const, statusKey: "thisPeriod"  as const },
    { labelKey: "revenueCollection"   as const, value: currency(summary?.total_collected ?? 0),icon: Wallet,        variant: "emerald" as const, statusKey: "collected"   as const },
    { labelKey: "outstandingBills"    as const, value: currency(summary?.outstanding ?? 0),    icon: Receipt,       variant: "amber"   as const, statusKey: "needsAction" as const },
    { labelKey: "pendingComplaints"   as const, value: num(summary?.pending_complaints ?? 0),  icon: AlertTriangle, variant: "rose"    as const, statusKey: "pending"     as const },
    { labelKey: "meterReadings"       as const, value: num(summary?.meter_readings_count ?? 0),icon: Droplets,      variant: "purple"  as const, statusKey: "recorded"    as const },
  ];

  /* ── Chart data: fill missing months ───────────────────────────────────── */
  const chartData = (() => {
    if (monthlyRevenue.length === 0) return [];
    const months = monthlyRevenue.map((r) => r.month);
    const min = months.reduce((a, b) => (a < b ? a : b));
    const max = months.reduce((a, b) => (a > b ? a : b));
    const result: { month: string; label: string; revenue: number }[] = [];
    let cur = min;
    while (cur <= max) {
      const found = monthlyRevenue.find((r) => r.month === cur);
      result.push({ month: cur, label: formatMonthLabel(cur), revenue: found ? found.total : 0 });
      const [y, m] = cur.split("-").map(Number);
      const d = new Date(y, m, 1);
      cur = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }
    return result;
  })();

  /* ── Error state ───────────────────────────────────────────────────────── */
  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 mb-4">
          <AlertCircle className="h-7 w-7 text-rose-500" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800">{t("dashboardLoadError")}</h3>
        <p className="mt-1 text-xs text-slate-500 max-w-xs">{error}</p>
        <button
          type="button"
          onClick={() => { _dashCache.clear(); window.location.reload(); }}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t("retry")}
        </button>
      </div>
    );
  }

  /* ── First-ever load skeleton ──────────────────────────────────────────── */
  if (isFirstLoad) {
    return (
      <div className="space-y-4 w-full min-w-0" aria-busy="true">
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <div className="grid gap-3 grid-cols-1 lg:grid-cols-[1.6fr_1fr_1fr] items-start">
          {[220, 220, 220].map((h, i) => (
            <div key={i} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm" style={{ minHeight: 260 }}>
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

  /* ── Loaded state ──────────────────────────────────────────────────────── */
  return (
    <div className="space-y-4 w-full min-w-0">
      <RefreshBar visible={isRefreshing} />

      {/* Period controls */}
      <div className="flex items-center justify-end gap-2">
        <div ref={periodRef} className="relative">
          <button
            type="button"
            onClick={() => setPeriodOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Calendar className="h-4 w-4 text-slate-400" />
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
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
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

      {/* Middle row — Revenue chart + Collection Efficiency + Notifications */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-[1.6fr_1fr_1fr] items-stretch">

        {/* Revenue chart */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md flex flex-col min-w-0 h-full" style={{ minHeight: 320 }}>
          <div className="flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("revenueOverview")}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600">
              {currentPeriodLabel}
            </span>
          </div>
          <div className="flex-1 px-3 pb-4" style={{ minHeight: 260 }}>
            {isRefreshing ? (
              <SkeletonChart height={240} />
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top: 24, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)}
                  />
                  <Tooltip content={<RevenueTooltip />} cursor={{ fill: "rgba(59,130,246,0.06)" }} />
                  <Bar
                    dataKey="revenue"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={44}
                  >
                    <LabelList
                      dataKey="revenue"
                      position="top"
                      formatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v > 0 ? String(v) : ""}
                      style={{ fontSize: 9, fill: "#64748b", fontWeight: 600 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col h-full items-center justify-center text-center px-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 mb-2">
                  <BarChart3 className="h-5 w-5 text-slate-400" />
                </div>
                <p className="text-xs font-medium text-slate-500">{t("revenueNoData")}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{t("tryAnotherPeriod")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Collection efficiency */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md min-w-0 flex flex-col h-full" style={{ minHeight: 320 }}>
          <div className="px-4 pt-4 pb-2 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("collectionEfficiency")}</h2>
          </div>
          <div className="flex-1 flex items-center justify-center px-4 pb-6">
            {isRefreshing ? (
              <div className="flex flex-col items-center gap-3 w-full">
                <SkeletonDonut size={140} />
                <div className="w-full max-w-[180px] space-y-2">
                  {[1,2,3].map(i=><div key={i} className="flex justify-between"><Skeleton className="h-3 w-20"/><Skeleton className="h-3 w-14"/></div>)}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 w-full">
                <div className="relative shrink-0" style={{ width: 150, height: 150 }}>
                  <PieChart width={150} height={150}>
                    <Pie
                      data={
                        collectionEfficiency && collectionEfficiency.total_billed > 0
                          ? [
                              { name: t("collected"), value: collectionEfficiency.total_collected },
                              { name: t("outstandingAmount"), value: Math.max(0, collectionEfficiency.total_billed - collectionEfficiency.total_collected) },
                            ]
                          : [{ name: "Empty", value: 1 }]
                      }
                      cx={75} cy={75} innerRadius={44} outerRadius={62}
                      startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0} isAnimationActive={false}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill={collectionEfficiency && collectionEfficiency.total_billed > 0 ? "#f59e0b" : "#e2e8f0"} />
                    </Pie>
                  </PieChart>
                  <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-slate-800">
                    {collectionEfficiency ? `${collectionEfficiency.efficiency}%` : "—"}
                  </span>
                </div>
                <div className="w-full max-w-[210px] space-y-2">
                  {[
                    { key: "totalBilled"       as const, val: collectionEfficiency?.total_billed    ?? 0, color: "text-slate-800",   dot: "bg-slate-400" },
                    { key: "totalPaid"         as const, val: collectionEfficiency?.total_collected  ?? 0, color: "text-emerald-600", dot: "bg-emerald-500" },
                    { key: "outstandingAmount" as const, val: Math.max(0, (collectionEfficiency?.total_billed ?? 0) - (collectionEfficiency?.total_collected ?? 0)), color: "text-amber-600", dot: "bg-amber-500" },
                  ].map(({ key, val, color, dot }) => (
                    <div key={key} className="flex items-center justify-between text-xs gap-2">
                      <span className="flex items-center gap-1.5 text-slate-500 truncate">
                        <span className={`inline-block h-2 w-2 rounded-full shrink-0 ${dot}`} />
                        {t(key)}
                      </span>
                      <span className={`font-semibold tabular-nums shrink-0 ${color}`}>{currency(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm min-w-0 flex flex-col h-full" style={{ minHeight: 320 }}>
          <div className="px-4 py-3 border-b border-slate-100 shrink-0 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">{t("notifications")}</h2>
            <Link to="/notifications" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto flex-1">
            {isRefreshing || secondaryLoading ? (
              <div className="space-y-3 p-4">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-start gap-2.5">
                    <Skeleton className="h-6 w-6 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-1"><Skeleton className="h-3 w-full" /><Skeleton className="h-2 w-16" /></div>
                  </div>
                ))}
              </div>
            ) : notifications.length > 0 ? (
              notifications.slice(0, 6).map((n) => (
                <div key={n.id} className="flex items-start gap-2.5 px-4 py-3">
                  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full mt-0.5 ${
                    n.type?.startsWith("payment") ? "bg-blue-500" :
                    n.type?.startsWith("complaint") ? "bg-rose-500" :
                    n.type?.startsWith("bill") ? "bg-amber-500" : "bg-blue-500"
                  }`}>
                    <Bell className="h-3 w-3 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-800 leading-snug line-clamp-2">
                      {n.message || n.subject}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{relativeTime(n.created_at, t)}</p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState message={t("noNotificationsFound")} />
            )}
          </div>
        </div>
      </div>

      {/* Bottom row — Payment Verification + New Consumers + Quick Actions */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch">

        {/* Payment verification */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md min-w-0 flex flex-col h-full" style={{ minHeight: 240 }}>
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("paymentVerification")}</h2>
            <Link to="/payments" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50 px-3 flex-1">
            {isRefreshing || secondaryLoading ? (
              <div className="space-y-3 py-3">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-1"><Skeleton className="h-3 w-24" /><Skeleton className="h-2 w-16" /></div>
                  </div>
                ))}
              </div>
            ) : pendingPayments.length > 0 ? (
              pendingPayments.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center gap-2.5 py-2.5">
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    p.payment_status === "pending" ? "bg-amber-500" : "bg-emerald-500"
                  }`}>
                    {p.payment_status === "pending"
                      ? <Clock className="h-3 w-3 text-white" />
                      : <DollarSign className="h-3 w-3 text-white" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-800 truncate">{p.consumer?.name ?? `#${p.consumer_id}`}</p>
                    <p className="text-[10px] text-slate-400">{currency(p.amount)} · {p.payment_method}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                      p.payment_status === "pending"
                        ? "bg-amber-50 text-amber-600"
                        : "bg-emerald-50 text-emerald-600"
                    }`}>
                      {p.payment_status}
                    </span>
                    <NepaliDateDisplay date={p.payment_date} format="short" className="block text-[10px] text-slate-400 mt-0.5" />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState message={t("noPaymentRecords")} />
            )}
          </div>
        </div>

        {/* New registrations */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md min-w-0 flex flex-col h-full" style={{ minHeight: 240 }}>
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("newConsumers")}</h2>
            <Link to="/consumer-verification" className="text-xs font-semibold text-blue-600 hover:text-blue-700">{t("viewAll")}</Link>
          </div>
          <div className="divide-y divide-slate-50 px-3 flex-1">
            {isRefreshing || secondaryLoading ? (
              <div className="space-y-3 py-3">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-1"><Skeleton className="h-3 w-24" /><Skeleton className="h-2 w-16" /></div>
                  </div>
                ))}
              </div>
            ) : recentConsumers.length > 0 ? (
              recentConsumers.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center gap-2.5 py-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100">
                    <UserPlus className="h-3 w-3 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-800 truncate">{c.name}</p>
                    <p className="text-[10px] text-slate-400">{c.consumer_code}</p>
                  </div>
                  <div className="shrink-0 text-right flex flex-col items-end gap-0.5">
                    <NepaliDateDisplay date={c.created_at} format="short" className="text-[10px] text-slate-400" />
                    <Link
                      to={`/consumer-verification`}
                      className="inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 transition"
                    >
                      {t("verification")}
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState message={t("noNewConsumers")} />
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm min-w-0 flex flex-col h-full" style={{ minHeight: 240 }}>
          <div className="border-b border-slate-100 px-4 py-3 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">{t("quickActions")}</h2>
          </div>
          <div className="grid grid-cols-4 gap-2 p-4">
            {actions.map((action) => (
              <Link
                key={action.labelKey}
                to={action.to}
                className="flex flex-col items-center gap-1.5 rounded-xl p-2 text-center transition hover:bg-slate-50"
              >
                <div className={`flex items-center justify-center rounded-full ${action.iconBg} shadow-sm`} style={{ width: 40, height: 40 }}>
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
