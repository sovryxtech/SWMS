import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useT } from "@/i18n";
import { ArrowLeft, User, Printer } from "lucide-react";
import {
  UnifiedBillDocument,
  type BillDocumentData,
} from "@/components/shared/UnifiedBillDocument";

// ── Types ─────────────────────────────────────────────────────────────────────

interface ConsumerInfo {
  consumer_name: string;
  consumer_id: string;
  meter_no: string;
  meter_size: string;
  mobile: string;
  address: string;
  ward: string;
  current_bill: number;
  previous_due: number;
  advance_balance: number;
  bill_number: string;
}

type PaymentMethod =
  | "Cash"
  | "eSewa"
  | "Khalti"
  | "Bank Transfer"
  | "Card"
  | "Other";

// ── Mock consumer lookup ──────────────────────────────────────────────────────

const mockConsumerData: Record<string, ConsumerInfo> = {
  "1": {
    consumer_name: "Ram Bahadur Thapa",
    consumer_id: "CNS-DEMO001",
    meter_no: "MTR-2024-0001",
    meter_size: "15mm",
    mobile: "9841234567",
    address: "Ward 3, Main Road",
    ward: "Ward 3",
    current_bill: 850,
    previous_due: 0,
    advance_balance: 0,
    bill_number: "BILL-2081-0456",
  },
  "2": {
    consumer_name: "Sita Devi Sharma",
    consumer_id: "CNS-DEMO002",
    meter_no: "MTR-2023-0042",
    meter_size: "15mm",
    mobile: "9812345678",
    address: "Ward 2, Lakeside Road",
    ward: "Ward 2",
    current_bill: 1250,
    previous_due: 0,
    advance_balance: 0,
    bill_number: "BILL-2081-0501",
  },
  "3": {
    consumer_name: "Krishna General Store",
    consumer_id: "CNS-WARD4-108",
    meter_no: "MTR-2022-0118",
    meter_size: "20mm",
    mobile: "9851023456",
    address: "Ward 4, Market Chowk",
    ward: "Ward 4",
    current_bill: 3350,
    previous_due: 0,
    advance_balance: 0,
    bill_number: "BILL-2081-0601",
  },
};

const QUICK_AMOUNTS = [500, 1000, 2000];
const PAYMENT_METHODS: PaymentMethod[] = [
  "Cash",
  "eSewa",
  "Khalti",
  "Bank Transfer",
  "Card",
  "Other",
];

// ── Receipt popup print helper ────────────────────────────────────────────────

function popupPrint(elementId: string) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.position = 'static';
  clone.style.left = '';
  clone.style.top = '';
  const w = window.open("", "_blank", "width=440,height=820");
  if (!w) return;
  w.document.write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Payment Receipt</title>' +
      "<style>" +
      "@page { size: 80mm auto; margin: 0; }" +
      "* { margin:0; padding:0; box-sizing:border-box; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }" +
      "html,body { background:#f5f5f5; display:flex; justify-content:center; padding:20px; }" +
      "body > * { background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.12); }" +
      "@media print { html,body { background:#fff; padding:0; } body > * { box-shadow:none; } }" +
      "</style></head>" +
      `<body>${clone.outerHTML}</body></html>`,
  );
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
    w.close();
  }, 400);
}

// ── Receipt Preview Screen ────────────────────────────────────────────────────

function ReceiptScreen({
  consumer,
  receiptData,
  onBack,
  onNext,
}: {
  consumer: ConsumerInfo;
  receiptData: BillDocumentData;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Payment Receipt
            </h1>
            <p className="text-xs text-slate-400">
              {consumer.consumer_name} · {receiptData.receiptNumber}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => popupPrint("admin-receipt-doc")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Preview label */}
      <div className="text-center">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          80mm Thermal Receipt Preview
        </span>
      </div>

      {/* Thermal receipt centered */}
      <div className="flex justify-center">
        <div
          style={{
            boxShadow:
              "0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)",
            background: "#fff",
          }}
        >
          <UnifiedBillDocument
            data={receiptData}
            id="admin-receipt-doc"
            paperWidth="80mm"
          />
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function CollectPaymentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const t = useT();

  const consumer = mockConsumerData[id ?? "1"] ?? mockConsumerData["1"];
  const totalPayable =
    consumer.current_bill + consumer.previous_due - consumer.advance_balance;

  const [amountReceived, setAmountReceived] = useState<string>(
    String(totalPayable),
  );
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [txnId, setTxnId] = useState<string>("");
  const [receiptData, setReceiptData] = useState<BillDocumentData | null>(null);

  const isOnlineMethod = method !== "Cash";

  useEffect(() => {
    const t = setTimeout(() => {
      setAmountReceived((prev) =>
        prev === String(totalPayable) ? prev : String(totalPayable),
      );
      setReceiptData(null);
      setTxnId("");
    }, 0);
    return () => clearTimeout(t);
  }, [id, totalPayable]);

  const paid = parseFloat(amountReceived) || 0;
  const remaining = Math.max(totalPayable - paid, 0);
  const advance = paid > totalPayable ? paid - totalPayable : 0;
  const paymentStatus =
    paid === 0 ? "UNPAID" : paid >= totalPayable ? "PAID" : "PARTIAL";

  const statusColor =
    paymentStatus === "PAID"
      ? "text-blue-600"
      : paymentStatus === "PARTIAL"
        ? "text-amber-600"
        : "text-red-600";

  const buildReceiptData = (): BillDocumentData => {
    const now = new Date();
    const receiptNo = `RCT-${Date.now().toString(36).toUpperCase().slice(-10)}`;
    return {
      docType: "payment_receipt",
      officeName: "Water Supply Office",
      municipalityName: "Sample Municipality",
      receiptNumber: receiptNo,
      billNumber: consumer.bill_number,
      receiptDate: now.toISOString().slice(0, 10),
      receiptTime: now
        .toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .toLowerCase(),
      consumerId: consumer.consumer_id,
      consumerName: consumer.consumer_name,
      address: consumer.address,
      mobile: consumer.mobile,
      ward: consumer.ward,
      meterNumber: consumer.meter_no,
      meterSize: consumer.meter_size,
      currentBill: consumer.current_bill,
      penalty: 0,
      previousDue: consumer.previous_due,
      advanceAdjustment: consumer.advance_balance,
      totalPayable,
      paymentStatus: paymentStatus as "PAID" | "PARTIAL" | "UNPAID",
      paymentMethod: method,
      amountPaid: paid,
      dueAmount: remaining,
      advanceAmount: advance,
      collectedBy: "Admin",
      transactionId:
        txnId.trim() ||
        `TXN-${Date.now().toString(36).toUpperCase().slice(-8)}`,
      collectionDate: now
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        .replace(/ /g, "-"),
      collectionTime: now
        .toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .toUpperCase(),
    };
  };

  const handleSave = () => {
    // Build receipt and show preview screen (no auto-print)
    setReceiptData(buildReceiptData());
  };

  const handleSavePrint = () => {
    // Build receipt, show preview, then auto-trigger print
    const data = buildReceiptData();
    setReceiptData(data);
    // Print fires after the receipt DOM renders
    setTimeout(() => popupPrint("admin-receipt-doc"), 300);
  };

  // ── Receipt preview screen ──
  if (receiptData) {
    return (
      <ReceiptScreen
        consumer={consumer}
        receiptData={receiptData}
        onBack={() => setReceiptData(null)}
        onNext={() => navigate("/payments")}
      />
    );
  }

  // ── Payment form ──
  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-10">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/payments")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Collect Payment</h1>
          <p className="text-xs text-slate-400">
            {consumer.consumer_name} · {consumer.consumer_id}
          </p>
        </div>
      </div>

      {/* Consumer Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <User className="h-3.5 w-3.5 text-slate-400" />
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Consumer Information
          </h2>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {[
            { label: "Consumer Name", value: consumer.consumer_name },
            { label: "Consumer ID", value: consumer.consumer_id },
            { label: "Meter No", value: consumer.meter_no },
            { label: "Mobile No", value: consumer.mobile },
            { label: "Address", value: consumer.address },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-3">
              <span className="text-sm text-slate-500">{label}</span>
              <span className="text-sm font-semibold text-slate-800">
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bill Details */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Bill Details
          </h2>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {[
            { label: "Current Bill", value: consumer.current_bill },
            { label: "Previous Due", value: consumer.previous_due },
            { label: "Advance Balance", value: consumer.advance_balance },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-3">
              <span className="text-sm text-slate-500">{label}</span>
              <span className="text-sm font-semibold text-slate-700">
                Rs. {value.toFixed(2)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between py-4">
            <span className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
              Total Payable
            </span>
            <span className="text-base font-extrabold text-blue-600">
              Rs. {totalPayable.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Payment Amount */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-blue-500">
            <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          </div>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Payment Amount
          </h2>
        </div>
        <div className="px-5 py-4 space-y-3">
          <label className="block text-xs font-medium text-slate-600">
            Amount Received
          </label>
          <input
            type="number"
            min={0}
            value={amountReceived}
            onChange={(e) => setAmountReceived(e.target.value)}
            className="h-14 w-full rounded-xl border border-slate-200 bg-white px-4 text-2xl font-bold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAmountReceived(String(totalPayable))}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                parseFloat(amountReceived) === totalPayable
                  ? "border-blue-500 bg-white text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-400"
              }`}
            >
              Full Amount
            </button>
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmountReceived(String(amt))}
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {amt.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Payment Method
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-3 px-5 py-4">
          {PAYMENT_METHODS.map((m) => {
            const active = method === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMethod(m);
                  setTxnId("");
                }}
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${active ? "border-blue-500" : "border-slate-300"}`}
                >
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                  )}
                </span>
                {m}
              </button>
            );
          })}
        </div>

        {/* Transaction ID — shown only for online methods */}
        {isOnlineMethod && (
          <div className="border-t border-slate-100 px-5 py-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Transaction ID
              <span className="ml-1 text-xs font-normal text-slate-400">
                (required for {method})
              </span>
            </label>
            <input
              type="text"
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              placeholder={`e.g. ${method === "eSewa" ? "ESW-123456" : method === "Khalti" ? "KHT-789012" : method === "Card" ? "CARD-001234" : "TXN-001234"}`}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400"
            />
          </div>
        )}
      </div>

      {/* Auto Calculation */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Auto Calculation
          </h2>
        </div>
        <div className="divide-y divide-slate-50 px-5">
          {[
            {
              label: "Total Payable",
              value: `Rs. ${totalPayable.toFixed(2)}`,
              color: "text-slate-700",
            },
            {
              label: "Amount Paid",
              value: `Rs. ${paid.toFixed(2)}`,
              color: "text-slate-700",
            },
            {
              label: "Remaining Due",
              value: `Rs. ${remaining.toFixed(2)}`,
              color: remaining > 0 ? "text-amber-600" : "text-slate-700",
            },
            {
              label: "Advance Amount",
              value: `Rs. ${advance.toFixed(2)}`,
              color: "text-slate-700",
            },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between py-3">
              <span
                className={`text-sm ${label === "Remaining Due" && remaining > 0 ? "font-semibold text-amber-600" : "text-slate-500"}`}
              >
                {label}
              </span>
              <span className={`text-sm font-semibold ${color}`}>{value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-4">
            <span className="text-sm font-bold text-slate-800">
              Payment Status
            </span>
            <span
              className={`text-base font-extrabold tracking-wide ${statusColor}`}
            >
              {paymentStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/payments")}
          className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={paid === 0}
          className="flex-1 rounded-xl border border-blue-600 bg-white py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
        >
          Save Payment
        </button>
        <button
          type="button"
          onClick={handleSavePrint}
          disabled={paid === 0}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          Save &amp; Print Receipt
        </button>
      </div>
    </div>
  );
}
