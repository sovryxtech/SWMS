import { useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Printer,
  Download,
  Share2,
  ArrowLeft,
  CheckCircle2,
  Bluetooth,
} from "lucide-react";
import {
  UnifiedBillDocument,
  type BillDocumentData,
} from "@/components/shared";
import { useT } from "@/i18n";
import {
  getConsumerByCode,
  getMeterByConsumerId,
  getBillingInfo,
  getPreviousReadingValue,
} from "@/mocks/meterReaderStore";
import {
  getMockBills,
  getMockPayments,
  getMockReadings,
} from "@/mocks/mockData";
import {
  buildReceiptData,
  printBluetooth,
  formatDisplayDate,
  formatDisplayTime,
} from "../utils/thermalPrint";

const MIN_CHARGE = 50;

export default function MeterReaderReceiptPage() {
  const t = useT() as any;
  const { code } = useParams();
  const navigate = useNavigate();
  const [btPrinting, setBtPrinting] = useState(false);
  const [btError, setBtError] = useState<string | null>(null);

  const consumer = code
    ? getConsumerByCode(decodeURIComponent(code))
    : undefined;

  const bills = consumer
    ? getMockBills()
        .filter((b) => b.consumer_id === consumer.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
    : [];
  const payments = getMockPayments();
  const lastPaidBill = bills.find((b) => b.status === "paid");
  const lastPayment = lastPaidBill
    ? payments.find((p) => p.bill_id === lastPaidBill.id)
    : null;
  const meter = consumer ? getMeterByConsumerId(consumer.id) : undefined;
  const billing = consumer ? getBillingInfo(consumer.id) : null;
  const readings = consumer
    ? getMockReadings()
        .filter((r) => r.consumer_id === consumer.id)
        .sort((a, b) => b.reading_date.localeCompare(a.reading_date))
    : [];
  const latestReading = readings[0] ?? null;

  const vatAmt = useMemo(() => {
    if (!lastPaidBill) return 0;
    return Math.round(
      (lastPaidBill.usage_charge + lastPaidBill.service_charge + MIN_CHARGE) *
        0.05,
    );
  }, [lastPaidBill]);

  // Build BillDocumentData for reading+payment receipt
  const docData: BillDocumentData | null = useMemo(() => {
    if (!consumer || !lastPaidBill || !lastPayment) return null;
    const prevReading = getPreviousReadingValue(consumer.id);
    const payDate =
      lastPayment.payment_date ||
      lastPaidBill.paid_at ||
      new Date().toISOString();
    const amountPaid = lastPayment.amount;
    const dueAmount = Math.max(0, lastPaidBill.total_amount - amountPaid);
    const advanceAmount = Math.max(0, amountPaid - lastPaidBill.total_amount);

    return {
      docType: "reading_payment_receipt",
      officeName: "Water Supply Office",
      municipalityName: consumer.municipality ?? "Sample Municipality",

      receiptNumber: lastPayment.receipt_number,
      billNumber: lastPaidBill.bill_number,
      receiptDate: payDate.slice(0, 10),
      receiptTime: formatDisplayTime(payDate),

      consumerId: consumer.consumer_code,
      consumerName: consumer.name,
      address: consumer.address ?? "",
      mobile: consumer.phone ?? "",
      ward: consumer.ward_number ? `Ward ${consumer.ward_number}` : undefined,

      meterNumber: meter?.meter_number ?? "—",
      meterSize: "15mm",

      previousReading: prevReading,
      currentReading: lastPaidBill.current_reading,
      consumedUnits: lastPaidBill.consumption,
      meterStatus: latestReading?.source === "pos" ? "POS" : "NORMAL",

      minimumCharge: MIN_CHARGE,
      consumptionCharge: lastPaidBill.usage_charge,
      serviceCharge: lastPaidBill.service_charge,
      vatTax: vatAmt,
      currentBill: lastPaidBill.total_amount,
      previousDue: billing?.outstandingDue ?? 0,
      advanceAdjustment: 0,
      totalPayable: lastPaidBill.total_amount + (billing?.outstandingDue ?? 0),

      paymentStatus: "PAID",
      paymentMethod: lastPayment.payment_method,
      amountPaid,
      dueAmount,
      advanceAmount,
      collectedBy: t('meterReader') || "Meter Reader",
      transactionId: lastPayment.transaction_id ?? undefined,
      collectionDate: formatDisplayDate(payDate),
      collectionTime: formatDisplayTime(payDate),
    };
  }, [
    consumer,
    lastPaidBill,
    lastPayment,
    meter,
    billing,
    latestReading,
    vatAmt,
  ]);

  // Build legacy ReceiptData for Bluetooth thermal printing (unchanged)
  const receiptData = useMemo(() => {
    if (!consumer || !lastPaidBill || !lastPayment || !meter) return null;
    const prevReading = getPreviousReadingValue(consumer.id);
    const currentTotal = lastPaidBill.total_amount + vatAmt;
    const paymentDate =
      lastPayment.payment_date ||
      lastPaidBill.paid_at ||
      new Date().toISOString();
    return buildReceiptData({
      consumerId: consumer.consumer_code,
      consumerName: consumer.name,
      address: consumer.address || "",
      mobile: consumer.phone || "",
      meterNumber: meter.meter_number,
      municipality: consumer.municipality || "Sample Municipality",
      ward: consumer.ward_number || "—",
      previousReading: prevReading,
      currentReading: lastPaidBill.current_reading,
      consumption: lastPaidBill.consumption,
      meterStatus: latestReading?.source === "pos" ? "Normal" : "NORMAL",
      minimumCharge: MIN_CHARGE,
      consumptionCharge: lastPaidBill.usage_charge,
      serviceCharge: lastPaidBill.service_charge,
      vatTax: vatAmt,
      currentBillAmount: currentTotal,
      previousDue: billing?.outstandingDue ?? 0,
      totalPayable: currentTotal + (billing?.outstandingDue ?? 0),
      paymentMethod: lastPayment.payment_method,
      amountPaid: lastPayment.amount,
      billNumber: lastPaidBill.bill_number,
      receiptNumber: lastPayment.receipt_number,
      transactionId: lastPayment.transaction_id || "—",
      paymentDate,
      collectedBy: t('meterReader') || "Meter Reader",
    });
  }, [
    consumer,
    lastPaidBill,
    lastPayment,
    meter,
    billing,
    latestReading,
    vatAmt,
  ]);

  const handleBTPrint = async () => {
    if (!receiptData) return;
    setBtPrinting(true);
    setBtError(null);
    try {
      await printBluetooth(receiptData, "80mm");
    } catch (err: any) {
      setBtError(err.message || "Bluetooth print failed");
    } finally {
      setBtPrinting(false);
    }
  };
  const handlePrint = () => {
    const el =
      document.getElementById("receipt-print") ??
      document.getElementById("bill-print");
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
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt</title><style>@page{size:80mm auto;margin:0}*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}</style></head><body>${el.outerHTML}</body></html>`,
    );
    popup.document.close();
    setTimeout(() => {
      popup.focus();
      popup.print();
      popup.close();
    }, 300);
  };

  if (!consumer || !lastPaidBill || !lastPayment) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">
          {t('noPaidBillOrReceiptFound')}
        </p>
        <Link
          to="/meter-reader/search"
          className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline"
        >
          ← {t('searchConsumers')}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to={`/meter-reader/consumer/${encodeURIComponent(consumer.consumer_code)}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> {consumer.name}
        </Link>
        <div className="flex gap-2">
          <button
            onClick={handleBTPrint}
            disabled={btPrinting}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Bluetooth
              className={`h-4 w-4 ${btPrinting ? "animate-pulse" : ""}`}
            />
            {btPrinting ? t('printing') || "Printing..." : t('btPrint')}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" /> {t('print')}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> {t('pdf')}
          </button>
        </div>
      </div>

      {btError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {btError}
        </div>
      )}

      {/* preview label */}
      <div className="flex items-center justify-center gap-2 print:hidden">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          {t('thermalReceiptPreview')}
        </span>
      </div>

      {/* THE RECEIPT */}
      <div className="flex justify-center">
        <div
          id="receipt-print"
          style={{
            boxShadow:
              "0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.08)",
          }}
        >
          {docData && (
            <UnifiedBillDocument
              data={docData}
              id="unified-receipt"
              paperWidth="80mm"
            />
          )}
        </div>
      </div>

      {/* Print options */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 print:hidden">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
          {t('printOptions')}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleBTPrint}
            disabled={btPrinting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-200 disabled:opacity-50"
          >
            <Bluetooth
              className={`h-3.5 w-3.5 ${btPrinting ? "animate-pulse" : ""}`}
            />
            {t('bluetoothThermal')}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <Printer className="h-3.5 w-3.5" /> {t('browserPrint')}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-200"
          >
            <Download className="h-3.5 w-3.5" /> {t('savePdf')}
          </button>
        </div>
      </div>

      {/* Share */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 print:hidden">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
          {t('shareReceipt')}
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: t('whatsapp') || "WhatsApp", color: "bg-blue-100 text-blue-700" },
            { label: t('sendSms') || "Send SMS", color: "bg-blue-100 text-blue-700" },
            { label: t('email') || "Email", color: "bg-violet-100 text-violet-700" },
          ].map((s) => (
            <button
              key={s.label}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${s.color}`}
            >
              <Share2 className="h-3.5 w-3.5" /> {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="grid gap-3 sm:grid-cols-2 print:hidden">
        <button
          onClick={() => navigate("/meter-reader/search")}
          className="flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition"
        >
          {t('nextConsumer') || "Next Consumer"}
        </button>
        <button
          onClick={() => navigate("/meter-reader")}
          className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
        >
          {t('dashboard') || "Dashboard"}
        </button>
      </div>
    </div>
  );
}
