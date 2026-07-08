/**
 * MeterReaderReadingPage — 4-step inline workflow
 * Step 1: Take Reading
 * Step 2: Bill Preview → YES/NO payment
 *   NO  → Print Water Bill → Next Consumer
 *   YES → Step 3: Collect Payment → Step 4: Receipt → Print → Next Consumer
 *
 * Print strategy: open a dedicated window with ONLY the print HTML so
 * the dashboard layout never appears on the printout.
 */

import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useT } from '@/i18n';
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Gauge,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Lock,
  XCircle,
  AlertOctagon,
  Save,
  ShieldAlert,
  Wifi,
  WifiOff,
  MessageSquare,
  Pencil,
  MoreVertical,
  Printer,
  ChevronRight,
  Banknote,
  QrCode,
  Smartphone,
  CreditCard,
  Loader2,
} from "lucide-react";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { fetchConsumers } from "../services/meterReaderService";
import { createMeterReading } from "@/modules/meter-reading/services/meterReadingService";
import { processPayment } from "@/modules/payments/services/paymentService";
import { formatDisplayDate, formatDisplayTime } from "../utils/thermalPrint";
import type { Consumer, Payment } from "@/types";
import type { PendingFieldReading } from "@/mocks/meterReaderStore";
import { UnifiedBillDocument, type BillDocumentData } from '@/components/shared'
import offlineSyncService from '@/lib/offline/index'
import { useOfflineConsumerSearch } from '@/portals/meter-reader/hooks/useOfflineConsumer'

/* ─── constants ─────────────────────────────────────────────────── */
const RATE_PER_UNIT = 8;
const VAT_RATE = 0.1;
const MIN_CHARGE = 200;
const METER_RENT = 50;
const SVC_CHARGE = 50;

const METER_STATUSES = [
  {
    value: "Normal",
    icon: () => (
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 shadow-sm">
        <CheckCircle2 className="h-5 w-5 text-white" />
      </span>
    ),
  },
  {
    value: "Locked",
    icon: () => (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 shadow-sm">
        <Lock className="h-5 w-5 text-white" />
      </span>
    ),
  },
  {
    value: "Damaged",
    icon: () => (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-red-300 bg-red-50 shadow-sm">
        <XCircle className="h-5 w-5 text-red-500" />
      </span>
    ),
  },
  {
    value: "Not Accessible",
    icon: () => (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 shadow-sm">
        <AlertOctagon className="h-5 w-5 text-white" />
      </span>
    ),
  },
  {
    value: "Faulty",
    icon: () => (
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 shadow-sm">
        <AlertTriangle className="h-5 w-5 text-white" />
      </span>
    ),
  },
];

const PAYMENT_METHODS = [
  { id: "CASH", label: "Cash", icon: Banknote },
  { id: "QR", label: "QR Pay", icon: QrCode },
  { id: "ESEWA", label: "eSewa", icon: Smartphone },
  { id: "KHALTI", label: "Khalti", icon: Smartphone },
  { id: "BANK", label: "Bank", icon: CreditCard },
];

type Step = "reading" | "bill" | "payment" | "receipt";
type ReadingAlert = "high" | "leak" | null;

/* ─── popupPrint helper for UnifiedBillDocument preview printing ── */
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

/* ─── step progress bar ──────────────────────────────────────────── */
const STEPS: Step[] = ["reading", "bill", "payment", "receipt"];
const STEP_LABELS = ["Reading", "Bill", "Payment", "Receipt"];

function StepBar({ current }: { current: Step }) {
  const idx = STEPS.indexOf(current);
  return (
    <div className="flex items-center px-4 py-3 bg-[#1a4fba] gap-1">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center flex-1 min-w-0">
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition ${
              i < idx
                ? "bg-blue-400 text-white"
                : i === idx
                  ? "bg-white text-[#1a4fba]"
                  : "bg-white/20 text-white/50"
            }`}
          >
            {i < idx ? "✓" : i + 1}
          </div>
          <span
            className={`ml-1 text-[10px] font-semibold truncate ${i === idx ? "text-white" : "text-white/40"}`}
          >
            {STEP_LABELS[i]}
          </span>
          {i < STEPS.length - 1 && (
            <div
              className={`flex-1 h-px mx-2 ${i < idx ? "bg-blue-400" : "bg-white/20"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── shared header ──────────────────────────────────────────────── */
function Header({
  online,
  step,
  onBack,
  t,
}: {
  online: boolean;
  step: Step;
  onBack: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="rounded-xl bg-[#1a4fba] overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold text-white">{t('takeReading')}</h1>
        </div>
        <div className="flex items-center gap-2">
          {online ? (
            <>
              <Wifi className="h-3.5 w-3.5 text-blue-300" />
              <span className="text-xs font-medium text-blue-300">
                Online
              </span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-red-300" />
              <span className="text-xs font-medium text-red-300">Offline</span>
            </>
          )}
          <button className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 hover:bg-white/20 transition">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </div>
      <StepBar current={step} />
    </div>
  );
}

/* ─── consumer card ──────────────────────────────────────────────── */
function ConsumerCard({
  consumer,
  meter,
  billing,
  prevReading,
  t,
}: {
  consumer: any;
  meter: any;
  billing: any;
  prevReading: number;
  t: (key: string) => string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start gap-4 p-4 sm:p-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100">
          <User className="h-8 w-8 text-blue-300" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-slate-900">{consumer.name}</p>
          <p className="text-sm">
            <span className="text-slate-500">Consumer ID: </span>
            <span className="font-semibold text-blue-600">
              {consumer.consumer_code}
            </span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3 w-3 shrink-0" />
            {consumer.address}
          </p>
        </div>
        <a
          href={`tel:${consumer.phone}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
        >
          <Phone className="h-3.5 w-3.5 text-blue-500" />
          {t('call')}
        </a>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-100 divide-x divide-slate-100">
        {(
          [
            {
              icon: Gauge,
              label: t('meterNo'),
              value: meter?.meter_number ?? "—",
            },
            { icon: Gauge, label: t('meterSize'), value: "15 mm" },
            {
              icon: Calendar,
              label: t('lastReading'),
              value: String(prevReading),
              sub: billing?.lastReadingDate ?? "—",
              blue: true,
            },
            {
              icon: null,
              label: t('dueAmount'),
              value: `Rs. ${(billing?.outstandingDue ?? 0).toLocaleString()}`,
              red: true,
            },
          ] as const
        ).map((c, i) => (
          <div
            key={c.label}
            className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-2.5 px-3 py-3 ${i < 3 ? "border-r border-slate-100" : ""} col-span-1`}
          >
            {c.icon && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                <c.icon className="h-4 w-4 text-blue-500" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-slate-400">{c.label}</p>
              <p
                className={`text-xs font-bold truncate ${"blue" in c && c.blue ? "text-blue-600" : "red" in c && c.red ? "text-red-500" : "text-slate-800"}`}
              >
                {c.value}
              </p>
              {"sub" in c && c.sub && (
                <p className="text-[10px] text-slate-400">{c.sub}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════════════════════════ */
export default function MeterReaderReadingPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const { getByCode } = useOfflineConsumerSearch();
  const t = useT();

  const [consumer, setConsumer] = useState<Consumer | null>(null);
  const [loading, setLoading] = useState(true);

  const consumerCode = code ? decodeURIComponent(code) : '';

  useEffect(() => {
    if (!consumerCode) { setLoading(false); return; }
    getByCode(consumerCode)
      .then((found) => setConsumer(found ?? null))
      .finally(() => setLoading(false));
  }, [consumerCode, getByCode]);

  const meter = consumer?.meters?.[0] ?? null;

  const billing = consumer
    ? {
        outstandingDue: (consumer as any).outstanding_balance ?? 0,
        lastReadingDate: meter?.last_reading_date ?? null,
        previousReading: meter?.current_reading ?? 0,
      }
    : null;

  const prevReading = consumer?.meters?.[0]?.current_reading ?? 0;
  const savedPrevRef = useRef(prevReading);

  const [step, setStep] = useState<Step>("reading");

  /* step 1 */
  const [curReadingStr, setCurReadingStr] = useState("");
  const [meterStatus, setMeterStatus] = useState("Normal");
  const [remarks, setRemarks] = useState("");
  const [showRemarks, setShowRemarks] = useState(false);
  const [readingLoading, setReadingLoading] = useState(false);
  const [readingError, setReadingError] = useState<string | null>(null);
  const [savedReading, setSavedReading] = useState<PendingFieldReading | null>(
    null,
  );

  /* step 3 */
  const [payMethod, setPayMethod] = useState("CASH");
  const [payAmtStr, setPayAmtStr] = useState("");
  const [txnId, setTxnId] = useState("");
  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);

  const [billDocData, setBillDocData] = useState<BillDocumentData | null>(null);
  const [receiptDocData, setReceiptDocData] = useState<BillDocumentData | null>(
    null,
  );
  const [generatedBill, setGeneratedBill] = useState<{ id: number; bill_number: string; total_amount: number; penalty?: number; consumption?: number; usage_charge?: number; service_charge?: number; tax_name?: string; tax_amount?: number; previous_reading?: number; current_reading?: number } | null>(null);

  /* ── derived values ── */
  const curReading = Number(curReadingStr);
  const consumption =
    curReadingStr !== "" && !Number.isNaN(curReading)
      ? Math.max(0, curReading - prevReading)
      : 0;
  const avg = prevReading > 0 ? Math.round(prevReading / 3) || 15 : 15;

  const readingAlert: ReadingAlert =
    consumption === 0
      ? null
      : consumption > avg * 3
        ? "leak"
        : consumption > avg * 1.5
          ? "high"
          : null;

  const consumptionCharge = consumption * RATE_PER_UNIT;
  const vatTax = Math.round(
    (consumptionCharge + SVC_CHARGE + METER_RENT) * VAT_RATE,
  );
  const locallyComputedBill =
    MIN_CHARGE + consumptionCharge + SVC_CHARGE + METER_RENT + vatTax;
  const penalty = generatedBill?.penalty ?? 0;
  const currentBill = generatedBill?.total_amount ?? locallyComputedBill;
  const previousDue = billing?.outstandingDue ?? 0;
  const totalPayable = currentBill + previousDue;
  const numPay = Number(payAmtStr) || 0;
  const dueAmount = Math.max(0, totalPayable - numPay);
  const advanceAmount = Math.max(0, numPay - totalPayable);

  /* ── print helpers ── */
  const printWaterBill = () => {
    if (!consumer || !meter || !savedReading) return;
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 15 * 86400_000)
      .toISOString()
      .slice(0, 10);
    const d: BillDocumentData = {
      docType: "water_bill",
      officeName: "Water Supply Office",
      municipalityName: consumer.municipality ?? "Sample Municipality",
      billNumber: savedReading.bill_number ?? `BILL-${Date.now()}`,
      billDate: today,
      dueDate: due,
      consumerId: consumer.consumer_code,
      consumerName: consumer.name,
      address: consumer.address ?? "",
      mobile: consumer.phone ?? "",
      ward: consumer.ward_number ? `Ward ${consumer.ward_number}` : undefined,
      meterNumber: meter.meter_number,
      meterSize: "15mm",
      previousReading: savedPrevRef.current,
      currentReading: curReading,
      consumedUnits: generatedBill?.consumption ?? 0,
      meterStatus,
      minimumCharge: MIN_CHARGE,
      consumptionCharge: generatedBill?.usage_charge ?? 0,
      serviceCharge: generatedBill?.service_charge ?? SVC_CHARGE,
      penalty,
      vatTax: generatedBill?.tax_amount ?? 0,
      currentBill,
      previousDue,
      advanceAdjustment: 0,
      totalPayable,
      paymentStatus: "UNPAID",
      dueAmount: totalPayable,
    };
    setBillDocData(d);
    setTimeout(() => popupPrint("bill-print"), 500);
  };

  /* ── handlers ── */
  const handleSaveReading = async () => {
    setReadingError(null);
    
    if (!consumer) {
      setReadingError(t('consumerInfoNotFound'));
      return;
    }
    
    if (!meter) {
      setReadingError(t('noMeterFoundError'));
      return;
    }
    
    if (curReadingStr === "" || Number.isNaN(curReading) || curReading < 0) {
      setReadingError(t('enterValidReading'));
      return;
    }
    
    if (curReading < prevReading) {
      setReadingError(
        t('readingLessThanPrevious', { current: curReading, previous: prevReading })
      );
      return;
    }

    setReadingLoading(true);

    try {
      const today = new Date().toISOString().slice(0, 10);
      let latitude: number | null = null;
      let longitude: number | null = null;

      if (navigator.geolocation) {
        const pos = await new Promise<GeolocationPosition>((resolve) =>
          navigator.geolocation.getCurrentPosition(resolve, () => resolve(null as unknown as GeolocationPosition), { timeout: 3000 }),
        );
        if (pos) {
          latitude = pos.coords.latitude;
          longitude = pos.coords.longitude;
        }
      }

      let readingResult: any;
      let billData: any = null;

      if (online) {
        // Online flow: save via API
        const readingData: Record<string, unknown> = {
          consumer_id: consumer.id,
          meter_id: meter.id,
          previous_reading: prevReading,
          current_reading: curReading,
          reading_date: today,
          notes: remarks || undefined,
          latitude,
          longitude,
        };

        readingResult = await createMeterReading(readingData);
        savedPrevRef.current = prevReading;

        setConsumer((prev) =>
          prev
            ? {
                ...prev,
                meters: prev.meters?.map((m) =>
                  m.id === meter.id
                    ? { ...m, current_reading: curReading, last_reading_date: today }
                    : m,
                ) ?? [],
              }
            : prev,
        );

        const dueDate = new Date(Date.now() + 15 * 86400_000).toISOString().slice(0, 10);
        const billRes = await api.post(endpoints.bills.generate, {
          consumer_id: consumer.id,
          billing_period_start: today,
          billing_period_end: today,
          due_date: dueDate,
        });
        billData = billRes.data?.data ?? billRes.data;
        setGeneratedBill(billData);
      } else {
        // Offline flow: save locally
        const saved = await offlineSyncService.saveReadingLocally({
          consumer_id: consumer.id,
          consumer_code: consumer.consumer_code,
          meter_id: meter.id,
          previous_reading: prevReading,
          current_reading: curReading,
          reading_date: today,
          remarks: remarks || '',
          latitude,
          longitude,
          meter_image: null,
          meter_status: meterStatus,
          notes: remarks || null,
        });
        savedPrevRef.current = prevReading;

        setConsumer((prev) =>
          prev
            ? {
                ...prev,
                meters: prev.meters?.map((m) =>
                  m.id === meter.id
                    ? { ...m, current_reading: curReading, last_reading_date: today }
                    : m,
                ) ?? [],
              }
            : prev,
        );

        readingResult = { id: saved.id };
      }

      setSavedReading({
        consumer_id: consumer.id,
        consumer_code: consumer.consumer_code,
        meter_id: meter.id,
        previous_reading: prevReading,
        current_reading: curReading,
        reading_date: today,
        meter_image: null,
        latitude: latitude,
        longitude: longitude,
        generate_bill: online,
        local_id: online ? `api-${readingResult.id}` : `local-${readingResult.id}`,
        consumption,
        created_at: new Date().toISOString(),
        synced: online,
        bill_generated: !!billData,
        bill_id: billData?.id ?? null,
        bill_number: billData?.bill_number ?? null,
        total_amount: billData?.total_amount ?? null,
      });
      
      // Always proceed to bill view after successful save
      if (online && billData) {
        setStep("bill");
      } else {
        // For offline mode, navigate back after saving
        navigate("/meter-reader");
      }
    } catch (e) {
      setReadingError(e instanceof Error ? e.message : t('failedToSaveReading'));
    } finally {
      setReadingLoading(false);
    }
  };

  const handlePay = async () => {
    setPayError(null);
    if (numPay <= 0) {
      setPayError("Enter payment amount");
      return;
    }
    if (!savedReading?.bill_id) {
      setPayError("No bill found to pay");
      return;
    }

    setPayLoading(true);
    try {
      const result = await processPayment({
        bill_id: savedReading.bill_id,
        amount: numPay,
        payment_method: payMethod.toLowerCase(),
        transaction_id: txnId || undefined,
      });
      setPayment(result);
      // Update local consumer so outstanding balance reflects the payment
      setConsumer((prev) =>
        prev
          ? {
              ...prev,
              outstanding_balance: Math.max(
                0,
                ((prev as any).outstanding_balance ?? 0) - numPay,
              ),
            }
          : prev,
      );
      const now = new Date().toISOString();
      const pStatus = numPay >= totalPayable ? "PAID" : "PARTIAL";
      setReceiptDocData({
        docType: "reading_payment_receipt",
        officeName: "Water Supply Office",
        municipalityName: consumer?.municipality ?? "Sample Municipality",
        receiptNumber: result.receipt_number,
        billNumber: savedReading?.bill_number ?? "—",
        receiptDate: now.slice(0, 10),
        receiptTime: new Date(now).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        consumerId: consumer?.consumer_code ?? "",
        consumerName: consumer?.name ?? "",
        address: consumer?.address ?? "",
        mobile: consumer?.phone ?? "",
        ward: consumer?.ward_number
          ? `Ward ${consumer.ward_number}`
          : undefined,
        meterNumber: meter?.meter_number ?? "—",
        meterSize: "15mm",
        previousReading: savedPrevRef.current,
        currentReading: curReading,
      consumedUnits: generatedBill?.consumption ?? 0,
        meterStatus,
        minimumCharge: MIN_CHARGE,
      consumptionCharge: generatedBill?.usage_charge ?? 0,
        serviceCharge: generatedBill?.service_charge ?? SVC_CHARGE,
        vatTax: generatedBill?.tax_amount ?? 0,
        currentBill,
        previousDue,
        advanceAdjustment: 0,
        totalPayable,
        paymentStatus: pStatus,
        paymentMethod: payMethod,
        amountPaid: numPay,
        dueAmount,
        advanceAmount,
        collectedBy: "Meter Reader",
        transactionId: txnId || `TXN-${Date.now().toString(36).toUpperCase()}`,
        collectionDate: formatDisplayDate(now),
        collectionTime: formatDisplayTime(now),
      });
      setStep("receipt");
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setPayLoading(false);
    }
  };

  /* ── loading ── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-center shadow-sm">
        <Loader2 className="mb-3 h-10 w-10 animate-spin text-blue-600" />
        <p className="text-sm font-semibold text-slate-500">Loading consumer...</p>
      </div>
    );
  }

  /* ── not found ── */
  if (!consumer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
        <User className="mb-3 h-12 w-12 text-slate-300" />
        <p className="text-sm font-semibold text-slate-500">
          Consumer not found.
        </p>
        <Link
          to="/meter-reader/take-reading"
          className="mt-3 text-sm font-bold text-blue-600 hover:underline"
        >
          ← Back to Search
        </Link>
      </div>
    );
  }

  /* ══════════════════════════════════════════
     STEP 1 — TAKE READING
  ══════════════════════════════════════════ */
  if (step === "reading")
    return (
      <div className="space-y-4">
        <Header online={online} step="reading" onBack={() => navigate(-1)} t={t} />

        {!meter && consumer && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">{t('noMeterAssignedTitle')}</p>
              <p className="mt-0.5">
                {t('noMeterAssignedDesc')}
              </p>
            </div>
          </div>
        )}

        {readingError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span className="font-medium">{readingError}</span>
          </div>
        )}

        <ConsumerCard
          consumer={consumer}
          meter={meter}
          billing={billing}
          prevReading={prevReading}
          t={t}
        />

        {/* Reading grid */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            <div className="p-4 sm:p-5 text-center bg-slate-50/40">
              <p className="text-xs font-semibold text-slate-500 mb-3">
                {t('previousReading')}
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-blue-600 leading-none">
                {prevReading}
              </p>
              <p className="mt-2 text-[11px] text-slate-400">
                {billing?.lastReadingDate ?? "—"}
              </p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                {t('currentReading')} <span className="text-red-500">*</span>
              </p>
              <input
                type="number"
                inputMode="numeric"
                autoFocus
                className="w-full rounded-xl border border-blue-300 bg-white py-3 text-center text-4xl font-extrabold text-slate-900 outline-none placeholder:text-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                placeholder="0"
                value={curReadingStr}
                onChange={(e) => {
                  setCurReadingStr(e.target.value);
                  setReadingError(null);
                }}
              />
              <p className="mt-2 text-[11px] text-slate-400">
                {t('enterCurrentReading')}
              </p>
            </div>
            <div className="p-4 sm:p-5 text-center bg-blue-50/50">
              <p className="text-xs font-semibold text-slate-500 mb-3">
                {t('consumptionUnits')}
              </p>
              <p
                className={`text-3xl sm:text-4xl font-extrabold leading-none ${consumption > 0 ? "text-blue-600" : "text-slate-300"}`}
              >
                {consumption > 0 ? consumption : 0}
              </p>
              <p className="mt-2 text-[11px] font-medium text-blue-600">
                {t('autoCalculated')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 bg-blue-50 px-5 py-2.5">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-500" />
            <span className="text-xs text-blue-700">
              {t('consumptionFormula')}
            </span>
          </div>
        </div>

        {readingAlert === "high" && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">{t('higherThanAverage')}</p>
              <p className="mt-0.5">
                {t('unitsVsAvg', { consumption, avg })}
              </p>
            </div>
          </div>
        )}
        {readingAlert === "leak" && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">{t('possibleLeakDetected')}</p>
              <p className="mt-0.5">
                {t('spikeUnitsAvg', { consumption, avg })}
              </p>
            </div>
          </div>
        )}

        {/* Meter status */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-slate-800">
            {t('meterStatus')} <span className="text-red-500">*</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {METER_STATUSES.map((s) => {
              const sel = meterStatus === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setMeterStatus(s.value)}
                  className={`flex flex-col items-center gap-2.5 rounded-xl border-2 px-2 py-4 transition active:scale-[0.97] ${
                    sel
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <s.icon />
                  <span
                    className={`text-[11px] font-semibold text-center leading-tight ${sel ? "text-blue-700" : "text-slate-600"}`}
                  >
                    {s.value}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Remarks */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-bold text-slate-800 mb-1">
            {t('remarksOptional')}
          </p>
          {!showRemarks ? (
            <>
              <div className="flex flex-col items-center gap-2 py-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-blue-200 bg-blue-50">
                  <MessageSquare className="h-6 w-6 text-blue-400" />
                </div>
                <p className="text-xs text-slate-400">
                  Add any note (if needed)
                </p>
              </div>
              <button
                onClick={() => setShowRemarks(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
              >
                <Pencil className="h-4 w-4 text-blue-500" />
                Add Remark
              </button>
            </>
          ) : (
            <textarea
              className="mt-2 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
              rows={3}
              placeholder="Type remark..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              autoFocus
            />
          )}
        </div>

        <div className="pb-6">
          <button
            type="button"
            disabled={readingLoading}
            onClick={handleSaveReading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-60"
          >
            {readingLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>
                  {t('saveReading')}
                  <span className="ml-1 text-[11px] font-medium text-blue-200">
                    → {t('generateBillShort')}
                  </span>
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    );

  /* ══════════════════════════════════════════
     STEP 2 — BILL PREVIEW
  ══════════════════════════════════════════ */
  if (step === "bill")
    return (
      <div className="space-y-4">
        <Header online={online} step="bill" onBack={() => setStep("reading")} t={t} />
        <ConsumerCard
          consumer={consumer}
          meter={meter}
          billing={billing}
          prevReading={savedPrevRef.current}
          t={t}
        />

        {/* Bill preview — UnifiedBillDocument */}
        <div className="flex justify-center">
          {billDocData ? (
            <div
              id="bill-print"
              style={{
                boxShadow:
                  "0 2px 16px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.08)",
              }}
            >
              <UnifiedBillDocument
                data={billDocData}
                id="unified-bill"
                paperWidth="80mm"
              />
            </div>
          ) : (
            <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">
                  Bill Preview
                </h2>
                {savedReading?.bill_number && (
                  <p className="font-mono text-xs text-slate-500">
                    {savedReading.bill_number}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
                {[
                  {
                    label: "Previous",
                    value: savedPrevRef.current,
                    color: "text-blue-600",
                  },
                  {
                    label: "Current",
                    value: curReading,
                    color: "text-slate-900",
                  },
                  {
                    label: "Consumed",
                    value: `${(generatedBill?.consumption ?? 0)} Units`,
                    color: "text-blue-600",
                  },
                ].map((c) => (
                  <div key={c.label} className="p-3 sm:p-4 text-center">
                    <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">
                      {c.label}
                    </p>
                    <p
                      className={`text-lg sm:text-xl font-extrabold ${c.color}`}
                    >
                      {c.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="p-4 sm:p-5 space-y-2 text-sm">
                {(
                  [
                    [`Minimum Charge`, MIN_CHARGE],
                    [
                      `Consumption (${(generatedBill?.consumption ?? 0)} × Rs.${RATE_PER_UNIT})`,
                      (generatedBill?.consumption ?? 0) * RATE_PER_UNIT,
                    ],
                    [`Service Charge`, SVC_CHARGE],
                    ...(penalty > 0 ? [[`Late Penalty`, penalty] as [string, number]] : []),
                    [generatedBill?.tax_name ?? `VAT / Tax (${VAT_RATE * 100}%)`, generatedBill?.tax_amount ?? Math.round(((generatedBill?.consumption ?? 0) * RATE_PER_UNIT + SVC_CHARGE + METER_RENT) * VAT_RATE)],
                  ] as [string, number][]
                ).map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between text-slate-600"
                  >
                    <span>{label}</span>
                    <span className="font-semibold">
                      Rs. {value.toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="my-1 border-t border-slate-200" />
                <div className="flex justify-between font-bold text-slate-800">
                  <span>Current Bill</span>
                  <span>Rs. {currentBill.toLocaleString()}</span>
                </div>
                {previousDue > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Previous Due</span>
                    <span className="font-bold">
                      Rs. {previousDue.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="my-1 border-t border-slate-200" />
                <div className="flex justify-between text-base font-extrabold text-slate-900">
                  <span>TOTAL PAYABLE</span>
                  <span className="text-blue-700">
                    Rs. {totalPayable.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="border-t border-slate-100 bg-red-50 px-5 py-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Payment Status
                </span>
                <span className="text-sm font-extrabold text-red-600">
                  UNPAID
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Pay now? */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-bold text-slate-800 mb-4 text-center">
            Does the customer want to pay now?
          </p>
          <div className="flex gap-3">
            <button
              onClick={printWaterBill}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <Printer className="h-4 w-4" />
              No — Print Bill
            </button>
            <button
              onClick={() => setStep("payment")}
              className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              Yes — Collect Payment
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate("/meter-reader/take-reading")}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-slate-50 py-4 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Skip & Next Consumer
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );

  /* ══════════════════════════════════════════
     STEP 3 — COLLECT PAYMENT
  ══════════════════════════════════════════ */
  if (step === "payment")
    return (
      <div className="space-y-4">
        <Header online={online} step="payment" onBack={() => setStep("bill")} t={t} />

        {payError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <span className="font-medium">{payError}</span>
          </div>
        )}

        <ConsumerCard
          consumer={consumer}
          meter={meter}
          billing={billing}
          prevReading={savedPrevRef.current}
          t={t}
        />

        {/* Amount input */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-slate-800">
              Amount to Collect
            </p>
            <p className="text-xl font-extrabold text-blue-700">
              Rs. {totalPayable.toLocaleString()}
            </p>
          </div>
          <input
            type="number"
            inputMode="numeric"
            autoFocus
            className="w-full rounded-xl border border-blue-300 bg-white px-4 py-3.5 text-2xl font-extrabold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            placeholder="0"
            value={payAmtStr}
            onChange={(e) => {
              setPayAmtStr(e.target.value);
              setPayError(null);
            }}
          />
          {/* Quick fill */}
          <div className="mt-3 flex flex-wrap gap-2">
            {[totalPayable, 500, 1000, 2000, 5000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setPayAmtStr(String(v))}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  numPay === v
                    ? "border-blue-400 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {v === totalPayable
                  ? `Full (Rs. ${v.toLocaleString()})`
                  : `Rs. ${v.toLocaleString()}`}
              </button>
            ))}
          </div>
          {/* Live calc */}
          {numPay > 0 && (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Bill</span>
                <span className="font-bold">
                  Rs. {totalPayable.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-blue-600">
                <span>Amount Paid</span>
                <span className="font-bold">Rs. {numPay.toLocaleString()}</span>
              </div>
              {dueAmount > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>Due Amount</span>
                  <span className="font-bold">
                    Rs. {dueAmount.toLocaleString()}
                  </span>
                </div>
              )}
              {advanceAmount > 0 && (
                <div className="flex justify-between text-violet-600">
                  <span>Advance Amount</span>
                  <span className="font-bold">
                    Rs. {advanceAmount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold">
                <span>Status</span>
                <span
                  className={
                    numPay >= totalPayable
                      ? "text-blue-600"
                      : "text-amber-600"
                  }
                >
                  {numPay >= totalPayable ? "PAID" : "PARTIAL"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Payment method */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-bold text-slate-800 mb-3">
            Payment Method
          </p>
          <div className="grid grid-cols-5 gap-2">
            {PAYMENT_METHODS.map((m) => {
              const Icon = m.icon;
              const sel = payMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayMethod(m.id)}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition ${
                    sel
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${sel ? "text-blue-600" : "text-slate-400"}`}
                  />
                  <span
                    className={`text-[10px] font-bold text-center leading-tight ${sel ? "text-blue-700" : "text-slate-600"}`}
                  >
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>
          {payMethod !== "CASH" && (
            <div className="mt-4">
              <p className="text-xs font-bold text-slate-700 mb-1.5">
                Transaction ID
              </p>
              <input
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
                placeholder={`Enter ${payMethod} transaction ID`}
                value={txnId}
                onChange={(e) => setTxnId(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="flex gap-3 pb-6">
          <button
            type="button"
            onClick={() => setStep("bill")}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            ← Back
          </button>
          <button
            type="button"
            disabled={payLoading || numPay <= 0}
            onClick={handlePay}
            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-60"
          >
            {payLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Processing...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Confirm Payment
              </>
            )}
          </button>
        </div>
      </div>
    );

  /* ══════════════════════════════════════════
     STEP 4 — RECEIPT
  ══════════════════════════════════════════ */
  return (
    <div className="space-y-4">
      <Header
        online={online}
        step="receipt"
        onBack={() => setStep("payment")}
        t={t}
      />

      {/* Success */}
      <div className="flex items-center gap-4 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 shadow-sm">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100">
          <CheckCircle2 className="h-7 w-7 text-blue-600" />
        </div>
        <div>
          <p className="font-bold text-blue-900">Payment Confirmed!</p>
          <p className="text-sm text-blue-700">
            Rs. {numPay.toLocaleString()} collected · {payMethod}
          </p>
          {payment && (
            <p className="font-mono text-xs text-blue-600 mt-0.5">
              {payment.receipt_number}
            </p>
          )}
        </div>
      </div>

      {/* Receipt — UnifiedBillDocument */}
      <div className="flex justify-center">
        {receiptDocData ? (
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
        ) : (
          <div className="w-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm text-center text-sm text-slate-400">
            Generating receipt…
          </div>
        )}
      </div>

      <div className="flex gap-3 pb-6">
        <button
          type="button"
          onClick={() => popupPrint("receipt-print")}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
        >
          <Printer className="h-4 w-4" />
          Print Receipt
        </button>
        <button
          type="button"
          onClick={() => navigate("/meter-reader/take-reading")}
          className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <ChevronRight className="h-4 w-4" />
          Next Consumer
        </button>
      </div>
    </div>
  );
}
