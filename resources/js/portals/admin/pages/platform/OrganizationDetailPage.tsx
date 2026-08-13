import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2, Mail, Phone, MapPin, Loader2 } from "lucide-react";
import { useT } from "@/i18n";
import { Panel, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import { StatusBadge, DataTable } from "@/components/shared";
import { fetchOrganization, fetchSubscriptions } from "@/modules/organizations/services/platformService";
import { usePageData } from "@/hooks/usePageData";
import type { Organization, Subscription } from "@/types";

export default function OrganizationDetailPage() {
  const t = useT();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const orgId = Number(id);

  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrganization(orgId)
      .then((o) => {
        if (!o) {
          navigate("/platform/organizations", { replace: true });
          return;
        }
        setOrg(o);
      })
      .catch((err: any) => {
        setError(err?.response?.data?.message || err?.message || "Failed to load organization");
      })
      .finally(() => setLoading(false));
  }, [orgId, navigate]);

  const fetcher = useCallback(async () => {
    const res = await fetchSubscriptions({ per_page: 50 });
    return res.data.filter((s) => s.organization_id === orgId);
  }, [orgId]);

  const { data: subs } = usePageData<Subscription[]>(`platform_org_subs_${orgId}`, fetcher);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> {t("loading")}
      </div>
    );
  }

  if (!org) return null;

  return (
    <div className="space-y-5">
      <SectionHeader
        title={org.name}
        description={`${org.code} · ${org.slug}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate("/platform/organizations")}>
              {t("goBack")}
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate(`/platform/organizations/${org.id}/edit`)}>
              {t("editOrganization")}
            </Button>
          </div>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title={t("orgOverview")} description={t("orgOverviewDesc")}>
          <div className="flex items-center gap-4 px-4 py-4">
            {org.logo ? (
              <img src={org.logo} alt="" className="h-14 w-14 rounded-xl object-cover" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-7 w-7" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-base font-bold text-slate-900">{org.name}</p>
              <div className="mt-1">
                <StatusBadge status={org.status} />
              </div>
            </div>
          </div>
          <div className="space-y-3 border-t border-slate-100 px-4 py-4 text-sm">
            <div className="flex items-center gap-2.5 text-slate-600">
              <Mail className="h-4 w-4 text-slate-400" /> {org.email ?? "—"}
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Phone className="h-4 w-4 text-slate-400" /> {org.phone ?? "—"}
            </div>
            <div className="flex items-start gap-2.5 text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>
                {[org.address, org.municipality, org.district, org.province].filter(Boolean).join(", ") || "—"}
              </span>
            </div>
          </div>
        </Panel>

        <Panel title={t("orgConfig")} description={t("orgOverviewDesc")}>
          <div className="divide-y divide-slate-100">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-slate-500">{t("organizationConsumers")}</span>
              <span className="text-sm font-bold text-slate-900">{org.total_consumers ?? 0}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-slate-500">{t("organizationUsers")}</span>
              <span className="text-sm font-bold text-slate-900">{org.total_users ?? 0}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-slate-500">{t("organizationCreatedOn")}</span>
              <span className="text-sm font-semibold text-slate-900">
                {new Date(org.created_at).toLocaleDateString("en-GB")}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-slate-500">{t("organizationSubscription")}</span>
              <span className="text-sm font-semibold capitalize text-slate-900">
                {org.subscription_plan ?? "—"}
              </span>
            </div>
          </div>
        </Panel>

        <Panel title={t("organizationStatus")}>
          <div className="space-y-2.5 px-4 py-4">
            <div className={`rounded-lg border p-3 text-xs ${org.status === "active" ? "border-emerald-100 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-500"}`}>
              {t("orgActive")} — {t("orgActiveDesc")}
            </div>
            <div className={`rounded-lg border p-3 text-xs ${org.status === "suspended" ? "border-amber-100 bg-amber-50 text-amber-700" : "border-slate-200 bg-slate-50 text-slate-500"}`}>
              {t("orgSuspended")} — {t("orgSuspendedDesc")}
            </div>
            <div className={`rounded-lg border p-3 text-xs ${org.status === "inactive" ? "border-rose-100 bg-rose-50 text-rose-700" : "border-slate-200 bg-slate-50 text-slate-500"}`}>
              {t("orgInactive")} — {t("orgInactiveDesc")}
            </div>
          </div>
        </Panel>
      </div>

      <Panel title={t("orgSubscriptions")} description={t("orgSubscriptionHistory")}>
        <DataTable<Subscription>
          data={subs ?? []}
          keyField="id"
          columns={[
            { key: "id", header: "ID", render: (row) => <span className="text-slate-500">#{row.id}</span> },
            { key: "plan_name", header: t("subscriptionPlan"), render: (row) => row.plan_name ?? "—" },
            {
              key: "status",
              header: t("subscriptionStatus"),
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "billing_cycle",
              header: t("subscriptionCycle"),
              render: (row) => <span className="capitalize">{row.billing_cycle}</span>,
            },
            {
              key: "amount",
              header: t("subscriptionAmount"),
              render: (row) => (row.amount ?? 0).toLocaleString("en-IN"),
            },
            { key: "starts_on", header: t("subscriptionStart"), render: (row) => row.starts_on ?? "—" },
            { key: "ends_on", header: t("subscriptionEnd"), render: (row) => row.ends_on ?? "—" },
          ]}
          emptyMessage={t("noSubscriptionsFound")}
        />
      </Panel>
    </div>
  );
}
