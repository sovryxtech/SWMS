import { useState } from "react";
import { Link } from "react-router-dom";
import { getMockBills, getMockPayments, payMockBill } from "@/mocks/mockData";
import {
  CreditCard,
  QrCode,
  Download,
  Share2,
  CheckCircle2,
  Clock,
  Receipt,
  Smartphone,
  AlertCircle,
  Eye,
} from "lucide-react";

const PAYMENT_METHODS = [
  { value: "esewa", label: "eSewa", color: "bg-green-600" },
  { value: "khalti", label: "Khalti", color: "bg-purple-600" },
  { value: "imepay", label: "IME Pay", color: "bg-amber-600" },
  { value: "connectips", label: "Connect IPS", color: "bg-blue-600" },
  { value: "bank_transfer", label: "Bank Transfer", color: "bg-slate-600" },
];

function QRBox({ amount }: { amount: number }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-5">
        {/* Fake QR pattern */}
        <div className="w-36 h-36 grid grid-cols-7 gap-px bg-white rounded-lg overflow-hidden p-2">
          {Array.from({ length: 49 }).map((_, i) => {
            const corners = [0, 1, 5, 6, 7, 13, 14, 35, 41, 42, 43, 47, 48];
            const filled =
              corners.includes(i) ||
              (i % 3 === 1 && i > 13 && i < 35) ||
              (i % 5 === 0 && i > 7);
            return (
              <div
                key={i}
                className={`rounded-sm ${filled ? "bg-slate-900" : "bg-white"}`}
              />
            );
          })}
        </div>
        <div className="mt-3 text-center">
          <div className="flex h-8 w-8 mx-auto items-center justify-center rounded-full bg-sky-600 mb-2">
            <QrCode className="h-4 w-4 text-white" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            Rs. {amount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Scan to pay</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <span className="text-xs text-slate-500 font-medium">Supported:</span>
        {["eSewa", "Khalti", "IME Pay", "Connect IPS"].map((m) => (
          <span
            key={m}
            className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-600"
          >
            {m}
          </span>
        ))}
      </div>
      <div className="flex gap-3">
        <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
          <Download className="h-3.5 w-3.5" /> Download QR
        </button>
        <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
          <Share2 className="h-3.5 w-3.5" /> Share QR
        </button>
      </div>
    </div>
  );
}

export default function ConsumerPaymentsPage() {
  const [refresh, setRefresh] = useState(0);
  void refresh;

  const bills = getMockBills();
  const payments = getMockPayments();
  const unpaid = bills.find((b) => ["unpaid", "partial"].includes(b.status));

  const [activeTab, setActiveTab] = useState<"online" | "qr" | "history">(
    "online",
  );
  const [method, setMethod] = useState("esewa");
  const [txnId, setTxnId] = useState("");
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [paidBillId, setPaidBillId] = useState<number | null>(null);

  const handlePay = () => {
    if (!unpaid) return;
    setPaying(true);
    setTimeout(() => {
      payMockBill(unpaid.id, unpaid.due_amount, method, txnId || undefined);
      setPaidBillId(unpaid.id);
      setMessage({
        type: "success",
        text: "Payment successful! Receipt has been recorded.",
      });
      setPaying(false);
      setRefresh((n) => n + 1);
    }, 800);
  };

  const totalPayable = unpaid?.due_amount ?? 0;
  const tabs = [
    { key: "online", label: "Pay Online", icon: CreditCard },
    { key: "qr", label: "Pay via QR", icon: QrCode },
    { key: "history", label: "Payment History", icon: Receipt },
  ] as const;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Payments</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Pay your water bills online or via QR
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Current Bill",
            value: unpaid
              ? `Rs. ${unpaid.total_amount.toLocaleString()}`
              : "No Bill",
            color: "text-slate-900",
            bg: "bg-slate-100",
            icon: Receipt,
          },
          {
            label: "Previous Due",
            value:
              totalPayable > 0
                ? `Rs. ${totalPayable.toLocaleString()}`
                : "Rs. 0",
            color: "text-amber-700",
            bg: "bg-amber-100",
            icon: AlertCircle,
          },
          {
            label: "Total Payable",
            value:
              totalPayable > 0
                ? `Rs. ${totalPayable.toLocaleString()}`
                : "Rs. 0",
            color: "text-sky-700",
            bg: "bg-sky-100",
            icon: CreditCard,
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full ${s.bg}`}
              >
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-slate-500">{s.label}</p>
                <p
                  className={`text-xl font-extrabold leading-tight ${s.color}`}
                >
                  {s.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alert */}
      {message && (
        <div
          className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50"
              : "border-rose-200 bg-rose-50"
          }`}
        >
          <CheckCircle2
            className={`h-5 w-5 shrink-0 ${message.type === "success" ? "text-emerald-600" : "text-rose-600"}`}
          />
          <p
            className={`text-sm font-semibold ${message.type === "success" ? "text-emerald-800" : "text-rose-800"}`}
          >
            {message.text}
          </p>
          {paidBillId !== null && (
            <Link
              to={`/consumer/bills/${paidBillId}`}
              className="ml-4 inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition"
            >
              <Receipt className="h-4 w-4" /> View Receipt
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
                ? "bg-sky-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <t.icon className="h-4 w-4" />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "online" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-800">Pay Online</h2>
          </div>
          {unpaid ? (
            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-sky-50 border border-sky-100 px-4 py-3 text-sm">
                <p className="font-semibold text-sky-800">
                  Bill: <span className="font-mono">{unpaid.bill_number}</span>
                </p>
                <p className="text-sky-700 mt-0.5">
                  Amount Due:{" "}
                  <strong>Rs. {unpaid.due_amount.toLocaleString()}</strong>
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.value}
                      onClick={() => setMethod(m.value)}
                      className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                        method === m.value
                          ? "border-sky-500 bg-sky-50 text-sky-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-w-xs">
                <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                  Transaction ID{" "}
                  <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 transition"
                  placeholder="e.g. ESW-123456"
                  value={txnId}
                  onChange={(e) => setTxnId(e.target.value)}
                />
              </div>

              <button
                onClick={handlePay}
                disabled={paying}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm disabled:opacity-60"
              >
                {paying ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" /> Processing…
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" /> Confirm Payment (Demo)
                  </>
                )}
              </button>
              <p className="text-xs text-slate-400">
                Simulated payment — no real charge. Data saved locally.
              </p>
            </div>
          ) : (
            <div className="p-8 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
              <p className="text-sm font-semibold text-slate-700">
                No outstanding bills!
              </p>
              <p className="text-xs text-slate-400 mt-1">
                All your bills are paid.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "qr" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-800">
              Pay via QR Code
            </h2>
          </div>
          {unpaid ? (
            <div className="p-6 flex flex-col items-center">
              <div className="mb-4 text-center">
                <p className="text-xs text-slate-500">
                  Scan the QR code below to pay your water bill instantly
                </p>
              </div>
              <QRBox amount={unpaid.due_amount} />
            </div>
          ) : (
            <div className="p-8 text-center">
              <Smartphone className="mx-auto mb-3 h-12 w-12 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">
                No outstanding bills!
              </p>
              <p className="text-xs text-slate-400 mt-1">
                QR code will appear when you have a pending bill.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">
              Payment History
            </h2>
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-135">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {[
                    "Receipt No",
                    "Date",
                    "Amount",
                    "Method",
                    "Status",
                    "Actions",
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
                {payments.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-100 hover:bg-slate-50/60 text-sm"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-sky-700">
                      {p.receipt_number}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.payment_date}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      Rs. {p.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {p.payment_method.replace("_", " ")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          p.payment_status === "completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" /> {p.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/consumer/bills/${p.bill_id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 transition"
                        >
                          <Eye className="h-3 w-3" /> View
                        </Link>
                        <Link
                          to={`/consumer/bills/${p.bill_id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                        >
                          <Download className="h-3 w-3" /> PDF
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-sm text-slate-400"
                    >
                      <Receipt className="mx-auto mb-2 h-8 w-8 text-slate-200" />
                      No payments yet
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
