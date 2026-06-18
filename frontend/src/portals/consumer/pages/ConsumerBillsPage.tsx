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
} from "lucide-react";
import { getMockBills } from "@/mocks/mockData";
import type { Bill } from "@/types";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    paid: "bg-blue-100 text-blue-700",
    unpaid: "bg-amber-100 text-amber-700",
    partial: "bg-blue-100 text-blue-700",
    overdue: "bg-rose-100 text-rose-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${map[status] ?? "bg-slate-100 text-slate-600"}`}
    >
      {status}
    </span>
  );
}

function BillDetailCard({ bill }: { bill: Bill }) {
  const isPaid = bill.status === "paid";
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div
        className={`border-b px-5 py-3.5 flex items-center justify-between ${isPaid ? "bg-blue-50 border-blue-100" : "bg-amber-50 border-amber-100"}`}
      >
        <div className="flex items-center gap-2">
          <Receipt
            className={`h-4 w-4 ${isPaid ? "text-blue-600" : "text-amber-600"}`}
          />
          <h3 className="text-sm font-bold text-slate-800">
            {isPaid ? "Latest Paid Bill" : "Current Bill"}
          </h3>
        </div>
        {statusBadge(bill.status)}
      </div>
      <div className="p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Bill Number
            </p>
            <p className="font-mono text-sm font-semibold text-sky-700">
              {bill.bill_number}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Billing Month
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {bill.billing_period_start} — {bill.billing_period_end}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Previous Reading
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {bill.previous_reading} Units
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Current Reading
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {bill.current_reading} Units
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Consumption
            </p>
            <p className="text-sm font-semibold text-sky-700">
              {bill.consumption} Units
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Due Date
            </p>
            <p className="text-sm font-semibold text-slate-800">
              {bill.due_date}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div className="space-y-2">
            {[
              { label: "Usage Charge", value: bill.usage_charge },
              { label: "Service Charge", value: bill.service_charge },
              { label: "Penalty", value: bill.penalty },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-slate-500">{row.label}</span>
                <span className="font-semibold text-slate-800">
                  Rs. {row.value.toLocaleString()}
                </span>
              </div>
            ))}
            <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-800">
                Total Amount
              </span>
              <span className="text-lg font-extrabold text-slate-900">
                Rs. {bill.total_amount.toLocaleString()}
              </span>
            </div>
            {bill.paid_amount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-600 font-semibold">Paid</span>
                <span className="font-semibold text-blue-600">
                  − Rs. {bill.paid_amount.toLocaleString()}
                </span>
              </div>
            )}
            {bill.due_amount > 0 && (
              <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                <span className="text-sm font-bold text-amber-800">
                  Amount Due
                </span>
                <span className="text-xl font-extrabold text-amber-700">
                  Rs. {bill.due_amount.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {/* View Bill is always available */}
          <Link
            to={`/consumer/bills/${bill.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-5 py-2.5 text-sm font-bold text-sky-700 hover:bg-sky-100 transition"
          >
            <Eye className="h-4 w-4" /> View Bill
          </Link>
          {!isPaid && (
            <Link
              to="/consumer/payments"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm"
            >
              <CreditCard className="h-4 w-4" /> Pay Now
            </Link>
          )}
          <Link
            to={`/consumer/bills/${bill.id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="h-4 w-4" /> Download PDF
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

const statusIcon = (status: string) => {
  if (status === "paid")
    return <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />;
  if (status === "overdue")
    return <AlertCircle className="h-3.5 w-3.5 text-rose-600" />;
  return <Clock className="h-3.5 w-3.5 text-amber-600" />;
};

export default function ConsumerBillsPage() {
  const bills = getMockBills();
  const current = bills.find((b) =>
    ["unpaid", "partial", "overdue"].includes(b.status),
  );
  const history = bills.filter((b) => b.id !== current?.id);
  const latestPaid = bills.find((b) => b.status === "paid");

  const [filter, setFilter] = useState<"all" | "paid" | "unpaid">("all");

  const filteredHistory =
    filter === "all"
      ? history
      : history.filter((b) =>
          filter === "paid" ? b.status === "paid" : b.status !== "paid",
        );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Bills</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          View and manage your water bills
        </p>
      </div>

      {/* Summary stat row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Total Bills",
            value: bills.length,
            color: "text-slate-900",
          },
          {
            label: "Paid",
            value: bills.filter((b) => b.status === "paid").length,
            color: "text-blue-600",
          },
          {
            label: "Unpaid/Due",
            value: bills.filter((b) => b.status !== "paid").length,
            color: "text-amber-600",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-center"
          >
            <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Current bill */}
      {current ? (
        <BillDetailCard bill={current} />
      ) : latestPaid ? (
        <BillDetailCard bill={latestPaid} />
      ) : (
        <p className="text-sm text-slate-500">No bills found.</p>
      )}

      {/* Bill History */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Bill History</h2>
          <div className="flex items-center gap-1">
            {(["all", "paid", "unpaid"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  filter === f
                    ? "bg-sky-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-150">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {[
                  "Bill No",
                  "Month",
                  "Consumption",
                  "Total",
                  "Due",
                  "Status",
                  "Action",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((b) => (
                <tr
                  key={b.id}
                  className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm"
                >
                  <td className="px-4 py-3 font-mono text-xs text-sky-700">
                    {b.bill_number}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {b.billing_period_end}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {b.consumption} units
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    Rs. {b.total_amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-semibold text-amber-700">
                    {b.due_amount > 0
                      ? `Rs. ${b.due_amount.toLocaleString()}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {statusIcon(b.status)}
                      {statusBadge(b.status)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/consumer/bills/${b.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 transition"
                      >
                        <Eye className="h-3 w-3" /> View
                      </Link>
                      <Link
                        to={`/consumer/bills/${b.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                      >
                        <Download className="h-3 w-3" /> PDF
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-sm text-slate-400"
                  >
                    <FileText className="mx-auto mb-2 h-8 w-8 text-slate-200" />
                    No bills found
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
