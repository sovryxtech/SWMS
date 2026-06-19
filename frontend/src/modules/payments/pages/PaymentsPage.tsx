import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Download,
  SlidersHorizontal,
  Banknote,
  Receipt,
  Diamond,
  ClipboardList,
  CreditCard,
} from "lucide-react";
import { StatCard } from "@/components/shared";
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
  {
    label: "Total Outstanding",
    value: "Rs. 1",
    icon: ClipboardList,
    variant: "rose" as const,
    status: "Pending",
  },
  {
    label: "Bills Due Today",
    value: "0",
    icon: Receipt,
    variant: "amber" as const,
    status: "Due",
  },
  {
    label: "Collected Today",
    value: "Rs. 849",
    icon: Banknote,
    variant: "blue" as const,
    status: "Received",
  },
  {
    label: "Advance Balances",
    value: "Rs. 0",
    icon: Diamond,
    variant: "cyan" as const,
    status: "Available",
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, string> = {
    due: "bg-red-100 text-red-700 border border-red-200",
    overdue: "bg-red-100 text-red-700 border border-red-200",
    partial: "bg-amber-100 text-amber-700 border border-amber-200",
    paid: "bg-blue-100 text-blue-700 border border-blue-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}
    >
      {status === "due" || status === "overdue"
        ? "Due"
        : status === "partial"
          ? "Partial"
          : "Paid"}
    </span>
  );
}

function mapPaymentToRow(p: Payment): ConsumerRow {
  const raw = p.payment_status?.toLowerCase() ?? "";
  let status: PaymentStatus = "due";
  if (raw === "paid" || raw === "partial" || raw === "overdue") {
    status = raw as PaymentStatus;
  }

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

  const { data, loading } = usePageData(
    cacheKey,
    async () => {
      const params: Record<string, string | undefined> = {};
      const q = query.trim();
      if (q) params.search = q;
      if (paymentStatus !== "All") params.payment_status = paymentStatus.toLowerCase();

      const res = await fetchPayments(params);
      return (res.data ?? []).map(mapPaymentToRow);
    },
  );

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
        {paymentStats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            variant={stat.variant}
            status={stat.status}
          />
        ))}
      </div>

      {/* Search Consumer Panel */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <Search className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-800">
            Search Consumer
          </h3>
        </div>
        <div className="px-5 pt-4 pb-5 space-y-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search by consumer code, name, meter no, mobile..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
          />
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Ward
              </p>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              >
                {[
                  "All Wards",
                  "Ward 1",
                  "Ward 2",
                  "Ward 3",
                  "Ward 4",
                  "Ward 5",
                ].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Zone
              </p>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              >
                {["All Zones", "Zone A", "Zone B", "Zone C"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Bill Status
              </p>
              <select
                value={billStatus}
                onChange={(e) => setBillStatus(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              >
                {["All", "Generated", "Pending"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Payment Status
              </p>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              >
                {["All", "Due", "Paid", "Partial", "Overdue"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleSearch}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Search className="h-4 w-4" /> Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Advanced Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Results */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Search Results
            </h3>
            <p className="text-[11px] text-slate-400">
              Showing consumers with outstanding payments
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                {[
                  "#",
                  "CONSUMER",
                  "CONSUMER ID",
                  "METER NO",
                  "LAST BILL DATE",
                  "CURRENT BILL",
                  "DUE AMOUNT",
                  "ADVANCE",
                  "STATUS",
                  "ACTION",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    Loading...
                  </td>
                </tr>
              ) : (
                results.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 text-sm hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-4 py-3.5 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {row.consumer_name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {row.consumer_phone}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                      {row.consumer_id}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                      {row.meter_no}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {row.last_bill_date}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      Rs. {row.current_bill.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-red-600">
                      Rs. {row.due_amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      Rs. {row.advance.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/payments/collect/${row.id}`)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Collect Payment
                      </button>
                    </td>
                  </tr>
                ))
              )}
              {!loading && results.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    No consumers found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function PaymentsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Payments</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Collect payments and view payment history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/payments/record")}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <CreditCard className="h-4 w-4" /> Record Payment
        </button>
      </div>

      <CollectPaymentTab />
    </div>
  );
}
