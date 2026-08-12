import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/i18n";
import { SectionHeader, MetricCard, Panel } from "@/components/admin";
import { Badge, Button } from "@/components/ui";
import { useQuery, invalidateCache } from "@/hooks";
import {
  LifeBuoy, Search, Filter, RefreshCw, Clock, Wrench,
  CheckCircle2, XCircle, Inbox,
} from "lucide-react";
import {
  fetchAllSupportTickets,
  fetchAllSupportStats,
  type SupportTicket,
  type SupportStats,
} from "@/services/supportApi";

const ROLE_OPTIONS = [
  { value: "citizen",      labelKey: "roleCitizen" },
  { value: "meter_reader", labelKey: "roleMeterReader" },
  { value: "billing_staff", labelKey: "roleBillingStaff" },
  { value: "accountant",   labelKey: "roleAccountant" },
  { value: "technician",   labelKey: "roleTechnician" },
  { value: "admin",        labelKey: "roleAdmin" },
  { value: "super_admin",  labelKey: "roleSuperAdmin" },
];

interface StatusMeta { labelKey: string; badge: string }
const STATUS_META: Record<string, StatusMeta> = {
  open:        { labelKey: "openStatus",   badge: "bg-blue-100 text-blue-700" },
  in_progress: { labelKey: "inProgress",   badge: "bg-amber-100 text-amber-700" },
  resolved:    { labelKey: "resolved",     badge: "bg-emerald-100 text-emerald-700" },
  closed:      { labelKey: "closedStatus", badge: "bg-slate-100 text-slate-600" },
};

const PRIORITY_BADGE: Record<string, string> = {
  critical: "bg-rose-100 text-rose-700",
  high:     "bg-orange-100 text-orange-700",
  medium:   "bg-amber-100 text-amber-700",
  low:      "bg-slate-100 text-slate-600",
};

function statusBadgeVariant(status: string): "info" | "warning" | "success" | "default" {
  switch (status) {
    case "open": return "info";
    case "in_progress": return "warning";
    case "resolved": return "success";
    default: return "default";
  }
}

export default function PlatformSupportTicketsPage() {
  const t = useT() as any;
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data, loading, error, refetch } = useQuery<{ items: SupportTicket[]; total: number }>(
    "admin-support-tickets",
    () => fetchAllSupportTickets({ per_page: 100 }),
    { ttl: 60_000 },
  );

  const { data: stats, refetch: refetchStats } = useQuery<SupportStats>(
    "admin-support-stats",
    fetchAllSupportStats,
    { ttl: 60_000 },
  );

  const all = data?.items ?? [];

  const filtered = useMemo(() => {
    return all.filter((item) => {
      const matchesSearch =
        searchTerm === "" ||
        item.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.user?.name ?? "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesPriority = priorityFilter === "all" || item.priority === priorityFilter;
      const matchesRole = roleFilter === "all" || item.user_role === roleFilter;
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesPriority && matchesRole && matchesCategory;
    });
  }, [all, searchTerm, statusFilter, priorityFilter, roleFilter, categoryFilter]);

  const handleRefresh = () => {
    invalidateCache("admin-support-tickets");
    invalidateCache("admin-support-stats");
    refetch();
    refetchStats();
  };

  const count = (s: string) => all.filter((x) => x.status === s).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t("supportDesk")}
        description={t("supportTicketsDesc")}
        actions={
          <Button variant="secondary" size="md" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-1.5" />
            {t("refresh")}
          </Button>
        }
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label={t("totalTickets")} value={stats?.total ?? 0} icon={LifeBuoy} tone="blue" />
        <MetricCard label={t("openStatus")} value={stats?.open ?? 0} icon={Clock} tone="blue" />
        <MetricCard label={t("inProgress")} value={stats?.in_progress ?? 0} icon={Wrench} tone="amber" />
        <MetricCard label={t("resolved")} value={stats?.resolved ?? 0} icon={CheckCircle2} tone="emerald" />
        <MetricCard label={t("unassignedTickets")} value={stats?.unassigned ?? 0} icon={Inbox} tone="slate" />
      </div>

      <Panel title={t("supportTicketsDesc")}>
        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col gap-3 bg-slate-50/50">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("searchTickets")}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <Filter className="h-4 w-4 text-slate-400" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                <option value="all">{t("filterByStatus")}</option>
                <option value="open">{t("openStatus")}</option>
                <option value="in_progress">{t("inProgress")}</option>
                <option value="resolved">{t("resolved")}</option>
                <option value="closed">{t("closedStatus")}</option>
              </select>
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                <option value="all">{t("filterByPriority")}</option>
                <option value="low">{t("lowPriority")}</option>
                <option value="medium">{t("mediumPriority")}</option>
                <option value="high">{t("highPriority")}</option>
                <option value="critical">{t("criticalPriority")}</option>
              </select>
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                <option value="all">{t("selectUserType")}</option>
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>{t(r.labelKey)}</option>
                ))}
              </select>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100">
                <option value="all">{t("selectCategory")}</option>
                <option value="account">{t("supportCatAccount")}</option>
                <option value="billing">{t("supportCatBilling")}</option>
                <option value="technical">{t("supportCatTechnical")}</option>
                <option value="meter">{t("supportCatMeter")}</option>
                <option value="complaint">{t("supportCatComplaint")}</option>
                <option value="general">{t("supportCatGeneral")}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">{t("ticketNo")}</th>
                <th className="px-4 py-3.5">{t("subject")}</th>
                <th className="px-4 py-3.5">{t("ticketFrom")}</th>
                <th className="px-4 py-3.5">{t("userType")}</th>
                <th className="px-4 py-3.5">{t("status")}</th>
                <th className="px-4 py-3.5">{t("priority")}</th>
                <th className="px-4 py-3.5">{t("createdDate")}</th>
                <th className="px-4 py-3.5">{t("viewTicket")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">{t("loading")}</td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-rose-500">{error}</td>
                </tr>
              )}
              {!loading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Inbox className="h-8 w-8 text-slate-300" />
                      <p className="text-sm font-medium">{t("noSupportTickets")}</p>
                    </div>
                  </td>
                </tr>
              )}
              {!loading && !error && filtered.map((item) => {
                const statusMeta = STATUS_META[item.status] ?? STATUS_META.open;
                const roleKey = ROLE_OPTIONS.find((r) => r.value === item.user_role)?.labelKey ?? "roleCitizen";
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-blue-600">{item.ticket_number}</td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 max-w-[220px]">
                      <p className="truncate">{item.subject}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">{item.user?.name ?? "—"}</p>
                      <p className="text-[10px] text-slate-400">{item.user?.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="default">{t(roleKey)}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${statusMeta.badge}`}>
                        {t(statusMeta.labelKey)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_BADGE[item.priority] ?? PRIORITY_BADGE.medium}`}>
                        {t(item.priority + "Priority")}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{item.created_at}</td>
                    <td className="px-4 py-3.5">
                      <Link to={`/platform/support/${item.id}`}>
                        <Button variant="outline" size="sm">{t("viewTicket")}</Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
