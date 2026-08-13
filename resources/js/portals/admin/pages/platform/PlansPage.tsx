import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Plus, Tag } from "lucide-react";
import { useT } from "@/i18n";
import { Panel, RowActions, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import { DataTable, StatusBadge } from "@/components/shared";
import { fetchPlans, deletePlan } from "@/modules/organizations/services/platformService";
import { usePageData, clearPageCache } from "@/hooks/usePageData";
import type { Plan } from "@/types";

export default function PlansPage() {
  const t = useT();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetcher = useCallback(async () => {
    return fetchPlans();
  }, []);

  const { data: plans, error, refresh } = usePageData<Plan[]>("platform_plans", fetcher);
  const list = plans ?? [];

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete plan "${name}"? This action cannot be undone.`)) return;
    setDeleting(id);
    setActionError(null);
    try {
      await deletePlan(id);
      clearPageCache("platform_plans");
      refresh();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || `Failed to delete plan "${name}"`);
    }
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("plans")}
        description={t("planDescription") ?? "Pricing plans available to organizations."}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate("/platform/plans/new")}>
            <Plus className="h-4 w-4" /> {t("addPlan")}
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {actionError}
        </div>
      )}

      <Panel title={t("allPlans")} description="Plan catalogue">
        <DataTable<Plan>
          data={list}
          keyField="id"
          columns={[
            {
              key: "name",
              header: t("planName"),
              render: (row) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <Tag className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-xs text-slate-500">{row.code}</p>
                  </div>
                </div>
              ),
            },
            {
              key: "price",
              header: t("subscriptionAmount"),
              render: (row) => (
                <span className="text-sm font-semibold text-slate-900">
                  {row.currency} {row.price_monthly.toLocaleString("en-IN")}
                  <span className="text-xs font-normal text-slate-400"> /mo</span>
                </span>
              ),
            },
            {
              key: "limits",
              header: t("planMaxConsumers"),
              render: (row) =>
                row.max_consumers == null ? (
                  <span className="badge badge-violet">{t("planUnlimited")}</span>
                ) : (
                  <span className="text-sm text-slate-700">{row.max_consumers.toLocaleString("en-IN")}</span>
                ),
            },
            {
              key: "features",
              header: t("planFeatures"),
              render: (row) => (
                <span className="text-xs text-slate-500">
                  {row.features.length} {t("planFeatures")}
                </span>
              ),
            },
            {
              key: "is_active",
              header: t("status"),
              render: (row) => <StatusBadge status={row.is_active ? "active" : "inactive"} />,
            },
            {
              key: "action",
              header: t("actions"),
              render: (row) => (
                <div className="flex items-center gap-2">
                  <RowActions
                    label={row.name}
                    onEdit={() => navigate(`/platform/plans/${row.id}/edit`)}
                    onDelete={() => handleDelete(row.id, row.name)}
                  />
                  {deleting === row.id && <Loader2 className="h-4 w-4 animate-spin text-rose-500" />}
                </div>
              ),
            },
          ]}
          emptyMessage={t("noPlansFound")}
        />
      </Panel>
    </div>
  );
}
