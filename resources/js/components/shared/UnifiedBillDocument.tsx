import { useT } from '@/i18n'
import type { TranslationKeys } from '@/i18n/translations/en'
import { useNepali } from '@/hooks'
import { QRCodeSVG } from 'qrcode.react'

// ─── Types ────────────────────────────────────────────────────────────────────

export type DocType =
  | "water_bill"
  | "payment_receipt"
  | "reading_payment_receipt";
export type PayStatus = "PAID" | "PARTIAL" | "UNPAID" | "OVERDUE";

export interface BillDocumentData {
  docType: DocType;
  officeName?: string;
  municipalityName?: string;
  billNumber?: string;
  receiptNumber?: string;
  billDate?: string;
  dueDate?: string;
  receiptDate?: string;
  receiptTime?: string;
  consumerId: string;
  consumerName: string;
  address: string;
  mobile?: string;
  ward?: string;
  zone?: string;
  meterNumber?: string;
  meterSize?: string;
  previousReading?: number;
  currentReading?: number;
  consumedUnits?: number;
  meterStatus?: string;
  readingDate?: string;
  readingMonth?: string;
  minimumCharge?: number;
  consumptionCharge?: number;
  serviceCharge?: number;
  penalty?: number;
  vatTax?: number;
  currentBill?: number;
  previousDue?: number;
  advanceAdjustment?: number;
  totalPayable: number;
  paymentStatus: PayStatus;
  paymentMethod?: string;
  amountPaid?: number;
  dueAmount?: number;
  advanceAmount?: number;
  collectedBy?: string;
  transactionId?: string;
  collectionDate?: string;
  collectionTime?: string;
  qrPaymentUrl?: string;
}

export interface UnifiedBillDocumentProps {
  data: BillDocumentData;
  id?: string;
  paperWidth?: "58mm" | "80mm";
  className?: string;
}

const MONO: React.CSSProperties = {
  fontFamily: "'Courier New', 'Lucida Console', Courier, monospace",
};

const STATUS_COLOR: Record<PayStatus, string> = {
  PAID: "#15803d",
  PARTIAL: "#c2410c",
  UNPAID: "#b91c1c",
  OVERDUE: "#7f1d1d",
};

const STATUS_KEYS: Record<PayStatus, TranslationKeys> = {
  PAID: "paid",
  PARTIAL: "partial",
  UNPAID: "unpaid",
  OVERDUE: "overdue",
};

function Dash() {
  return <div style={{ borderTop: "1px dashed #777", margin: "4px 0" }} />;
}

function Line() {
  return <div style={{ borderTop: "1px solid #000", margin: "4px 0" }} />;
}

function SecHead({ title }: { title: string }) {
  return (
    <div style={{
      ...MONO, textAlign: "center", fontWeight: 700, fontSize: 11,
      textTransform: "uppercase", letterSpacing: 2,
      borderTop: "1px solid #000", borderBottom: "1px solid #000",
      padding: "2px 0", margin: "4px 0",
    }}>
      {title}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | number }) {
  return (
    <div style={{
      display: "flex", alignItems: "baseline", ...MONO, fontSize: 11, lineHeight: 1.65,
    }}>
      <span style={{ minWidth: 118, flexShrink: 0, color: "#333" }}>{label}</span>
      <span style={{ flexShrink: 0, margin: "0 4px", color: "#555" }}>:</span>
      <span style={{ flex: 1, fontWeight: 600, wordBreak: "break-word" }}>{value ?? "—"}</span>
    </div>
  );
}

function AmtRow({
  label, value, bold = false, large = false, color,
}: {
  label: string; value?: number; bold?: boolean; large?: boolean; color?: string;
}) {
  const { currency } = useNepali()
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "baseline",
      ...MONO, fontSize: large ? 13 : 11, fontWeight: bold ? 700 : 400,
      lineHeight: 1.65, color: color ?? "#000",
    }}>
      <span style={{ flex: 1 }}>{label}</span>
      <span style={{
        fontVariantNumeric: "tabular-nums", textAlign: "right",
        minWidth: 82, flexShrink: 0,
      }}>
        {currency(value ?? 0)}
      </span>
    </div>
  );
}

export function UnifiedBillDocument({
  data,
  id = "unified-bill",
  paperWidth = "80mm",
  className = "",
}: UnifiedBillDocumentProps) {
  const t = useT()
  const { date: npDate, currency } = useNepali()

  const docTitleKey: Record<DocType, TranslationKeys> = {
    water_bill: "waterBill",
    payment_receipt: "paymentReceipt",
    reading_payment_receipt: "readingPaymentReceipt",
  }

  const office = (data.officeName ?? t("waterSupplyOffice")).toUpperCase()
  const municipality = (data.municipalityName ?? t("municipality")).toUpperCase()
  const isWaterBill = data.docType === "water_bill"
  const hasPayment = data.docType !== "water_bill"
  const showReadings = data.previousReading !== undefined && data.currentReading !== undefined
  const screenW = paperWidth === "58mm" ? 220 : 302

  return (
    <div id={id} className={className} style={{
      ...MONO, width: screenW, background: "#ffffff", color: "#000000",
      padding: "14px 10px 10px", fontSize: 11, lineHeight: 1.6,
    }}>
      <div style={{ textAlign: "center", marginBottom: 6 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 46, height: 46, borderRadius: "50%", border: "2px solid #000", marginBottom: 6,
        }}>
          <svg viewBox="0 0 48 52" width={28} height={28} fill="none">
            <rect x="16" y="8" width="16" height="22" rx="3" fill="#111" />
            <rect x="8" y="17" width="32" height="6" rx="3" fill="#111" />
            <rect x="21" y="30" width="6" height="8" rx="1" fill="#444" />
            <circle cx="24" cy="43" r="3" fill="#666" />
            <circle cx="18" cy="47" r="2" fill="#999" />
            <circle cx="30" cy="46" r="2" fill="#999" />
          </svg>
        </div>
        <div style={{ fontWeight: 900, fontSize: 13, letterSpacing: 1 }}>{office}</div>
        <div style={{ fontSize: 10, color: "#555", marginBottom: 2 }}>{municipality}</div>
        <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: 3 }}>
          {t(docTitleKey[data.docType])}
        </div>
      </div>

      <Line />

      {isWaterBill && (
        <>
          {data.billNumber && <InfoRow label={t("billNo")} value={data.billNumber} />}
          <InfoRow label={t("billDate")} value={npDate(data.billDate, "short")} />
          <InfoRow label={t("dueDate")} value={npDate(data.dueDate, "short")} />
          <Dash />
        </>
      )}

      {hasPayment && (
        <>
          {data.receiptNumber && <InfoRow label={t("receiptNo")} value={data.receiptNumber} />}
          {data.billNumber && <InfoRow label={t("billNo")} value={data.billNumber} />}
          <InfoRow label={t("date")} value={npDate(data.receiptDate, "short")} />
          <InfoRow label={t("time")} value={data.receiptTime ?? new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} />
          <Dash />
        </>
      )}

      <InfoRow label={t("consumerId")} value={data.consumerId} />
      <InfoRow label={t("consumerName")} value={data.consumerName} />
      {data.mobile && <InfoRow label={t("mobileNumber")} value={data.mobile} />}
      <InfoRow label={t("address")} value={data.address} />
      {data.ward && <InfoRow label={t("ward")} value={data.ward} />}
      <Dash />

      {(data.meterNumber || data.meterSize) && (
        <>
          {data.meterNumber && <InfoRow label={t("meterNo")} value={data.meterNumber} />}
          {data.meterSize && <InfoRow label={t("meterSize")} value={data.meterSize} />}
        </>
      )}

      {showReadings && (
        <>
          <SecHead title={t("readingDetails")} />
          <InfoRow label={t("previousReading")} value={data.previousReading} />
          <InfoRow label={t("currentReading")} value={data.currentReading} />
          <InfoRow label={t("consumption")} value={data.consumedUnits ?? (data.currentReading ?? 0) - (data.previousReading ?? 0)} />
          {data.meterStatus && <InfoRow label={t("meterStatus")} value={data.meterStatus.toUpperCase()} />}
        </>
      )}

      <SecHead title={t("billDetails")} />
      {data.minimumCharge !== undefined && <AmtRow label={t("minimumCharge")} value={data.minimumCharge} />}
      {data.consumptionCharge !== undefined && <AmtRow label={t("consumptionCharge")} value={data.consumptionCharge} />}
      {data.serviceCharge !== undefined && <AmtRow label={t("serviceCharge")} value={data.serviceCharge} />}
      {data.penalty !== undefined && data.penalty > 0 && <AmtRow label={t("latePenalty")} value={data.penalty} />}
      {data.vatTax !== undefined && <AmtRow label={t("vatTax")} value={data.vatTax} />}
      <Dash />
      {data.currentBill !== undefined && <AmtRow label={t("currentBill")} value={data.currentBill} bold />}
      {data.previousDue !== undefined && <AmtRow label={t("previousDue")} value={data.previousDue} />}
      {data.advanceAdjustment !== undefined && <AmtRow label={t("advanceAdjustment")} value={data.advanceAdjustment} />}
      <Line />

      <AmtRow label={t("totalPayable")} value={data.totalPayable} bold large />
      <Line />

      <SecHead title={t("paymentStatus")} />
      <div style={{
        textAlign: "center", fontWeight: 900, fontSize: 20, letterSpacing: 5,
        color: STATUS_COLOR[data.paymentStatus], padding: "4px 0", ...MONO,
      }}>
        {t(STATUS_KEYS[data.paymentStatus])}
      </div>

      {(data.paymentStatus === "UNPAID" || data.paymentStatus === "OVERDUE") && (
        <>
          <Dash />
          <AmtRow label={t("dueAmount")} value={data.dueAmount ?? data.totalPayable} color="#b91c1c" bold />
          <Dash />
          <div style={{ ...MONO, fontSize: 10, color: "#444", textAlign: "center", padding: "2px 0", lineHeight: 1.7 }}>
            <div>{t("payBeforeDueDate")}</div>
            <div>{t("thankYouPayment")}</div>
          </div>
        </>
      )}

      {hasPayment && (
        <>
          <SecHead title={t("paymentDetails")} />
          {data.paymentMethod && <InfoRow label={t("paymentMethod")} value={data.paymentMethod.replace(/_/g, " ").toUpperCase()} />}
          <AmtRow label={t("amountPaid")} value={data.amountPaid ?? 0} bold />
          <AmtRow label={t("dueAmount")} value={data.dueAmount ?? 0} />
          <AmtRow label={t("advanceAmount")} value={data.advanceAmount ?? 0} />
          <Dash />
          {data.collectedBy && <InfoRow label={t("collectedBy")} value={data.collectedBy} />}
          {data.transactionId && <InfoRow label={t("transactionId")} value={data.transactionId} />}
          {data.collectionDate && <InfoRow label={t("paymentDate")} value={npDate(data.collectionDate, "short")} />}
          {data.collectionTime && <InfoRow label={t("time")} value={data.collectionTime} />}
        </>
      )}

      <Line />

      <div style={{ textAlign: "center", padding: "4px 0", ...MONO }}>
        <div style={{ fontWeight: 900, fontSize: 14, letterSpacing: 5 }}>{t("thankYouPayment")}</div>
        <div style={{ fontSize: 10, color: "#555", marginTop: 3 }}>
          {isWaterBill ? t("keepBillFuture") : t("keepReceiptSafe")}
        </div>
      </div>

      {/* QR Code for online payment — only on unpaid water bills */}
      {isWaterBill && data.qrPaymentUrl && (data.paymentStatus === "UNPAID" || data.paymentStatus === "OVERDUE" || data.paymentStatus === "PARTIAL") && (
        <>
          <Dash />
          <div style={{ textAlign: "center", padding: "6px 0" }}>
            <div style={{ ...MONO, fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, marginBottom: 4 }}>
              Scan to Pay Online
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}>
              <QRCodeSVG
                value={data.qrPaymentUrl}
                size={screenW === 302 ? 110 : 90}
                level="M"
                includeMargin={false}
              />
            </div>
            <div style={{ ...MONO, fontSize: 9, color: "#555", lineHeight: 1.5 }}>
              Scan QR code to pay via
            </div>
            <div style={{ ...MONO, fontSize: 9, color: "#555" }}>
              Consumer Portal
            </div>
          </div>
        </>
      )}
    </div>
  );
}

