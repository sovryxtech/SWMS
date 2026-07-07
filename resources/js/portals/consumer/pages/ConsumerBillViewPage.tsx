import { useParams, Link, useNavigate } from "react-router-dom";
import { Printer, Download, Share2, ArrowLeft, CreditCard, Loader2, AlertTriangle } from "lucide-react";
import {
  UnifiedBillDocument,
  type BillDocumentData,
} from "@/components/shared";
import { MOCK_CONSUMER } from "@/mocks/mockData";
import QrPanel from "@/components/payments/QrPanel";
import { getLocalSetting } from "@/services/settings";
import { useQuery } from "@/hooks";
import { fetchMyBill, type CitizenBill } from "../services/consumerApi";
import { useAppSelector } from "@/hooks";
import { useT } from "@/i18n";

const METER_NUMBER = "MTR-00852";
const METER_SIZE = "15mm";
const OFFICE_NAME = "Water Supply Office";

function fmtDate(d?: string | null): string {
  if (!d) return "—";
  try {
    const date = new Date(d);
    const m = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return `${String(date.getDate()).padStart(2, "0")}-${m[date.getMonth()]}-${date.getFullYear()}`;
  } catch {
    return d;
  }
}

function fmtTime(d?: string | null): string {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export default function ConsumerBillViewPage() {
  const t = useT() as any;
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);

  const { data: bill, loading, error } = useQuery<CitizenBill>(
    `consumer-bill-${id}`,
    () => fetchMyBill(Number(id)),
    { ttl: 60_000, enabled: !!id },
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">{t("loading")}</span>
      </div>
    );
  }

  if (error || !bill) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="text-sm text-slate-500">{t("billNotFound")}</p>
        <Link to="/consumer/bills" className="text-sm font-semibold text-blue-600 hover:underline">
          ← {t("backToBills")}
        </Link>
      </div>
    );
  }

  const isPaid = bill.status === "paid";

  // Read tax percent and billing defaults from local settings (fallbacks applied)
  const billingDefaults = (getLocalSetting("billing.defaults") as any) ?? {};
  const minCharge =
    typeof billingDefaults.minimum_charge === "number"
      ? billingDefaults.minimum_charge
      : 50;

  // Use tax_amount from the API if present, otherwise fall back to settings
  const vatAmt = bill.tax_amount > 0
    ? bill.tax_amount
    : (() => {
        const taxesSetting = (getLocalSetting("billing.taxes") as any) ?? { percent: 0 };
        const taxPercent = typeof taxesSetting.percent === "number" ? taxesSetting.percent : 0;
        return Math.round((bill.usage_charge + bill.service_charge + minCharge) * (taxPercent / 100));
      })();

  /* Determine doc type */
  const docType = isPaid ? "payment_receipt" : "water_bill";

  // Consumer info: use authenticated user's name as a fallback
  const consumerName = user?.name ?? MOCK_CONSUMER.name;

  const docData: BillDocumentData = {
    docType,
    officeName: OFFICE_NAME,
    municipalityName: "Municipality",

    billNumber: bill.bill_number,
    receiptNumber: isPaid ? `RCT-${bill.id}` : undefined,

    billDate: bill.created_at?.slice(0, 10),
    dueDate: bill.due_date,
    receiptDate: isPaid ? bill.paid_at?.slice(0, 10) ?? undefined : undefined,
    receiptTime: fmtTime(bill.paid_at),

    consumerId: "—",
    consumerName,
    address: "",
    mobile: user?.phone ?? "",
    ward: undefined,

    meterNumber: METER_NUMBER,
    meterSize: METER_SIZE,

    previousReading: bill.previous_reading,
    currentReading: bill.current_reading,
    consumedUnits: bill.consumption,
    meterStatus: "NORMAL",

    minimumCharge: minCharge,
    consumptionCharge: bill.usage_charge,
    serviceCharge: bill.service_charge,
    vatTax: vatAmt,
    currentBill: bill.total_amount,
    previousDue: 0,
    advanceAdjustment: 0,
    totalPayable: bill.total_amount,

    paymentStatus: isPaid
      ? "PAID"
      : bill.status === "overdue"
        ? "OVERDUE"
        : bill.status === "partial"
          ? "PARTIAL"
          : "UNPAID",

    paymentMethod: bill.payment_method ?? undefined,
    amountPaid: bill.paid_amount > 0 ? bill.paid_amount : undefined,
    dueAmount: bill.due_amount,
    advanceAmount: 0,
    collectedBy: "Consumer (Online)",
    transactionId: undefined,
    collectionDate: fmtDate(bill.paid_at),
    collectionTime: fmtTime(bill.paid_at),
  };

  const handlePrint = () => {
    const el =
      document.getElementById("bill-print") ??
      document.getElementById("receipt-print");
    if (!el) {
      window.print();
      return;
    }

    const popup = window.open("", "_blank", "width=420,height=800");
    if (!popup) {
      window.print();
      return;
    }

    popup.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt</title>
  <style>
    @page { size: 80mm auto; margin: 0; }
    * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { height: 100%; display: flex; justify-content: center; align-items: flex-start; margin: 0; padding: 20px; background: #f5f5f5; }
    body { width: 100%; max-width: 100%; }
    body > * { width: 80mm !important; max-width: 80mm !important; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    @media print { html, body { background: #fff; padding: 0; } body > * { box-shadow: none; } }
  </style>
</head>
<body>${el.outerHTML}</body>
</html>`);
    popup.document.close();
    setTimeout(() => {
      popup.focus();
      popup.print();
      popup.close();
    }, 300);
  };

  return (
    <div className="space-y-5">
      {/* ── Screen-only: action bar ── */}
      <div className="flex items-center justify-between print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:text-sky-700"
        >
          <ArrowLeft className="h-4 w-4" /> {t("back")}
        </button>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Printer className="h-4 w-4" /> {t("print")}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="h-4 w-4" /> {t("pdf") || 'PDF'}
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
            <Share2 className="h-4 w-4" /> {t("share")}
          </button>
        </div>
      </div>

      {/* ── Thermal receipt preview label (screen only) ── */}
      <div className="flex items-center justify-center gap-2 print:hidden">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          {t("thermalReceiptPreview")}
        </span>
      </div>

      {/* ── THE RECEIPT — only this element is printed ── */}
      <div className="flex justify-center">
        <div
          id="bill-print"
          style={{
            boxShadow:
              "0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.08)",
          }}
        >
          <UnifiedBillDocument
            data={docData}
            id="unified-bill"
            paperWidth="80mm"
          />
        </div>
      </div>

      {/* ── Screen-only: bottom action buttons ── */}
      <div className="flex justify-center print:hidden">
        {!isPaid ? (
          <div className="flex items-center gap-4">
            <div>
              <QrPanel amount={bill.due_amount} size="md" />
            </div>
            <div className="flex gap-3">
              <Link
                to="/consumer/payments"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm"
              >
                <CreditCard className="h-4 w-4" /> {t("payNow")}
              </Link>
              <Link
                to="/consumer/bills"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                ← {t("backToBills")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm"
            >
              <Download className="h-4 w-4" /> {t("downloadReceipt")}
            </button>
            <Link
              to="/consumer/bills"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              ← {t("backToBills")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
