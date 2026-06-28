import { useState } from "react";
import { Link } from "react-router-dom";
import QrPanel from "@/components/payments/QrPanel";
import { useQuery } from "@/hooks";
import { invalidateCache } from "@/hooks/useQuery";
import {
  fetchMyBills,
  fetchMyPayments,
  recordPayment,
  type CitizenBill,
  type CitizenPayment,
} from "../services/consumerApi";
import {
  CreditCard,
  QrCode,
  Download,
  CheckCircle2,
  Clock,
  Receipt,
  Smartphone,
  AlertCircle,
  Eye,
  FileText,
  Loader2,
  AlertTriangle,
} from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────────────────

const PROVIDER_LOGOS: Record<string, string> = {
  esewa:      "https://upload.wikimedia.org/wikipedia/commons/f/ff/Esewa_logo.webp",
  khalti:     "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBAxpsECJu_o2_ejAwCFXKbm8VtMkqKaHPwsO7RWmSYw&s=10",
  connectips: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVaGdi33pq16rXnZAOY961V8e3npium9fHILLEvP-sqw&s=10",
};

const PAYMENT_METHODS = [
  { value: "esewa",         label: "eSewa"       },
  { value: "khalti",        label: "Khalti"      },
  { value: "imepay",        label: "IME Pay"     },
  { value: "connectips",    label: "Connect IPS" },
  { value: "bank_transfer", label: "Bank Transfer" },
];

function methodLabel(val: string) {
  return PAYMENT_METHODS.find((m) => m.value === val)?.label ?? val.replace(/_/g, " ");
}

// ── Main page ──────────────────────────────────────────────────────────────

type Tab = "online" | "qr" | "history";

export default function ConsumerPaymentsPage() {
  const [activeTab, setActiveTab]   = useState<Tab>("online");
  const [method, setMethod]         = useState("esewa");
  const [txnId, setTxnId]           = useState("");
  const [paying, setPaying]         = useState(false);
  const [message, setMessage]       = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [paidBillId, setPaidBillId] = useState<number | null>(null);

  // Fetch bills to find the unpaid one
  const {
    data: bills,
    loading: billsLoading,
    refetch: refetchBills,
  } = useQuery<CitizenBill[]>("consumer-bills", fetchMyBills, { ttl: 60_000 });

  // Fetch payment history
  const {
    data: payments,
    loading: paymentsLoading,
    refetch: refetchPayments,
  } = useQuery<CitizenPayment[]>("consumer-payments", fetchMyPayments, { ttl: 60_000 });

  const unpaid = (bills ?? []).find((b) =>
    ["unpaid", "partial", "overdue"].includes(b.status),
  );

  const handlePay = async () => {
    if (!unpaid) return;
    setPaying(true);
    setMessage(null);
    try {
      const result = await recordPayment({
        bill_id:        unpaid.id,
        payment_method: method,
        transaction_id: txnId || undefined,
      });
      setPaidBillId(result.bill_id);
      setMessage({
        type: "success",
        text: `Payment of Rs. ${result.amount.toLocaleString()} submitted. Receipt: ${result.receipt_number} — awaiting admin verification.`,
      });
      setTxnId("");
      // Bust caches so bills and payments refresh
      invalidateCache("consumer-bills");
      invalidateCache("consumer-payments");
      invalidateCache("consumer-dashboard");
      refetchBills();
      refetchPayments();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Payment failed. Please try again.";
      setMessage({ type: "error", text: msg });
    } finally {
      setPaying(false);
    }
  };

  const totalPayable = unpaid?.due_amount ?? 0;

  const tabs = [
    { key: "online"  as Tab, label: "Pay Online",      icon: CreditCard },
    { key: "qr"      as Tab, label: "Pay via QR",      icon: QrCode     },
    { key: "history" as Tab, label: "Payment History", icon: Receipt    },
  ];

  const isLoading = billsLoading || paymentsLoading;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Payments</h1>
        <p className="mt-0.5 text-sm text-slate-500">Pay your water bills online or via QR</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Current Bill",
            value: billsLoading ? "…" : unpaid ? `Rs. ${unpaid.total_amount.toLocaleString()}` : "No Bill",
            color: "text-slate-900", bg: "bg-slate-100", icon: Receipt,
          },
          {
            label: "Total Paid Bills",
            value: billsLoading ? "…" : String((bills ?? []).filter((b) => b.status === "paid").length),
            color: "text-emerald-700", bg: "bg-emerald-100", icon: CheckCircle2,
          },
          {
            label: "Amount Due",
            value: billsLoading ? "…" : totalPayable > 0 ? `Rs. ${totalPayable.toLocaleString()}` : "Rs. 0",
            color: totalPayable > 0 ? "text-amber-700" : "text-emerald-700",
            bg:    totalPayable > 0 ? "bg-amber-100"  : "bg-emerald-100",
            icon: totalPayable > 0 ? AlertCircle : CheckCircle2,
          },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-full ${s.bg}`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className={`text-xl font-extrabold leading-tight ${s.color}`}>{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Success / error alert */}
      {message && (
        <div className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${
          message.type === "success" ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"
        }`}>
          {message.type === "success"
            ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            : <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />}
          <p className={`text-sm font-semibold flex-1 ${message.type === "success" ? "text-emerald-800" : "text-rose-800"}`}>
            {message.text}
          </p>
          {paidBillId !== null && message.type === "success" && (
            <Link
              to={`/consumer/bills/${paidBillId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition"
            >
              <Receipt className="h-3.5 w-3.5" /> View Receipt
            </Link>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === t.key
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* ── Pay Online ── */}
      {activeTab === "online" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">Pay Online</h2>
          </div>

          {billsLoading ? (
            <div className="flex items-center justify-center gap-3 py-16">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-sm text-slate-500">Loading bill…</span>
            </div>
          ) : unpaid && unpaid.has_pending_payment ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
                <Clock className="h-7 w-7 text-amber-600" />
              </div>
              <p className="text-sm font-bold text-slate-800">Payment Pending Verification</p>
              <p className="text-xs text-slate-500 max-w-xs">
                Your payment for <span className="font-semibold">{unpaid.bill_number}</span> (Rs. {unpaid.due_amount.toLocaleString()}) has been submitted and is awaiting admin confirmation.
              </p>
              <Link to="/consumer/payments" onClick={() => setActiveTab("history")} className="mt-2 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
                <Receipt className="h-4 w-4" /> View Payment History
              </Link>
            </div>
          ) : unpaid ? (
            <div className="p-5 space-y-5">
              {/* Bill summary */}
              <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-500 mb-1">Bill to Pay</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-blue-800">{unpaid.bill_number}</span>
                  <span className="text-lg font-extrabold text-blue-900">Rs. {unpaid.due_amount.toLocaleString()}</span>
                </div>
                <p className="text-xs text-blue-600 mt-0.5">
                  Period: {unpaid.billing_period_start} — {unpaid.billing_period_end}
                  &nbsp;·&nbsp;{unpaid.consumption} units
                </p>
              </div>

              {/* Payment method selector */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.value}
                      onClick={() => setMethod(m.value)}
                      className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                        method === m.value
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {PROVIDER_LOGOS[m.value] && (
                        <img src={PROVIDER_LOGOS[m.value]} alt={m.label} className="h-6 w-6 object-contain" />
                      )}
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transaction ID */}
              <div className="max-w-xs">
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                  Transaction ID <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
                  placeholder="e.g. ESW-123456"
                  value={txnId}
                  onChange={(e) => setTxnId(e.target.value)}
                />
              </div>

              {/* Submit */}
              <button
                onClick={handlePay}
                disabled={paying}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm disabled:opacity-60"
              >
                {paying ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
                ) : (
                  <><CreditCard className="h-4 w-4" /> Submit Payment</>
                )}
              </button>
              <p className="text-xs text-slate-400">
                Payment will be marked as <span className="font-semibold text-amber-600">Pending</span> until verified by an admin.
              </p>
            </div>
          ) : (
            <div className="p-10 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
              <p className="text-sm font-semibold text-slate-700">No outstanding bills</p>
              <p className="text-xs text-slate-400 mt-1">All your bills are paid.</p>
              <Link to="/consumer/bills" className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
                <Receipt className="h-4 w-4" /> View Bills
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── QR Code ── */}
      {activeTab === "qr" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">Pay via QR Code</h2>
          </div>
          {billsLoading ? (
            <div className="flex items-center justify-center gap-3 py-16">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-sm text-slate-500">Loading…</span>
            </div>
          ) : unpaid ? (
            <div className="flex flex-col items-center gap-4 p-8">
              <p className="text-xs text-slate-500">Scan to pay <strong>Rs. {unpaid.due_amount.toLocaleString()}</strong> for {unpaid.bill_number}</p>
              <QrPanel amount={unpaid.due_amount} size="md" />
            </div>
          ) : (
            <div className="p-10 text-center">
              <Smartphone className="mx-auto mb-3 h-12 w-12 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">No outstanding bills</p>
              <p className="text-xs text-slate-400 mt-1">QR code appears when you have a pending bill.</p>
            </div>
          )}
        </div>
      )}

      {/* ── Payment History ── */}
      {activeTab === "history" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">Payment History</h2>
          </div>

          {paymentsLoading ? (
            <div className="flex items-center justify-center gap-3 py-16">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="text-sm text-slate-500">Loading payments…</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    {["Receipt No", "Bill", "Date", "Amount", "Method", "Status", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(payments ?? []).map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 text-sm transition-colors hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">{p.receipt_number}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">{p.bill_number ?? `#${p.bill_id}`}</span>
                        {p.billing_period && <span className="block text-[10px] text-slate-400">{p.billing_period}</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.payment_date ?? "—"}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">Rs. {p.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 capitalize text-slate-600">{methodLabel(p.payment_method)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          p.payment_status === "completed" || p.payment_status === "verified"
                            ? "bg-emerald-100 text-emerald-700"
                            : p.payment_status === "pending"
                            ? "bg-amber-100 text-amber-700"
                            : p.payment_status === "info_requested"
                            ? "bg-amber-100 text-amber-700"
                            : p.payment_status === "rejected"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {p.payment_status === "completed" || p.payment_status === "verified"
                            ? <CheckCircle2 className="h-3 w-3" />
                            : p.payment_status === "pending"
                            ? <Clock className="h-3 w-3" />
                            : p.payment_status === "info_requested"
                            ? <FileText className="h-3 w-3" />
                            : null}
                          {p.payment_status === "info_requested" ? "Info Required" : p.payment_status}
                        </span>
                        {p.notes && (p.payment_status === "rejected" || p.payment_status === "info_requested") && (
                          <p className={`mt-1 text-[10px] leading-snug max-w-[180px] ${p.payment_status === "rejected" ? "text-rose-600" : "text-amber-700"}`}>
                            {p.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/consumer/bills/${p.bill_id}`}
                            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                          >
                            <Eye className="h-3 w-3" /> View
                          </Link>
                          <Link
                            to={`/consumer/bills/${p.bill_id}`}
                            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                          >
                            <Download className="h-3 w-3" /> PDF
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(payments ?? []).length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                        <Receipt className="mx-auto mb-2 h-8 w-8 text-slate-200" />
                        No payment records yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
