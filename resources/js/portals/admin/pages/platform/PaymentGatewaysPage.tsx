import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Landmark, Loader2, Plus, ToggleLeft, ToggleRight } from "lucide-react";
import { useT } from "@/i18n";
import { Panel, RowActions, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import { DataTable, StatusBadge } from "@/components/shared";
import {
  fetchPaymentGateways,
  deleteGateway,
  updateGateway,
} from "@/modules/organizations/services/platformService";
import { usePageData, clearPageCache } from "@/hooks/usePageData";
import type { PlatformPaymentGateway } from "@/types";

export default function PaymentGatewaysPage() {
  const t = useT();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<number | null>(null);
  const [toggling, setToggling] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetcher = useCallback(async () => {
    return fetchPaymentGateways();
  }, []);

  const { data: gateways, error, refresh } = usePageData<PlatformPaymentGateway[]>("platform_gateways", fetcher);
  const list = gateways ?? [];

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete gateway "${name}"?`)) return;
    setDeleting(id);
    setActionError(null);
    try {
      await deleteGateway(id);
      clearPageCache("platform_gateways");
      refresh();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || `Failed to delete gateway "${name}"`);
    }
    setDeleting(null);
  };

  const handleToggle = async (g: PlatformPaymentGateway) => {
    setToggling(g.id);
    setActionError(null);
    try {
      await updateGateway(g.id, { is_enabled: !g.is_enabled });
      clearPageCache("platform_gateways");
      refresh();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || `Failed to update gateway "${g.name}"`);
    }
    setToggling(null);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("paymentGateways")}
        description={t("gatewaySecretsNote")}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate("/platform/payment-gateways/new")}>
            <Plus className="h-4 w-4" /> {t("addGateway")}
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

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
        <span className="font-semibold">{t("gatewaySecretsNote")}</span>
      </div>

      <Panel title={t("paymentGateways")} description={t("gatewaySecretsNote")}>
        <DataTable<PlatformPaymentGateway>
          data={list}
          keyField="id"
          columns={[
            {
              key: "name",
              header: t("gatewayName"),
              render: (row) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                    <Landmark className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-xs text-slate-500">{row.provider}</p>
                  </div>
                </div>
              ),
            },
            { key: "merchant_id", header: t("gatewayMerchant"), render: (row) => <span className="font-mono text-xs text-slate-600">{row.merchant_id ?? "—"}</span> },
            {
              key: "environment",
              header: t("gatewayEnvironment"),
              render: (row) => (
                <span className={`badge ${row.environment === "production" ? "badge-success" : "badge-warning"} capitalize`}>
                  {row.environment}
                </span>
              ),
            },
            {
              key: "is_enabled",
              header: t("gatewayEnabled"),
              render: (row) => <StatusBadge status={row.is_enabled ? "enabled" : "disabled"} />,
            },
            {
              key: "action",
              header: t("actions"),
              render: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(row)}
                    disabled={toggling === row.id}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    {toggling === row.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : row.is_enabled ? (
                      <ToggleRight className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="h-4 w-4 text-slate-400" />
                    )}
                    {row.is_enabled ? t("gatewayDisabled") : t("gatewayEnabled")}
                  </button>
                  <RowActions
                    label={row.name}
                    onEdit={() => navigate(`/platform/payment-gateways/${row.id}/edit`)}
                    onDelete={() => handleDelete(row.id, row.name)}
                  />
                  {deleting === row.id && <Loader2 className="h-4 w-4 animate-spin text-rose-500" />}
                </div>
              ),
            },
          ]}
          emptyMessage={t("noGatewaysFound")}
        />
      </Panel>
    </div>
  );
}
