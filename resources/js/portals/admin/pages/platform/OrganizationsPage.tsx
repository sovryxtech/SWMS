import { useCallback, useReducer, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Loader2, Plus, Users } from "lucide-react";
import { useT } from "@/i18n";
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from "@/components/admin";
import { Button } from "@/components/ui";
import { Avatar, DataTable, StatusBadge } from "@/components/shared";
import { fetchOrganizations, deleteOrganization } from "@/modules/organizations/services/platformService";
import { usePageData, clearPageCache } from "@/hooks/usePageData";
import type { Organization } from "@/types";

interface FilterState {
  search: string;
  status: string;
  page: number;
}

type FilterAction =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_STATUS"; payload: string }
  | { type: "SET_PAGE"; payload: number }
  | { type: "RESET" };

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.payload, page: 1 };
    case "SET_STATUS":
      return { ...state, status: action.payload, page: 1 };
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "RESET":
      return { search: "", status: "", page: 1 };
    default:
      return state;
  }
}

interface PageData {
  organizations: Organization[];
  pagination: { total: number; last_page: number; from: number; to: number };
}

export default function OrganizationsPage() {
  const t = useT();
  const navigate = useNavigate();
  const [filter, dispatch] = useReducer(filterReducer, { search: "", status: "", page: 1 });
  const { search, status, page } = filter;
  const [deleting, setDeleting] = useState<number | null>(null);

  const cacheKey = `platform_orgs_${search}_${status}_${page}`;
  const fetcher = useCallback(async () => {
    const res = await fetchOrganizations({
      page,
      per_page: 10,
      search: search || undefined,
      status: status || undefined,
    });
    return {
      organizations: res.data,
      pagination: { total: res.total, last_page: res.last_page, from: res.from, to: res.to },
    };
  }, [page, search, status]);

  const { data, loading, error, refresh } = usePageData<PageData>(cacheKey, fetcher);
  const organizations = data?.organizations ?? [];
  const pagination = data?.pagination ?? { total: 0, last_page: 1, from: 0, to: 0 };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete organization "${name}"? This action cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteOrganization(id);
      clearPageCache(cacheKey);
      refresh();
    } catch {
      /* ignore */
    }
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("organizations")}
        description={t("orgOverviewDesc")}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate("/platform/organizations/new")}>
            <Plus className="h-4 w-4" /> {t("addOrganization")}
          </Button>
        }
      />

      <FilterPanel
        title={t("search")}
        searchValue={search}
        onSearchChange={(v) => dispatch({ type: "SET_SEARCH", payload: v })}
        searchPlaceholder={t("organizationName")}
        onReset={() => dispatch({ type: "RESET" })}
        filters={
          <FilterPanelSelect
            label={t("status")}
            value={status}
            onChange={(v) => dispatch({ type: "SET_STATUS", payload: v })}
            options={[
              { value: "", label: t("allStatus") },
              { value: "active", label: t("orgActive") },
              { value: "suspended", label: t("orgSuspended") },
              { value: "inactive", label: t("orgInactive") },
            ]}
          />
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <Panel
        title={t("allOrganizations")}
        description={t("orgOverviewDesc")}
        footer={
          pagination.total > 0 && (
            <TableFooter
              from={pagination.from}
              to={pagination.to}
              total={pagination.total}
              page={page}
              pages={pagination.last_page}
              onPageChange={(p) => dispatch({ type: "SET_PAGE", payload: p })}
            />
          )
        }
      >
        <DataTable<Organization>
          loading={loading && !data}
          data={organizations}
          keyField="id"
          columns={[
            {
              key: "name",
              header: t("organizationName"),
              render: (row) => (
                <div className="flex items-center gap-3">
                  {row.logo ? (
                    <img src={row.logo} alt="" className="h-8 w-8 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Building2 className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-xs text-slate-500">{row.code}</p>
                  </div>
                </div>
              ),
            },
            { key: "email", header: t("organizationEmail"), render: (row) => row.email ?? "—" },
            {
              key: "location",
              header: t("organizationMunicipality"),
              render: (row) => row.municipality ?? "—",
            },
            {
              key: "total_consumers",
              header: t("organizationConsumers"),
              render: (row) => (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Users className="h-3.5 w-3.5 text-slate-400" /> {row.total_consumers ?? 0}
                </span>
              ),
            },
            {
              key: "subscription",
              header: t("organizationSubscription"),
              render: (row) => <span className="badge capitalize badge-violet">{row.subscription_plan ?? "—"}</span>,
            },
            {
              key: "status",
              header: t("status"),
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "action",
              header: t("actions"),
              render: (row) => (
                <div className="flex items-center gap-2">
                  <RowActions
                    label={row.name}
                    onView={() => navigate(`/platform/organizations/${row.id}`)}
                    onEdit={() => navigate(`/platform/organizations/${row.id}/edit`)}
                    onDelete={() => handleDelete(row.id, row.name)}
                  />
                  {deleting === row.id && <Loader2 className="h-4 w-4 animate-spin text-rose-500" />}
                </div>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
