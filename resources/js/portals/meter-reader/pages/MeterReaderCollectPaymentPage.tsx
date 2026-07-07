import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  User,
  CheckCircle2,
  AlertTriangle,
  Printer,
} from "lucide-react";
import { formatDisplayDate, formatDisplayTime } from "../utils/thermalPrint";
import {
  UnifiedBillDocument,
  type BillDocumentData,
} from "@/components/shared";
import type { Consumer, Bill } from "@/types";
import { searchConsumers, fetchConsumerBills } from "@/modules/payments/services/paymentService";
import { processPayment } from "@/modules/payments/services/paymentService";

type PayMethod =
  | "Cash"
  | "eSewa"
  | "Khalti"
  | "Fonepay"
  | "Bank Transfer"
  | "Cheque";

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.position = 'static';
  clone.style.left = '';
  clone.style.top = '';
  const w = window.open("", "_blank", "width=420,height=800");
  if (!w) return;
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt</title>' +
      '<style>' +
      '@page { size: 80mm auto; margin: 0; }' +
      '* { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
      'html, body { height: 100%; display: flex; justify-content: center; align-items: flex-start; margin: 0; padding: 20px; background: #f5f5f5; }' +
      'body { width: 100%; max-width: 100%; }' +
      'body > * { width: 80mm !important; max-width: 80mm !important; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }' +
      '@media print { html, body { background: #fff; padding: 0; } body > * { box-shadow: none; } }' +
      '</style></head>' +
      `<body>${clone.outerHTML}</body></html>`,
  );
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
    w.close();
  }, 400);
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
        {icon}
        <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
          {title}
        </span>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export default function MeterReaderCollectPaymentPage() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [consumer, setConsumer] = useState<Consumer | null>(null);
  const [latestBill, setLatestBill] = useState<Bill | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!code) { setLoadingData(false); return }
    const decoded = decodeURIComponent(code);
    searchConsumers(decoded)
      .then((list) => {
        const found = list.find(
          (c) => c.consumer_code.toLowerCase() === decoded.toLowerCase()
        );
        if (found) {
          setConsumer(found);
          return fetchConsumerBills(found.id);
        }
        return [];
      })
      .then((bills) => {
        const unpaid = bills
          .filter((b) => b.status !== "paid")
          .sort((a, b) => b.created_at.localeCompare(a.created_at));
        setLatestBill(unpaid[0] ?? null);
      })
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, [code]);

  const meterNumber = consumer?.meters?.[0]?.meter_number ?? null;
  const currentBill = latestBill?.total_amount ?? 0;
  const penalty = latestBill?.penalty ?? 0;
  const previousDue = latestBill?.due_amount ? latestBill.due_amount - currentBill : 0;
  const advanceBalance = 0;
  const totalPayable = currentBill + Math.max(0, previousDue);

  const [amountStr, setAmountStr] = useState(String(totalPayable));
  const [method, setMethod] = useState<PayMethod>("Cash");
  const [txnId, setTxnId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [receiptNo, setReceiptNo] = useState("");
  const [receiptDocData, setReceiptDocData] = useState<BillDocumentData | null>(null);

  const amountPaid = Number(amountStr) || 0;
  const remaining = Math.max(0, totalPayable - amountPaid);
  const advance = Math.max(0, amountPaid - totalPayable);
  const isPaid = amountPaid >= totalPayable && amountPaid > 0;
  const isPartial = amountPaid > 0 && amountPaid < totalPayable;

  const handleSave = async () => {
    setError(null);
    if (!latestBill) {
      setError("No pending bill found");
      return;
    }
    if (amountPaid <= 0) {
      setError("Enter a valid payment amount");
      return;
    }

    setSaving(true);
    try {
      const payment = await processPayment({
        bill_id: latestBill.id,
        amount: amountPaid,
        payment_method: method.toLowerCase().replace(/\s+/g, "_"),
        transaction_id: txnId || undefined,
      });
      setReceiptNo(payment.receipt_number);

      const now = new Date().toISOString();
      const docData: BillDocumentData = {
        docType: "payment_receipt",
        officeName: "Water Supply Office",
        municipalityName: consumer?.municipality ?? "Sample Municipality",
        receiptNumber: payment.receipt_number,
        billNumber: latestBill.bill_number,
        receiptDate: now.slice(0, 10),
        receiptTime: new Date(now).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        consumerId: consumer?.consumer_code ?? "",
        consumerName: consumer?.name ?? "",
        address: consumer?.address ?? "",
        mobile: consumer?.phone ?? "",
        ward: consumer?.ward_number ? `Ward ${consumer.ward_number}` : undefined,
        meterNumber: meterNumber ?? "—",
        meterSize: "15mm",
        currentBill,
        penalty,
        previousDue: Math.max(0, previousDue),
        advanceAdjustment: 0,
        totalPayable,
        paymentStatus: isPaid ? "PAID" : "PARTIAL",
        paymentMethod: method,
        amountPaid,
        dueAmount: remaining,
        advanceAmount: advance,
        collectedBy: "Meter Reader",
        transactionId: txnId || `TXN-${Date.now().toString(36).toUpperCase()}`,
        collectionDate: formatDisplayDate(now),
        collectionTime: formatDisplayTime(now),
      };
      setReceiptDocData(docData);
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? err?.message ?? "Payment failed");
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        <p className="text-sm text-slate-500">Looking up consumer...</p>
      </div>
    );
  }

  if (!consumer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
        <User className="mb-3 h-12 w-12 text-slate-300" />
        <p className="text-sm font-semibold text-slate-500">
          Consumer not found.
        </p>
        <Link
          to="/meter-reader/payments"
          className="mt-3 text-sm font-bold text-blue-600 hover:underline"
        >
          ← Back to Payments
        </Link>
      </div>
    );
  }

  if (success && receiptDocData) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/meter-reader/payments")}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-sm"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Payment Receipt
              </h1>
              <p className="text-xs text-slate-400">
                {consumer.name} · {receiptNo}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => popupPrint("receipt-print")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
            >
              <Printer className="h-4 w-4" /> Print
            </button>
            <button
              onClick={() => navigate("/meter-reader/payments")}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition"
            >
              Next →
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center print:hidden">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            80mm Thermal Receipt Preview
          </span>
        </div>

        <div className="flex justify-center">
          <div
            id="receipt-print"
            style={{
              boxShadow:
                "0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.08)",
            }}
          >
            <UnifiedBillDocument
              data={receiptDocData}
              id="unified-receipt"
              paperWidth="80mm"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/meter-reader/payments")}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-sm"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Collect Payment
          </h1>
          <p className="text-xs text-slate-400">
            {consumer.name} · {consumer.consumer_code}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <Section
        title="Consumer Information"
        icon={<User className="h-3.5 w-3.5 text-blue-600" />}
      >
        <div className="space-y-2 text-sm">
          {[
            ["Consumer Name", consumer.name],
            ["Consumer ID", consumer.consumer_code],
            ["Meter No", meterNumber ?? "—"],
            ["Mobile No", consumer.phone ?? "—"],
            ["Address", consumer.address ?? "—"],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between">
              <span className="text-slate-500">{l}</span>
              <span className="font-semibold text-slate-800 text-right">
                {v}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bill Details">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Current Bill</span>
            <span className="font-semibold">
              Rs. {currentBill.toLocaleString()}.00
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Previous Due</span>
            <span className="font-semibold">
              Rs. {Math.max(0, previousDue).toLocaleString()}.00
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Advance Balance</span>
            <span className="font-semibold">
              Rs. {advanceBalance.toLocaleString()}.00
            </span>
          </div>
          <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base">
            <span>TOTAL PAYABLE</span>
            <span className="text-red-600">
              Rs. {totalPayable.toLocaleString()}.00
            </span>
          </div>
        </div>
      </Section>

      <Section
        title="Payment Amount"
        icon={<CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />}
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">
              Amount Received
            </label>
            <input
              type="number"
              inputMode="numeric"
              autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-bold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              placeholder="Rs. 0.00"
              value={amountStr}
              onChange={(e) => {
                setAmountStr(e.target.value);
                setError(null);
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[totalPayable, 500, 1000, 2000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAmountStr(String(v))}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  amountPaid === v
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {v === totalPayable ? "Full Amount" : v.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Payment Method">
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              "Cash",
              "eSewa",
              "Khalti",
              "Fonepay",
              "Bank Transfer",
              "Cheque",
            ] as const
          ).map((m) => (
            <label
              key={m}
              className={`flex items-center gap-2 rounded-xl border cursor-pointer px-3 py-2.5 text-sm font-semibold transition ${
                method === m
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              <input
                type="radio"
                name="payMethod"
                value={m}
                checked={method === m}
                onChange={() => setMethod(m)}
                className="sr-only"
              />
              <span
                className={`h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                  method === m ? "border-blue-500" : "border-slate-300"
                }`}
              >
                {method === m && (
                  <span className="h-2 w-2 rounded-full bg-blue-500 block" />
                )}
              </span>
              {m}
            </label>
          ))}
        </div>
        {method !== "Cash" && (
          <div className="mt-4">
            <label className="text-xs font-semibold text-slate-500 block mb-1.5">
              Transaction ID
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
              placeholder={`Enter ${method} transaction ID`}
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
            />
          </div>
        )}
      </Section>

      <Section title="Auto Calculation">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Total Payable</span>
            <span className="font-semibold">
              Rs. {totalPayable.toLocaleString()}.00
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Amount Paid</span>
            <span className="font-semibold">
              Rs. {amountPaid.toLocaleString()}.00
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Remaining Due</span>
            <span className="font-semibold">
              Rs. {remaining.toLocaleString()}.00
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Advance Amount</span>
            <span className="font-semibold">
              Rs. {advance.toLocaleString()}.00
            </span>
          </div>
          <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base">
            <span>Payment Status</span>
            <span
              className={
                isPaid
                  ? "text-blue-600"
                  : isPartial
                    ? "text-amber-600"
                    : "text-slate-400"
              }
            >
              {isPaid ? "PAID" : isPartial ? "PARTIAL" : "—"}
            </span>
          </div>
        </div>
      </Section>

      <div className="flex gap-3 pb-6">
        <button
          onClick={() => navigate("/meter-reader/payments")}
          className="flex-1 rounded-xl border border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving || amountPaid <= 0}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-blue-600 bg-white py-4 text-sm font-bold text-blue-700 hover:bg-blue-50 transition disabled:opacity-50 shadow-sm"
        >
          {saving && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          )}
          Save Payment
        </button>
        <button
          onClick={handleSave}
          disabled={saving || amountPaid <= 0}
          className="flex flex-[1.5] items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50 shadow-sm"
        >
          <Printer className="h-4 w-4" />
          Save &amp; Print Receipt
        </button>
      </div>
    </div>
  );
}
