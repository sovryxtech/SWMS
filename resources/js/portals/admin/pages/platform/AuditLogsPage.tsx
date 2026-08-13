import { useCallback, useReducer } from "react";
import { ScrollText } from "lucide-react";
import { useT } from "@/i18n";
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  SectionHeader,
  TableFooter,
} from "@/components/admin";
import { DataTable } from "@/components/shared";
import { fetchAuditLogs } from "@/modules/organizations/services/platformService";
import { usePageData } from "@/hooks/usePageData";
import type { AuditLogEntry } from "@/types";

interface FilterState {
  search: string;
  module: string;
  page: number;
}

type FilterAction =
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_MODULE"; payload: string }
  | { type: "SET_PAGE"; payload: number }
  | { type: "RESET" };

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case "SET_SEARCH":
      return { ...state, search: action.payload, page: 1 };
    case "SET_MODULE":
      return { ...state, module: action.payload, page: 1 };
    case "SET_PAGE":
      return { ...state, page: action.payload };
    case "RESET":
      return { search: "", module: "", page: 1 };
    default:
      return state;
  }
}

interface PageData {
  logs: AuditLogEntry[];
  pagination: { total: number; last_page: number; from: number; to: number };
}

const MODULES = ["organization", "plan", "subscription", "gateway", "announcement", "settings", "billing", "payment", "reading", "consumer", "auth"];

export default function AuditLogsPage() {
  const t = useT();
  const [filter, dispatch] = useReducer(filterReducer, { search: "", module: "", page: 1 });
  const { search, module, page } = filter;

  const fetcher = useCallback(async () => {
    const res = await fetchAuditLogs({
      page,
      per_page: 15,
      search: search || undefined,
      status: module || undefined,
    });
    return {
      logs: res.data,
      pagination: { total: res.total, last_page: res.last_page, from: res.from, to: res.to },
    };
  }, [page, search, module]);

  const { data, loading, error } = usePageData<PageData>(`platform_audit_${search}_${module}_${page}`, fetcher);
  const logs = data?.logs ?? [];
  const pagination = data?.pagination ?? { total: 0, last_page: 1, from: 0, to: 0 };

  return (
    <div className="space-y-5">
      <SectionHeader title={t("auditLogs")} description={t("auditLogsDesc")} />

      <FilterPanel
        title={t("search")}
        searchValue={search}
        onSearchChange={(v) => dispatch({ type: "SET_SEARCH", payload: v })}
        searchPlaceholder={t("auditDescription")}
        onReset={() => dispatch({ type: "RESET" })}
        filters={
          <FilterPanelSelect
            label={t("auditModule")}
            value={module}
            onChange={(v) => dispatch({ type: "SET_MODULE", payload: v })}
            options={[
              { value: "", label: t("allStatus") },
              ...MODULES.map((m) => ({ value: m, label: m })),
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
        title={t("auditLogs")}
        description={t("auditLogsDesc")}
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
        <DataTable<AuditLogEntry>
          loading={loading && !data}
          data={logs}
          keyField="id"
          columns={[
            {
              key: "user",
              header: t("auditUser"),
              render: (row) => (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <ScrollText className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{row.user_name ?? "System"}</p>
                    {row.organization_name && <p className="truncate text-xs text-slate-400">{row.organization_name}</p>}
                  </div>
                </div>
              ),
            },
            {
              key: "module",
              header: t("auditModule"),
              render: (row) => <span className="badge badge-blue capitalize">{row.module}</span>,
            },
            {
              key: "action",
              header: t("auditAction"),
              render: (row) => <span className="badge capitalize badge-default">{row.action}</span>,
            },
            { key: "description", header: t("auditDescription"), render: (row) => <span className="text-sm text-slate-600">{row.description ?? "—"}</span> },
            { key: "ip_address", header: t("auditIp"), render: (row) => <span className="font-mono text-xs text-slate-500">{row.ip_address ?? "—"}</span> },
            {
              key: "created_at",
              header: t("auditPerformedAt"),
              render: (row) => new Date(row.created_at).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" }),
            },
          ]}
          emptyMessage={t("noAuditLogsFound")}
        />
      </Panel>
    </div>
  );
}
