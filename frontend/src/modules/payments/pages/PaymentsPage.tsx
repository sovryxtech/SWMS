import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Banknote,
  CreditCard,
  Diamond,
  ClipboardList,
  Download,
  Receipt,
  SlidersHorizontal,
} from "lucide-react";
import {
  FilterPanel,
  FilterPanelSelect,
  Panel,
  RowActions,
  SectionHeader,
  TableFooter,
} from "@/components/admin";
import { Button } from "@/components/ui";
import { DataTable, StatCard } from "@/components/shared";
import { usePageData } from "@/hooks/usePageData";
import { fetchPayments } from "../services/paymentService";
import type { Payment } from "@/types";

// ── Types ─────────────────────────────────────────────────────────────────────

type PaymentStatus = "due" | "paid" | "partial" | "overdue";

interface ConsumerRow {
  id: number;
  consumer_name: string;
  consumer_phone: string;
  consumer_id: string;
  meter_no: string;
  last_bill_date: string;
  current_bill: number;
  due_amount: number;
  advance: number;
  status: PaymentStatus;
}

const paymentStats = [
  { label: "Total Outstanding", value: "Rs. 1",   icon: ClipboardList, variant: "rose" as const,  status: "Pending"   },
  { label: "Bills Due Today",   value: "0",        icon: Receipt,       variant: "amber" as const, status: "Due"       },
  { label: "Collected Today",   value: "Rs. 849",  icon: Banknote,      variant: "blue" as const,  status: "Received"  },
  { label: "Advance Balances",  value: "Rs. 0",    icon: Diamond,       variant: "cyan" as const,  status: "Available" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, string> = {
    due:     "bg-red-100 text-red-700 border border-red-200",
    overdue: "bg-red-100 text-red-700 border border-red-200",
    partial: "bg-amber-100 text-amber-700 border border-amber-200",
    paid:    "bg-blue-100 text-blue-700 border border-blue-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>
      {status === "due" || status === "overdue" ? "Due" : status === "partial" ? "Partial" : "Paid"}
    </span>
  );
}

function mapPaymentToRow(p: Payment): ConsumerRow {
  const raw = p.payment_status?.toLowerCase() ?? "";
  let status: PaymentStatus = "due";
  if (raw === "paid" || raw === "partial" || raw === "overdue") status = raw as PaymentStatus;
  return {
    id: p.id,
    consumer_name: "",
    consumer_phone: "",
    consumer_id: String(p.consumer_id),
    meter_no: "",
    last_bill_date: p.payment_date,
    current_bill: p.amount,
    due_amount: p.amount,
    advance: 0,
    status,
  };
}

// ── Collect Payment Tab ───────────────────────────────────────────────────────

function CollectPaymentTab() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [ward, setWard] = useState("All Wards");
  const [zone, setZone] = useState("All Zones");
  const [billStatus, setBillStatus] = useState("All");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [cacheKey, setCacheKey] = useState("payments:default");

  const { data, loading } = usePageData(cacheKey, async () => {
    const params: Record<string, string | undefined> = {};
    const q = query.trim();
    if (q) params.search = q;
    if (paymentStatus !== "All") params.payment_status = paymentStatus.toLowerCase();
    const res = await fetchPayments(params);
    return (res.data ?? []).map(mapPaymentToRow);
  });

  const results = data ?? [];

  const handleSearch = () => {
    const q = query.trim();
    const ps = paymentStatus !== "All" ? paymentStatus.toLowerCase() : "";
    setCacheKey(`payments:${q}|${ps}`);
  };

  const handleReset = () => {
    setQuery("");
    setWard("All Wards");
    setZone("All Zones");
    setBillStatus("All");
    setPaymentStatus("All");
    setCacheKey("payments:default");
  };

  return (
    <div className="space-y-4">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {paymentStats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} variant={s.variant} status={s.status} />
        ))}
      </div>

      {/* Filter Panel */}
      <FilterPanel
        title="Search Consumer"
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search by consumer code, name, meter no, mobile..."
        onSearch={handleSearch}
        onReset={handleReset}
        extraActions={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Advanced Filter
          </button>
        }
        filters={
          <>
            <FilterPanelSelect label="Ward"           value={ward}          onChange={setWard}          options={["All Wards", "Ward 1", "Ward 2", "Ward 3", "Ward 4", "Ward 5"]} />
            <FilterPanelSelect label="Zone"           value={zone}          onChange={setZone}          options={["All Zones", "Zone A", "Zone B", "Zone C"]} />
            <FilterPanelSelect label="Bill Status"    value={billStatus}    onChange={setBillStatus}    options={["All", "Generated", "Pending"]} />
            <FilterPanelSelect label="Payment Status" value={paymentStatus} onChange={setPaymentStatus} options={["All", "Due", "Paid", "Partial", "Overdue"]} />
          </>
        }
      />

      {/* Results Panel */}
      <Panel
        title="Search Results"
        description="Showing consumers with outstanding payments"
        actions={
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        }
      >
        <DataTable<ConsumerRow>
          loading={loading && !data}
          data={results}
          keyField="id"
          columns={[
            {
              key: "consumer_id",
              header: "Consumer ID",
              render: (row) => <span className="font-mono text-xs text-slate-700">{row.consumer_id}</span>,
            },
            {
              key: "consumer_name",
              header: "Consumer",
              render: (row) => (
                <div>
                  <p className="font-semibold text-slate-900">{row.consumer_name || "—"}</p>
                  <p className="text-[11px] text-slate-400">{row.consumer_phone}</p>
                </div>
              ),
            },
            {
              key: "meter_no",
              header: "Meter No.",
              render: (row) => <span className="font-mono text-xs text-slate-700">{row.meter_no || "—"}</span>,
            },
            { key: "last_bill_date", header: "Last Bill Date" },
            {
              key: "current_bill",
              header: "Current Bill",
              render: (row) => <span className="font-medium text-slate-800">Rs. {row.current_bill.toLocaleString()}</span>,
            },
            {
              key: "due_amount",
              header: "Due Amount",
              render: (row) => <span className="font-bold text-red-600">Rs. {row.due_amount.toLocaleString()}</span>,
            },
            {
              key: "advance",
              header: "Advance",
              render: (row) => `Rs. ${row.advance.toLocaleString()}`,
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "action",
              header: "Action",
              render: (row) => (
                <button
                  type="button"
                  onClick={() => navigate(`/payments/collect/${row.id}`)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  Collect Payment
                </button>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function PaymentsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Payments"
        description="Collect payments and view payment history."
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate("/payments/record")}>
            <CreditCard className="h-4 w-4" /> Record Payment
          </Button>
        }
      />
      <CollectPaymentTab />
    </div>
  );
}
