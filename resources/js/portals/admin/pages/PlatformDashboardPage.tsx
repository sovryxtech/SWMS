import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  CreditCard,
  DollarSign,
  Megaphone,
  Landmark,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useT } from "@/i18n";
import { SectionHeader, Panel } from "@/components/admin";
import { StatCard } from "@/components/shared";
import { usePageData } from "@/hooks/usePageData";
import { fetchPlatformStats, fetchOrganizations, fetchSubscriptions } from "@/modules/organizations/services/platformService";
import type { PlatformStats } from "@/types";

function formatNpr(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function PlatformDashboardPage() {
  const t = useT();
  const navigate = useNavigate();

  const fetcher = useCallback(async () => {
    const [stats, orgs, subs] = await Promise.all([
      fetchPlatformStats(),
      fetchOrganizations({ per_page: 5 }),
      fetchSubscriptions({ per_page: 5 }),
    ]);
    return { stats, orgs, subs };
  }, []);

  const { data, error } = usePageData<{
    stats: PlatformStats;
    orgs: ReturnType<typeof fetchOrganizations> extends Promise<infer R> ? R : never;
    subs: ReturnType<typeof fetchSubscriptions> extends Promise<infer R> ? R : never;
  }>("platform_dashboard", fetcher);

  const stats = data?.stats ?? {
    organizations: 0,
    active_organizations: 0,
    suspended_organizations: 0,
    total_consumers: 0,
    total_users: 0,
    active_subscriptions: 0,
    trial_subscriptions: 0,
    monthly_recurring_revenue: 0,
    published_announcements: 0,
    enabled_gateways: 0,
    monthly_signups: 0,
  };
  const orgs = data?.orgs?.data ?? [];
  const subs = data?.subs?.data ?? [];

  const statCards = [
    { label: t("organizations"), value: stats.organizations, icon: Building2, variant: "blue" as const, status: `${stats.active_organizations} ${t("orgActive")}`, href: "/platform/organizations" },
    { label: t("totalConsumersAcross"), value: stats.total_consumers.toLocaleString("en-IN"), icon: Users, variant: "emerald" as const, status: t("organizationConsumers") },
    { label: t("activeSubscriptions"), value: stats.active_subscriptions, icon: CreditCard, variant: "violet" as const, status: `${stats.trial_subscriptions} ${t("subTrial")}`, href: "/platform/subscriptions" },
    { label: t("monthlyRecurringRevenue"), value: formatNpr(stats.monthly_recurring_revenue), icon: DollarSign, variant: "amber" as const, status: t("subscriptionMonthly") },
    { label: t("publishedAnnouncements"), value: stats.published_announcements, icon: Megaphone, variant: "cyan" as const, status: t("announcements"), href: "/platform/announcements" },
    { label: t("enabledGateways"), value: stats.enabled_gateways, icon: Landmark, variant: "purple" as const, status: t("paymentGateways"), href: "/platform/payment-gateways" },
  ];

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("platformDashboard")}
        description={t("platformDashboardDesc")}
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <ShieldCheck className="h-4 w-4" /> {t("superAdmin")}
          </span>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} variant={s.variant} status={s.status} href={s.href} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel
          title={t("organizations")}
          description={t("orgOverviewDesc")}
          footer={
            <button
              type="button"
              onClick={() => navigate("/platform/organizations")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
            >
              {t("view")} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="divide-y divide-slate-100">
            {orgs.length === 0 && <div className="px-4 py-8 text-center text-sm text-slate-500">{t("noOrganizationsFound")}</div>}
            {orgs.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => navigate(`/platform/organizations/${o.id}`)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{o.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {o.municipality ?? o.address ?? o.code} · {o.total_consumers ?? 0} {t("organizationConsumers")}
                  </p>
                </div>
                <span className="badge capitalize badge-blue">{o.subscription_plan ?? o.status}</span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel
          title={t("subscriptions")}
          description={t("orgSubscriptionHistory")}
          footer={
            <button
              type="button"
              onClick={() => navigate("/platform/subscriptions")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
            >
              {t("view")} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="divide-y divide-slate-100">
            {subs.length === 0 && <div className="px-4 py-8 text-center text-sm text-slate-500">{t("noSubscriptionsFound")}</div>}
            {subs.map((s) => (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{s.organization_name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {s.plan_name} · {t("subscriptionCycle")}: {s.billing_cycle}
                  </p>
                </div>
                <span className="badge capitalize badge-blue">{s.status}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
