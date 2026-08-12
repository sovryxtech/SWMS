import { useCallback, useReducer, useState, type FormEvent } from "react";
import { CreditCard, Loader2, Plus, X } from "lucide-react";
import { useT } from "@/i18n";
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  SectionHeader,
  TableFooter,
} from "@/components/admin";
import { Button } from "@/components/ui";
import { DataTable, StatusBadge } from "@/components/shared";
import { formLbl, formInp, formBtnSecondary } from "@/components/admin/formStyles";
import {
  fetchSubscriptions,
  fetchOrganizations,
  fetchPlans,
  createSubscription,
} from "../services/platformService";
import { usePageData, clearPageCache } from "@/hooks/usePageData";
import type { Organization, Plan, Subscription } from "@/types";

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
  subscriptions: Subscription[];
  pagination: { total: number; last_page: number; from: number; to: number };
}

export default function SubscriptionsPage() {
  const t = useT();
  const [filter, dispatch] = useReducer(filterReducer, { search: "", status: "", page: 1 });
  const { search, status, page } = filter;
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    organization_id: "",
    plan_id: "",
    billing_cycle: "monthly",
    status: "trial",
    starts_on: new Date().toISOString().slice(0, 10),
    ends_on: "",
  });

  const fetcher = useCallback(async () => {
    const res = await fetchSubscriptions({
      page,
      per_page: 10,
      search: search || undefined,
      status: status || undefined,
    });
    return {
      subscriptions: res.data,
      pagination: { total: res.total, last_page: res.last_page, from: res.from, to: res.to },
    };
  }, [page, search, status]);

  const { data, loading, refresh } = usePageData<PageData>(`platform_subs_${search}_${status}_${page}`, fetcher);
  const orgsFetcher = useCallback(async () => fetchOrganizations({ per_page: 200 }), []);
  const plansFetcher = useCallback(async () => fetchPlans(), []);
  const { data: orgsData } = usePageData<{ data: Organization[] }>("platform_orgs_options", orgsFetcher);
  const { data: plans } = usePageData<Plan[]>("platform_plans_options", plansFetcher);

  const subscriptions = data?.subscriptions ?? [];
  const pagination = data?.pagination ?? { total: 0, last_page: 1, from: 0, to: 0 };
  const orgs = orgsData?.data ?? [];

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await createSubscription({
      organization_id: Number(form.organization_id) || undefined,
      plan_id: Number(form.plan_id) || undefined,
      billing_cycle: form.billing_cycle as Subscription["billing_cycle"],
      status: form.status as Subscription["status"],
      starts_on: form.starts_on,
      ends_on: form.ends_on || undefined,
    });
    setSaving(false);
    setShowAdd(false);
    setForm((f) => ({ ...f, organization_id: "", plan_id: "" }));
    clearPageCache(`platform_subs_${search}_${status}_${page}`);
    refresh();
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("subscriptions")}
        description={t("orgSubscriptionHistory")}
        actions={
          <Button variant="primary" size="sm" onClick={() => setShowAdd((s) => !s)}>
            {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {t("addSubscription")}
          </Button>
        }
      />

      {showAdd && (
        <Panel title={t("addSubscription")} description={t("orgSubscriptionHistory")}>
          <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label className={formLbl}>{t("subscriptionOrganization")}</label>
              <select required value={form.organization_id} onChange={set("organization_id")} className={formInp}>
                <option value="">—</option>
                {orgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={formLbl}>{t("subscriptionPlan")}</label>
              <select required value={form.plan_id} onChange={set("plan_id")} className={formInp}>
                <option value="">—</option>
                {(plans ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={formLbl}>{t("subscriptionCycle")}</label>
              <select value={form.billing_cycle} onChange={set("billing_cycle")} className={formInp}>
                <option value="monthly">{t("subscriptionMonthly")}</option>
                <option value="yearly">{t("subscriptionYearly")}</option>
              </select>
            </div>
            <div>
              <label className={formLbl}>{t("subscriptionStatus")}</label>
              <select value={form.status} onChange={set("status")} className={formInp}>
                <option value="trial">{t("subTrial")}</option>
                <option value="active">{t("subActive")}</option>
                <option value="past_due">{t("subPastDue")}</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <input type="date" value={form.starts_on} onChange={set("starts_on")} className={formInp} />
              <Button type="submit" loading={saving} size="sm">
                {t("save")}
              </Button>
            </div>
          </form>
        </Panel>
      )}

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
              { value: "active", label: t("subActive") },
              { value: "trial", label: t("subTrial") },
              { value: "past_due", label: t("subPastDue") },
              { value: "expired", label: t("subExpired") },
              { value: "cancelled", label: t("subCancelled") },
            ]}
          />
        }
      />

      <Panel
        title={t("allSubscriptions")}
        description={t("orgSubscriptionHistory")}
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
        <DataTable<Subscription>
          data={subscriptions}
          keyField="id"
          columns={[
            {
              key: "org",
              header: t("subscriptionOrganization"),
              render: (row) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{row.organization_name ?? `#${row.organization_id}`}</p>
                    <p className="text-xs text-slate-500">{row.plan_name}</p>
                  </div>
                </div>
              ),
            },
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
              render: (row) => row.amount.toLocaleString("en-IN"),
            },
            { key: "starts_on", header: t("subscriptionStart"), render: (row) => row.starts_on ?? "—" },
            { key: "ends_on", header: t("subscriptionEnd"), render: (row) => row.ends_on ?? "—" },
          ]}
          emptyMessage={t("noSubscriptionsFound")}
        />
        {loading && data && (
          <div className="flex items-center justify-center gap-2 border-t border-slate-100 px-4 py-2 text-xs text-blue-600">
            <Loader2 className="h-3 w-3 animate-spin" /> {t("refreshing")}
          </div>
        )}
      </Panel>
    </div>
  );
}
