import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Users, Receipt, AlertTriangle, Droplets, Wallet, DollarSign,
  ClipboardList, FilePlus, Plus, BarChart3,
  Calendar, ChevronDown, Download, Upload,
  Clock, UserPlus, Bell,
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
} from "recharts";
import {
  StatCard,
  Skeleton, SkeletonStatCard, SkeletonChart, SkeletonDonut,
} from "@/components/shared";
import { usePageData } from "@/hooks/usePageData";
import {
  fetchSummary, fetchMonthlyRevenue, fetchCollectionEfficiency,
} from "../services/dashboardService";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import type { Payment, Consumer } from "@/types";

function formatCurrency(amount: number) { return `Rs. ${amount.toLocaleString("en-IN")}`; }
function formatNumber(n: number) { return n.toLocaleString("en-IN"); }
function timeAgo(dateStr: string): string {
  const n = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(n / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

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

const PERIOD_OPTIONS = [
  { label: "This Month",    value: "this_month"    },
  { label: "Last Month",    value: "last_month"    },
  { label: "Last 3 Months", value: "last_3_months" },
  { label: "Last 6 Months", value: "last_6_months" },
  { label: "This Year",     value: "this_year"     },
  { label: "All Time",      value: "all_time"      },
] as const;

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
  const [notifications, setNotifications] = useState<any[]>([]);
  const [periodOpen, setPeriodOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get(endpoints.payments.list, { params: { payment_status: 'pending', per_page: 5, page: 1 } })
      .then(res => setPendingPayments(res.data?.data ?? []))
      .catch(() => {});
    api.get(endpoints.consumers.list, { params: { per_page: 5, page: 1, connection_status: 'pending' } })
      .then(res => setRecentConsumers(res.data?.data ?? []))
      .catch(() => {});
    api.get(endpoints.notifications.list, { params: { per_page: 5, page: 1 } })
      .then(res => setNotifications(res.data?.data ?? []))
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
        {/* Middle row — 3 cols */}
        <div className="grid gap-3 grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <Skeleton className="mb-4 h-4 w-36" />
            <SkeletonChart height={140} />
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
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <Skeleton className="mb-4 h-4 w-32" />
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-1"><Skeleton className="h-3 w-32" /><Skeleton className="h-2.5 w-20" /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Bottom row — 3 cols */}
        <div className="grid gap-3 grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <Skeleton className="mb-3 h-4 w-28" />
            <div className="space-y-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                  <Skeleton className="h-3 flex-1" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <Skeleton className="mb-3 h-4 w-28" />
            <div className="space-y-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                  <Skeleton className="h-3 flex-1" />
                </div>
              ))}
            </div>
          </div>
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
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md flex flex-col">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <h2 className="text-sm font-semibold text-slate-900">Revenue Overview</h2>
          </div>
          <div className="flex-1 pb-1 px-1" style={{ minHeight: 200 }}>
            {isRefreshing ? <SkeletonChart height={180} /> : chartData.length > 0 ? (
              <div className="h-full flex items-end gap-[3px] pt-2">
                {(() => {
                  const max = Math.max(...chartData.map(d => d.revenue), 1);
                  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                  return chartData.map((d) => {
                    const [_y, m] = d.month.split('-');
                    const pct = max > 0 ? (d.revenue / max) * 100 : 0;
                    return (
                      <div key={d.month} className="flex flex-col items-center justify-end flex-1" style={{ maxWidth: 48, height: '100%' }}>
                        <div className="w-full bg-blue-500 rounded-t-sm transition-all duration-500" style={{ height: `${pct}%`, minHeight: d.revenue > 0 ? 4 : 0 }} title={`Rs. ${d.revenue.toLocaleString("en-IN")}`} />
                        <span className="text-[10px] text-slate-400 mt-1">{months[parseInt(m)-1]}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            ) : <div className="flex h-full items-center justify-center text-sm text-slate-400">No revenue data</div>}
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
              <div className="flex flex-col items-center justify-center gap-4 py-4">
                <div className="relative shrink-0" style={{ width: 150, height: 150 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={collectionEfficiency
                          ? [{ name: "Collected", value: collectionEfficiency.total_collected },{ name: "Outstanding", value: Math.max(0, collectionEfficiency.total_billed - collectionEfficiency.total_collected) }]
                          : [{ name: "Empty", value: 1 }]}
                        cx="50%" cy="50%" innerRadius={45} outerRadius={65}
                        startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0} isAnimationActive={false}>
                        <Cell fill="#10b981" /><Cell fill="#f59e0b" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-slate-800">
                    {collectionEfficiency ? `${collectionEfficiency.efficiency}%` : "—"}
                  </span>
                </div>
                <div className="w-full max-w-[200px] space-y-1.5">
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

        {/* ── 3. Recent Notifications ── */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">Recent Notifications</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {notifications.length > 0 ? notifications.slice(0, 5).map((n: any) => (
              <div key={n.id} className="flex items-start gap-3 px-4 py-3">
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full mt-0.5 ${
                  n.type === 'payment' ? 'bg-amber-500' :
                  n.type === 'registration' ? 'bg-emerald-500' :
                  n.type === 'complaint' ? 'bg-rose-500' : 'bg-blue-500'
                }`}>
                  {n.type === 'payment' ? <Clock className="h-3 w-3 text-white" /> :
                   n.type === 'registration' ? <UserPlus className="h-3 w-3 text-white" /> :
                   n.type === 'complaint' ? <AlertTriangle className="h-3 w-3 text-white" /> :
                   <Bell className="h-3 w-3 text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{n.message ?? n.title}</p>
                  <p className="text-[10px] text-slate-400">{n.created_at ? timeAgo(n.created_at) : ''}</p>
                </div>
              </div>
            )) : (
              <>
                {pendingPayments.slice(0, 2).map((p) => (
                  <div key={p.id} className="flex items-start gap-3 px-4 py-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500 mt-0.5">
                      <Clock className="h-3 w-3 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">Payment pending — {p.consumer?.name ?? `#${p.consumer_id}`}</p>
                      <p className="text-[10px] text-slate-400">Rs. {p.amount.toLocaleString("en-IN")} · {p.payment_method}</p>
                    </div>
                  </div>
                ))}
                {recentConsumers.slice(0, 2).map((c) => (
                  <div key={c.id} className="flex items-start gap-3 px-4 py-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 mt-0.5">
                      <UserPlus className="h-3 w-3 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">New registration — {c.name}</p>
                      <p className="text-[10px] text-slate-400">{c.consumer_code}</p>
                    </div>
                  </div>
                ))}
                {pendingPayments.length === 0 && recentConsumers.length === 0 && (
                  <div className="flex items-center justify-center px-4 py-8">
                    <p className="text-xs text-slate-400">No recent notifications</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </div>

      {/* Bottom row — Payment Verification | New Registration | Quick Actions */}
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Payment Verification</h2>
            <Link to="/payments" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
          </div>
          <div className="divide-y divide-slate-50 px-3" style={{ minHeight: 160 }}>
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
              <div className="flex items-center justify-center" style={{ minHeight: 160 }}>
                <p className="text-xs text-slate-400">No pending verifications</p>
              </div>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">New Registration</h2>
            <Link to="/consumers/verification" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View Requests</Link>
          </div>
          <div className="divide-y divide-slate-50 px-3" style={{ minHeight: 160 }}>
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
                  Verify
                </Link>
              </div>
            )) : (
              <div className="flex items-center justify-center" style={{ minHeight: 160 }}>
                <p className="text-xs text-slate-400">No pending registration requests</p>
              </div>
            )}
          </div>
        </div>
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
      </div>
    </div>
  );
}
