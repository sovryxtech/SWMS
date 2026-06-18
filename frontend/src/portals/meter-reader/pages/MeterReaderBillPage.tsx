import { useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  Printer,
  Download,
  Share2,
  ArrowLeft,
  CreditCard,
  Receipt,
} from "lucide-react";
import {
  UnifiedBillDocument,
  type BillDocumentData,
} from "@/components/shared";
import {
  getConsumerByCode,
  getMeterByConsumerId,
  getBillingInfo,
  calculateBillAmount,
} from "@/mocks/meterReaderStore";
import { getMockReadings, getMockBills } from "@/mocks/mockData";
import { getLocalSetting } from "@/services/settings";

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

export default function MeterReaderBillPage() {
  const { code } = useParams();
  const navigate = useNavigate();

  const consumer = code
    ? getConsumerByCode(decodeURIComponent(code))
    : undefined;
  const meter = consumer ? getMeterByConsumerId(consumer.id) : undefined;
  const billing = consumer ? getBillingInfo(consumer.id) : null;

  const readings = useMemo(() => {
    if (!consumer) return [];
    return getMockReadings()
      .filter((r) => r.consumer_id === consumer.id)
      .sort((a, b) => b.reading_date.localeCompare(a.reading_date));
  }, [consumer]);

  const bills = useMemo(() => {
    if (!consumer) return [];
    return getMockBills()
      .filter((b) => b.consumer_id === consumer.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [consumer]);

  const latestReading = readings[0] ?? null;
  const latestBill = bills[0] ?? null;
  const prevReading =
    billing?.previousReading ?? latestReading?.previous_reading ?? 0;
  const currReading = latestReading?.current_reading ?? 0;
  const consumption = latestReading?.consumption ?? 0;

  const amounts = useMemo(() => {
    if (!consumer || consumption <= 0) return null;
    const base = calculateBillAmount(consumption, consumer.connection_type);
    return {
      ...base,
      previousDue: billing?.outstandingDue ?? 0,
      grandTotal: base.total_amount + (billing?.outstandingDue ?? 0),
    };
  }, [consumer, consumption, billing]);

  if (!consumer) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
        <Receipt className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">Consumer not found.</p>
        <Link
          to="/meter-reader/search"
          className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline"
        >
          ← Back to search
        </Link>
      </div>
    );
  }

  const billPaid = latestBill?.status === "paid";

  const payStatus: BillDocumentData["paymentStatus"] = billPaid
    ? "PAID"
    : latestBill?.status === "overdue"
      ? "OVERDUE"
      : latestBill?.status === "partial"
        ? "PARTIAL"
        : "UNPAID";

  const docData: BillDocumentData = {
    docType: "water_bill",
    officeName: "Water Supply Office",
    municipalityName: consumer.municipality ?? "Sample Municipality",

    billNumber: latestBill?.bill_number,
    billDate: latestBill?.created_at?.slice(0, 10),
    dueDate: latestBill?.due_date,

    consumerId: consumer.consumer_code,
    consumerName: consumer.name,
    address: consumer.address ?? "",
    mobile: consumer.phone ?? "",
    ward: consumer.ward_number ? `Ward ${consumer.ward_number}` : undefined,

    meterNumber: meter?.meter_number ?? "—",
    meterSize: "15mm",

    previousReading: prevReading,
    currentReading: currReading,
    consumedUnits: consumption,
    meterStatus: "NORMAL",

    minimumCharge: (() => {
      const billingDefaults =
        (getLocalSetting("billing.defaults") as any) ?? {};
      return typeof billingDefaults.minimum_charge === "number"
        ? billingDefaults.minimum_charge
        : 50;
    })(),
    consumptionCharge: amounts?.usage_charge ?? 0,
    serviceCharge: amounts?.service_charge ?? 0,
    vatTax: (() => {
      const billingDefaults =
        (getLocalSetting("billing.defaults") as any) ?? {};
      const minCharge =
        typeof billingDefaults.minimum_charge === "number"
          ? billingDefaults.minimum_charge
          : 50;
      const taxesSetting = (getLocalSetting("billing.taxes") as any) ?? {
        percent: 0,
      };
      const taxPercent =
        typeof taxesSetting.percent === "number" ? taxesSetting.percent : 0;
      return amounts
        ? Math.round(
            (amounts.usage_charge + amounts.service_charge + minCharge) *
              (taxPercent / 100),
          )
        : 0;
    })(),
    currentBill: amounts?.total_amount ?? 0,
    previousDue: amounts?.previousDue ?? 0,
    advanceAdjustment: 0,
    totalPayable: amounts?.grandTotal ?? 0,

    paymentStatus: payStatus,
    dueAmount: latestBill?.due_amount ?? amounts?.grandTotal ?? 0,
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
    popup.document.write(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bill</title><style>@page{size:80mm auto;margin:0}*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}</style></head><body>${el.outerHTML}</body></html>`,
    );
    popup.document.close();
    setTimeout(() => {
      popup.focus();
      popup.print();
      popup.close();
    }, 300);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to={
            consumer
              ? `/meter-reader/consumer/${encodeURIComponent(consumer.consumer_code)}`
              : "/meter-reader/search"
          }
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> {consumer.name}
        </Link>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> PDF
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Share2 className="h-4 w-4" /> Share
          </button>
        </div>
      </div>

      {/* preview label */}
      <div className="flex items-center justify-center gap-2 print:hidden">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          80mm Thermal Receipt Preview
        </span>
      </div>

      {/* THE RECEIPT */}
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

      {/* Action buttons */}
      {amounts && !billPaid && (
        <div className="flex justify-center gap-3 print:hidden">
          <button
            onClick={() =>
              navigate(
                `/meter-reader/payments?consumer=${encodeURIComponent(consumer.consumer_code)}`,
              )
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm"
          >
            <CreditCard className="h-4 w-4" /> Collect Payment
          </button>
          <button
            onClick={() => navigate("/meter-reader/search")}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Next Consumer
          </button>
        </div>
      )}

      {billPaid && (
        <div className="flex justify-center gap-3 print:hidden">
          <button
            onClick={() =>
              navigate(
                `/meter-reader/receipt/${encodeURIComponent(consumer.consumer_code)}`,
              )
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm"
          >
            <Receipt className="h-4 w-4" /> View Receipt
          </button>
          <button
            onClick={() => navigate("/meter-reader/search")}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Next Consumer
          </button>
        </div>
      )}
    </div>
  );
}
