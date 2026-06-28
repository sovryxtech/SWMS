import { useState, useEffect, useReducer, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Users, Receipt, AlertTriangle, Droplets, Wallet, DollarSign,
  ClipboardList, FilePlus, Plus, CheckCircle2, BarChart3, TrendingUp,
  Calendar, ChevronDown, ChevronLeft, ChevronRight, Eye, Download, Upload,
  Clock, UserPlus, ShieldCheck,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import {
  StatusBadge, StatCard,
  Skeleton, SkeletonStatCard, SkeletonChart, SkeletonDonut, SkeletonTableRows,
} from "@/components/shared";
import { usePageData } from "@/hooks/usePageData";
import {
  fetchSummary, fetchMonthlyRevenue, fetchCollectionEfficiency,
  fetchRecentBills, hasCachedBills, getCachedBills,
} from "../services/dashboardService";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { RecentBill } from "../services/types";
import type { Payment, Consumer } from "@/types";

function formatCurrency(amount: number) { return `Rs. ${amount.toLocaleString("en-IN")}`; }
function formatNumber(n: number) { return n.toLocaleString("en-IN"); }

const actions = [
  { label: "Add Consumer",    icon: Plus,          iconBg: "bg-blue-500",    to: "/add-consumer" },
  { label: "Generate Bill",   icon: FilePlus,      iconBg: "bg-blue-500",    to: "/billing/generate" },
  { label: "Record Reading",  icon: ClipboardList, iconBg: "bg-blue-500",    to: "/meter-reading" },
  { label: "Receive Payment", icon: DollarSign,    iconBg: "bg-emerald-500", to: "/payments/record" },
  { label: "New Complaint",   icon: AlertTriangle, iconBg: "bg-rose-500",    to: "/add-complaint" },
  { label: "Stock In",        icon: Download,      iconBg: "bg-blue-500",    to: "/inventory" },
  { label: "Stock Out",       icon: Upload,        iconBg: "bg-amber-500",   to: "/stock-out" },
  { label: "View Reports",    icon: BarChart3,     iconBg: "bg-rose-500",    to: "/reports" },
];

const BILLS_PER_PAGE = 6;
const PERIOD_OPTIONS = [
  { label: "This Month",    value: "this_month"    },
  { label: "Last Month",    value: "last_month"    },
  { label: "Last 3 Months", value: "last_3_months" },
  { label: "Last 6 Months", value: "last_6_months" },
  { label: "This Year",     value: "this_year"     },
  { label: "All Time",      value: "all_time"      },
] as const;

interface BillsState { items: RecentBill[]; total: number; page: number; loading: boolean; }
type BillsAction = { type: "loading" } | { type: "loaded"; items: RecentBill[]; total: number } | { type: "page"; page: number };

function billsReducer(state: BillsState, action: BillsAction): BillsState {
  switch (action.type) {
    case "loading": return { ...state, loading: true };
    case "loaded":  return { items: action.items, total: action.total, page: state.page, loading: false };
    case "page":    return { ...state, page: action.page };
  }
}

function initialBillsState(period: string): BillsState {
  const cached = getCachedBills(period, 1, BILLS_PER_PAGE);
  if (cached) return { items: cached.bills, total: cached.total, page: 1, loading: false };
  return { items: [], total: 0, page: 1, loading: true };
}

// ── Thin top progress bar shown while re-fetching after a period change ──────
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
  const [period, setPeriod] = useState("this_month");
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
  const [pendingPayments, setPendingPayments] = useState<Payment[]>([]);
  const [recentConsumers, setRecentConsumers] = useState<Consumer[]>([]);
  const [periodOpen, setPeriodOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);
  const [billsState, dispatchBills] = useReducer(billsReducer, period, initialBillsState);

  useEffect(() => {
    api.get(endpoints.payments.list, { params: { payment_status: 'pending', per_page: 5, page: 1 } })
      .then(res => setPendingPayments(res.data?.data ?? []))
      .catch(() => {});
    api.get(endpoints.consumers.list, { params: { per_page: 5, page: 1, order: 'desc' } })
      .then(res => setRecentConsumers(res.data?.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (periodRef.current && !periodRef.current.contains(e.target as Node)) setPeriodOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const currentPeriodLabel = PERIOD_OPTIONS.find((o) => o.value === period)?.label ?? "This Month";
  const billsLastPage = Math.max(1, Math.ceil(billsState.total / BILLS_PER_PAGE));
  const billsFetchedRef = useRef("");

  useEffect(() => {
    const key = `${period}_${billsState.page}`;
    if (billsFetchedRef.current === key) return;
    billsFetchedRef.current = key;
    let cancelled = false;
    if (!hasCachedBills(period, billsState.page, BILLS_PER_PAGE)) dispatchBills({ type: "loading" });
    fetchRecentBills(period, billsState.page, BILLS_PER_PAGE)
      .then((res) => { if (!cancelled) dispatchBills({ type: "loaded", items: res.bills, total: res.total }); })
      .catch(() => { if (!cancelled) dispatchBills({ type: "loaded", items: [], total: 0 }); });
    return () => { cancelled = true; };
  }, [billsState.page, period]);

  useEffect(() => {
    if (billsFetchedRef.current.split("_")[0] !== period && billsFetchedRef.current) {
      dispatchBills({ type: "page", page: 1 });
    }
  }, [period]);

  // First-ever load → show full skeleton layout
  const isFirstLoad = !data && loading;
  // Period switch with existing data → thin progress bar only
  const isRefreshing = !!data && loading;

  const statCards = [
    { label: "Registered Consumers", value: formatNumber(summary?.total_consumers ?? 0),    icon: Users,         variant: "blue"   as const, status: "Active"       },
    { label: "New Consumers",         value: formatNumber(summary?.new_consumers ?? 0),      icon: Users,         variant: "cyan"   as const, status: "This Period"  },
    { label: "Revenue Collection",    value: formatCurrency(summary?.total_collected ?? 0),  icon: Wallet,        variant: "emerald"as const, status: "Collected"    },
    { label: "Outstanding Bills",     value: formatCurrency(summary?.outstanding ?? 0),      icon: Receipt,       variant: "amber"  as const, status: "Needs Action" },
    { label: "Pending Complaints",    value: formatNumber(summary?.pending_complaints ?? 0), icon: AlertTriangle, variant: "rose"   as const, status: "Pending"      },
    { label: "Meter Readings",        value: formatNumber(summary?.meter_readings_count ?? 0), icon: Droplets,    variant: "purple" as const, status: "Recorded"     },
  ];

  const chartData = (() => {
    if (monthlyRevenue.length === 0) return [];
    const months = monthlyRevenue.map((r) => r.month);
    const min = months.reduce((a, b) => (a < b ? a : b));
    const max = months.reduce((a, b) => (a > b ? a : b));
    const data: { month: string; revenue: number }[] = [];
    let cur = min;
    while (cur <= max) {
      const found = monthlyRevenue.find((r) => r.month === cur);
      data.push({ month: cur, revenue: found ? found.total : 0 });
      const [y, m] = cur.split('-').map(Number);
      const d = new Date(y, m, 1);
      cur = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
    return data;
  })();
  const billRows  = billsState.items.map((b) => ({
    id:       b.bill_number ?? String(b.id),
    consumer: b.consumer?.name ?? b.consumer_name ?? "—",
    month:    b.billing_month ?? "",
    due:      b.due_date ?? "",
    amount:   formatCurrency(b.due_amount ?? b.amount ?? 0),
    status:   b.status,
  }));

  // ── First-ever load: full skeleton layout ──────────────────────────────────
  if (isFirstLoad) {
    return (
      <div className="space-y-4 w-full min-w-0" aria-busy="true" aria-label="Loading dashboard">
        {/* Period controls placeholder */}
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-9 w-36 rounded-lg" />
        </div>
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        {/* Middle row */}
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[2fr_1.5fr_1.3fr]">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <Skeleton className="mb-4 h-4 w-36" />
            <SkeletonChart height={260} />
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <Skeleton className="mb-5 h-4 w-40" />
            <div className="flex justify-center"><SkeletonDonut /></div>
            <div className="mt-5 space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex justify-between">
                  <Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-20" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-3">
            <Skeleton className="h-4 w-40" />
            {[1,2,3,4].map(i => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <Skeleton className="h-3 flex-1" />
              </div>
            ))}
          </div>
        </div>
        {/* Bottom row */}
        <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-4"><Skeleton className="h-4 w-28" /></div>
            <table className="data-table">
              <thead><tr>{["Bill No.","Consumer","Month","Due Date","Amount","Status",""].map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody><SkeletonTableRows rows={6} cols={7} /></tbody>
            </table>
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <Skeleton className="mb-3 h-4 w-28" />
              <div className="grid grid-cols-4 gap-2">
                {Array.from({length:8}).map((_,i)=>(
                  <div key={i} className="flex flex-col items-center gap-2 p-2">
                    <Skeleton className="h-11 w-11 rounded-full" />
                    <Skeleton className="h-2.5 w-12" />
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <Skeleton className="mb-4 h-4 w-32" />
              <div className="grid grid-cols-2 gap-3">
                {Array.from({length:4}).map((_,i)=>(
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                    <div className="space-y-1.5 flex-1"><Skeleton className="h-2.5 w-14" /><Skeleton className="h-4 w-10" /></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Loaded (or refreshing with existing data) ─────────────────────────────
  return (
    <div className="space-y-4 w-full min-w-0">
      {/* Thin progress bar — only visible while refreshing after period switch */}
      <RefreshBar visible={isRefreshing} />

      {/* Period controls */}
      <div className="flex items-center justify-end gap-2">
        <button type="button" className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
          <Calendar className="h-4 w-4 text-slate-400" />
          {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </button>
        <div ref={periodRef} className="relative">
          <button type="button" onClick={() => setPeriodOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
            {currentPeriodLabel}<ChevronDown className="h-4 w-4 text-slate-400" />
          </button>
          {periodOpen && (
            <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              {PERIOD_OPTIONS.map((opt) => (
                <button key={opt.value} type="button"
                  onClick={() => { setPeriod(opt.value); setPeriodOpen(false); }}
                  className={`flex w-full px-4 py-2.5 text-left text-xs font-medium transition hover:bg-slate-50 ${opt.value === period ? "bg-blue-50 text-blue-700" : "text-slate-700"}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stat cards — skeleton shimmer if refreshing, real values otherwise */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {isRefreshing
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonStatCard key={i} />)
          : statCards.map((s) => (
              <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} variant={s.variant} status={s.status} />
            ))}
      </div>

      {/* Middle row — on mobile all 3 stack; on lg: 2-col; on xl: 3-col */}
      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[2fr_1.5fr_1.3fr]">

        {/* ── 1. Revenue chart ── */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <h2 className="text-sm font-semibold text-slate-900">Revenue Overview</h2>
            <button type="button" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50">
              This Year<ChevronDown className="h-3 w-3" />
            </button>
          </div>
          {/* Chart height: shorter on mobile via inline style */}
          <div className="px-2 pb-3" style={{ height: 'clamp(160px, 40vw, 260px)' }}>
            {isRefreshing ? <SkeletonChart height={180} /> : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${(v/1000).toFixed(0)}K`} />
                  <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#e2e8f0", fontSize: 11 }} formatter={(v) => [`Rs. ${Number(v??0).toLocaleString("en-IN")}`, "Revenue"]} />
                  <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#revenueGrad)" dot={{ r: 3, fill: "#fff", stroke: "#3b82f6", strokeWidth: 2 }} activeDot={{ r: 4, fill: "#3b82f6" }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="flex h-full items-center justify-center text-xs text-slate-400">No revenue data</div>}
          </div>
        </div>

        {/* ── 2. Collection efficiency ── */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Collection Efficiency</h2>
          </div>
          <div className="px-4 pb-4">
            {isRefreshing ? (
              <div className="flex items-center gap-4">
                <SkeletonDonut />
                <div className="flex-1 space-y-2">
                  {[1,2,3].map(i=><div key={i} className="flex justify-between"><Skeleton className="h-3 w-20"/><Skeleton className="h-3 w-14"/></div>)}
                </div>
              </div>
            ) : (
              /* On mobile: donut left, stats right side by side */
              <div className="flex items-center gap-4">
                <div className="relative shrink-0" style={{ width: 110, height: 110 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={collectionEfficiency
                          ? [{ name: "Collected", value: collectionEfficiency.total_collected },{ name: "Outstanding", value: Math.max(0, collectionEfficiency.total_billed - collectionEfficiency.total_collected) }]
                          : [{ name: "Empty", value: 1 }]}
                        cx="50%" cy="50%" innerRadius={32} outerRadius={48}
                        startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0} isAnimationActive={false}>
                        <Cell fill="#10b981" /><Cell fill="#f59e0b" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="absolute inset-0 flex items-center justify-center text-base font-bold text-slate-800">
                    {collectionEfficiency ? `${collectionEfficiency.efficiency}%` : "—"}
                  </span>
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Billed</span>
                    <span className="font-medium text-slate-800 tabular-nums">{formatCurrency(collectionEfficiency?.total_billed ?? 0)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Collected</span>
                    <span className="font-medium text-emerald-600 tabular-nums">{formatCurrency(collectionEfficiency?.total_collected ?? 0)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Outstanding</span>
                    <span className="font-medium text-amber-600 tabular-nums">{formatCurrency((collectionEfficiency?.total_billed ?? 0) - (collectionEfficiency?.total_collected ?? 0))}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── 3. Payment Verification & New Registration (stacked) ── */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Payment Verification</h2>
              <Link to="/payments" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
            </div>
            <div className="divide-y divide-slate-50 px-3">
              {pendingPayments.length > 0 ? pendingPayments.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center gap-2.5 py-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500">
                    <Clock className="h-3 w-3 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-800 truncate">{p.consumer?.name ?? `#${p.consumer_id}`}</p>
                    <p className="text-[10px] text-slate-400">Rs. {p.amount.toLocaleString("en-IN")} · {p.payment_method}</p>
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">
                    {new Date(p.payment_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              )) : (
                <p className="px-1 py-4 text-center text-xs text-slate-400">No pending verifications</p>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">New Registration</h2>
              <Link to="/consumers" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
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
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">
                    {new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              )) : (
                <p className="px-1 py-4 text-center text-xs text-slate-400">No recent registrations</p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* ── Recent Bills ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">Recent Bills</h2>
          <Link to="/billing" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
        </div>
        {/* Mobile: 4-col table (no scroll). Desktop: full table */}
        <div className="block lg:hidden">
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700, color: "#0f172a", borderBottom: "1px solid #e2e8f0" }}>Bill No.</th>
                <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700, color: "#0f172a", borderBottom: "1px solid #e2e8f0" }}>Consumer</th>
                <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700, color: "#0f172a", borderBottom: "1px solid #e2e8f0" }}>Month</th>
                <th style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700, color: "#0f172a", borderBottom: "1px solid #e2e8f0" }}>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {billsState.loading ? (
                <SkeletonTableRows rows={6} cols={4} />
              ) : billRows.length > 0 ? billRows.map((bill) => (
                <tr key={bill.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "9px 12px", fontWeight: 600, color: "#1e293b" }}>{bill.id}</td>
                  <td style={{ padding: "9px 12px", color: "#334155", maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{bill.consumer}</td>
                  <td style={{ padding: "9px 12px", color: "#64748b" }}>{bill.month}</td>
                  <td style={{ padding: "9px 12px", color: "#64748b" }}>{bill.due}</td>
                </tr>
              )) : (
                <tr><td colSpan={4} style={{ padding: "32px 12px", textAlign: "center", color: "#94a3b8", fontSize: 12 }}>No bills found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Desktop: full table with all columns */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr><th>Bill No.</th><th>Consumer Name</th><th>Month</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {billsState.loading ? (
                <SkeletonTableRows rows={6} cols={7} />
              ) : billRows.length > 0 ? billRows.map((bill) => (
                <tr key={bill.id}>
                  <td className="font-medium text-slate-800">{bill.id}</td>
                  <td>{bill.consumer}</td>
                  <td className="text-slate-500">{bill.month}</td>
                  <td className="text-slate-500">{bill.due}</td>
                  <td className="font-medium text-slate-800">{bill.amount}</td>
                  <td><StatusBadge status={bill.status} /></td>
                  <td>
                    <button type="button" aria-label="View bill" className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:text-blue-600">
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7} className="py-8 text-center text-xs text-slate-400">No bills found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          <span>Showing {billsState.total > 0 ? (billsState.page - 1) * BILLS_PER_PAGE + 1 : 0}–{Math.min(billsState.page * BILLS_PER_PAGE, billsState.total)} of {billsState.total}</span>
          <div className="flex items-center gap-1">
            <button type="button" disabled={billsState.page <= 1} onClick={() => dispatchBills({ type: "page", page: billsState.page - 1 })}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {Array.from({ length: Math.min(billsLastPage, 5) }, (_, i) => {
              const start = Math.max(1, Math.min(billsState.page - 2, billsLastPage - 4));
              const p = start + i;
              if (p > billsLastPage) return null;
              return (
                <button key={p} type="button" onClick={() => dispatchBills({ type: "page", page: p })}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${p === billsState.page ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>
                  {p}
                </button>
              );
            })}
            <button type="button" disabled={billsState.page >= billsLastPage} onClick={() => dispatchBills({ type: "page", page: billsState.page + 1 })}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-4 gap-1 p-3">
          {actions.map((action) => (
            <Link key={action.label} to={action.to} className="flex flex-col items-center gap-2 rounded-xl p-2 text-center transition hover:bg-slate-50">
              <div className={`flex items-center justify-center rounded-full ${action.iconBg} shadow-sm`} style={{ width: 44, height: 44 }}>
                <action.icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-[10px] font-medium leading-tight text-slate-600">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── System Overview ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="px-4 py-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">System Overview</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 p-3">
          {isRefreshing
            ? Array.from({length:4}).map((_,i)=>(
                <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                  <div className="space-y-1.5 flex-1"><Skeleton className="h-2.5 w-14" /><Skeleton className="h-4 w-10" /></div>
                </div>
              ))
            : [
                { label:"Total Users",      value:formatNumber(summary?.total_users ?? 0),          icon:Users,    iconBg:"bg-blue-100",    iconColor:"text-blue-600"    },
                { label:"Active Consumers", value:formatNumber(summary?.active_consumers ?? 0),     icon:Users,    iconBg:"bg-emerald-100", iconColor:"text-emerald-600" },
                { label:"Meter Readings",   value:formatNumber(summary?.meter_readings_count ?? 0), icon:Droplets, iconBg:"bg-sky-100",     iconColor:"text-sky-600"     },
                { label:"Payments Count",   value:formatNumber(summary?.payments_count ?? 0),       icon:Wallet,   iconBg:"bg-emerald-100", iconColor:"text-emerald-600" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}>
                    <item.icon className={`h-4 w-4 ${item.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-slate-500">{item.label}</p>
                    <p className="truncate text-sm font-bold text-slate-900">{item.value}</p>
                  </div>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
}
