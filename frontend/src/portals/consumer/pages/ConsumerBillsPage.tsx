import { useState } from "react";
import { Link } from "react-router-dom";
import QrPanel from "@/components/payments/QrPanel";
import {
  Receipt,
  Download,
  CreditCard,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useQuery } from "@/hooks";
import { fetchMyBills, type CitizenBill } from "../services/consumerApi";
import { useT } from "@/i18n";

// ── Status helpers ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const t = useT() as any;
  const map: Record<string, string> = {
    paid:    "bg-emerald-100 text-emerald-700",
    unpaid:  "bg-amber-100   text-amber-700",
    partial: "bg-blue-100    text-blue-700",
    overdue: "bg-rose-100    text-rose-700",
  };
  const keyMap: Record<string, string> = {
    paid: "paidStatus",
    unpaid: "unpaid",
    partial: "partial",
    overdue: "overdue",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${map[status] ?? "bg-slate-100 text-slate-600"}`}>
      {t(keyMap[status]) || status}
    </span>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "paid")    return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />;
  if (status === "overdue") return <AlertCircle  className="h-3.5 w-3.5 text-rose-600"    />;
  return                           <Clock        className="h-3.5 w-3.5 text-amber-600"   />;
}

// ── Current / latest bill detail card ─────────────────────────────────────

function BillDetailCard({ bill }: { bill: CitizenBill }) {
  const t = useT() as any;
  const isPaid    = bill.status === "paid";
  const isPending = bill.has_pending_payment === true;

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className={`flex items-center justify-between border-b px-5 py-3.5 ${isPaid ? "bg-emerald-50 border-emerald-100" : isPending ? "bg-amber-50 border-amber-200" : "bg-amber-50 border-amber-100"}`}>
        <div className="flex items-center gap-2">
          <Receipt className={`h-4 w-4 ${isPaid ? "text-emerald-600" : "text-amber-600"}`} />
          <h3 className="text-sm font-bold text-slate-800">
            {isPaid ? t("latestBill") : t("currentBillDue")}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {isPending && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
              <Clock className="h-3 w-3" /> {t("paymentPending")}
            </span>
          )}
          <StatusBadge status={bill.status} />
        </div>
      </div>

      {/* Pending payment notice */}
      {isPending && (
        <div className="flex items-start gap-3 border-b border-amber-100 bg-amber-50/60 px-5 py-3">
          <Clock className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <p className="text-xs text-amber-800">
            {t("paymentPendingNotice")}
          </p>
        </div>
      )}

      <div className="p-5">
        {/* Detail grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: t("billNoCol"),   value: bill.bill_number,  mono: true  },
            { label: t("billingPeriod"), value: `${bill.billing_period_start?.slice(0,7) ?? '—'} — ${bill.billing_period_end?.slice(0,7) ?? '—'}` },
            { label: t("previousReading"),   value: `${bill.previous_reading} ${t("units")}` },
            { label: t("currentReading"),    value: `${bill.current_reading} ${t("units")}`  },
            { label: t("consumption"),        value: `${bill.consumption} ${t("units")}`, highlight: true },
            { label: t("dueDate"),           value: bill.due_date               },
          ].map((row) => (
            <div key={row.label}>
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">{row.label}</p>
              <p className={`text-sm font-semibold ${row.mono ? "font-mono text-blue-700" : row.highlight ? "text-blue-700" : "text-slate-800"}`}>
                {row.value}
              </p>
            </div>
          ))}
        </div>

        {/* Charges breakdown */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
          {[
            { label: t("usageCharge"),   value: bill.usage_charge   },
            { label: t("serviceCharge"), value: bill.service_charge },
            ...(bill.tax_amount > 0 ? [{ label: t("taxVat"),     value: bill.tax_amount   }] : []),
            ...(bill.penalty > 0     ? [{ label: t("penalty"),       value: bill.penalty      }] : []),
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between text-sm">
              <span className="text-slate-500">{row.label}</span>
              <span className="font-semibold text-slate-800">Rs. {row.value.toLocaleString()}</span>
            </div>
          ))}
          <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-800">{t("totalAmount")}</span>
            <span className="text-lg font-extrabold text-slate-900">Rs. {bill.total_amount.toLocaleString()}</span>
          </div>
          {bill.paid_amount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-emerald-600 font-semibold">{t("paidStatus")}</span>
              <span className="font-semibold text-emerald-600">− Rs. {bill.paid_amount.toLocaleString()}</span>
            </div>
          )}
          {bill.due_amount > 0 && (
            <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-amber-800">{t("dueAmountCol")}</span>
              <span className="text-xl font-extrabold text-amber-700">Rs. {bill.due_amount.toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            to={`/consumer/bills/${bill.id}`}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Eye className="h-4 w-4" /> {t("view")}
          </Link>
          {!isPaid && !isPending && (
            <Link
              to="/consumer/payments"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-sm"
            >
              <CreditCard className="h-4 w-4" /> {t("payNow")}
            </Link>
          )}
          {!isPaid && isPending && (
            <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 text-sm font-semibold text-amber-700 cursor-not-allowed">
              <Clock className="h-4 w-4" /> {t("awaitingVerification")}
            </span>
          )}
          <Link
            to={`/consumer/bills/${bill.id}`}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="h-4 w-4" /> {t("downloadPdf")}
          </Link>

          {bill.due_amount > 0 && (
            <div className="ml-auto">
              <QrPanel amount={bill.due_amount} size="sm" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

type Filter = "all" | "paid" | "unpaid";

export default function ConsumerBillsPage() {
  const t = useT() as any;
  const [filter, setFilter] = useState<Filter>("all");

  const { data: bills, loading, error, refetch } = useQuery<CitizenBill[]>(
    "consumer-bills",
    fetchMyBills,
    { ttl: 60_000 },
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">{t("loading")}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="text-sm text-slate-600">{error}</p>
        <button
          onClick={refetch}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 transition"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  const allBills = bills ?? [];

  // Newest unpaid/overdue takes priority; otherwise the most recent bill overall
  const current  = allBills.find((b) => ["unpaid", "partial", "overdue"].includes(b.status));
  const featured = current ?? allBills[0] ?? null;

  // History = ALL bills (the featured card is just a spotlight, history is the full list)
  const history = allBills;
  const filteredHistory = filter === "all"
    ? history
    : history.filter((b) => filter === "paid" ? b.status === "paid" : b.status !== "paid");

  const totalCount   = allBills.length;
  const paidCount    = allBills.filter((b) => b.status === "paid").length;
  const unpaidCount  = totalCount - paidCount;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{t("bills")}</h1>
        <p className="mt-0.5 text-sm text-slate-500">{t("viewAndManageBills")}</p>
      </div>

      {/* Summary stat row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("totalBills"),  value: totalCount,  color: "text-slate-900" },
          { label: t("paidStatus"),         value: paidCount,   color: "text-emerald-600" },
          { label: t("unpaidDue"), value: unpaidCount, color: "text-amber-600" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center">
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Featured bill (current unpaid or latest paid) */}
      {featured ? (
        <BillDetailCard bill={featured} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-white py-12 text-slate-400">
          <Receipt className="h-8 w-8" />
          <p className="text-sm">{t("noBillsFound")}</p>
        </div>
      )}

      {/* Bill History table */}
      {history.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">{t("billHistory")}</h2>
            <div className="flex items-center gap-1">
              {(["all", "paid", "unpaid"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`h-7 rounded-lg px-3 text-xs font-semibold capitalize transition ${
                    filter === f
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {t(f) || f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {[t("billNoCol"), t("periodCol"), t("consumptionCol"), t("totalCol"), t("dueCol"), t("statusCol"), ""].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((b) => (
                  <tr
                    key={b.id}
                    className={`border-b border-slate-50 text-sm transition-colors hover:bg-slate-50/60 ${b.id === featured?.id ? "bg-blue-50/40" : ""}`}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-blue-700">{b.bill_number}</span>
                      {b.id === featured?.id && (
                        <span className="ml-2 rounded-full bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-600">{t("latestBadge")}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">
                      {b.billing_period_start?.slice(0, 7)} — {b.billing_period_end?.slice(0, 7)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{b.consumption} {t("units")}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">Rs. {b.total_amount.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-amber-700">
                      {b.due_amount > 0 ? `Rs. ${b.due_amount.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusIcon status={b.status} />
                        <StatusBadge status={b.status} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/consumer/bills/${b.id}`}
                          className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                        >
                          <Eye className="h-3 w-3" /> {t("view")}
                        </Link>
                        <Link
                          to={`/consumer/bills/${b.id}`}
                          className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                        >
                          <Download className="h-3 w-3" /> {t("pdf") || 'PDF'}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                      <FileText className="mx-auto mb-2 h-8 w-8 text-slate-200" />
                      {t("noBillsMatchFilter")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
