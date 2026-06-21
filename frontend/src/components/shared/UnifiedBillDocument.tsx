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
}

export interface UnifiedBillDocumentProps {
  data: BillDocumentData;
  id?: string;
  /** Thermal paper width — controls screen preview size; print width set by @page CSS */
  paperWidth?: "58mm" | "80mm";
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONO: React.CSSProperties = {
  fontFamily: "'Courier New', 'Lucida Console', Courier, monospace",
};

function fmtAmt(n?: number): string {
  if (n == null) return "   0.00";
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtDate(d?: string): string {
  if (!d) return "—";
  try {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return d;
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
    return `${String(dt.getDate()).padStart(2, "0")}-${m[dt.getMonth()]}-${dt.getFullYear()}`;
  } catch {
    return d;
  }
}

// ─── Thermal micro-components ─────────────────────────────────────────────────

/** Light dashed separator — between sub-sections */
function Dash() {
  return <div style={{ borderTop: "1px dashed #777", margin: "4px 0" }} />;
}

/** Solid separator — between major sections */
function Line() {
  return <div style={{ borderTop: "1px solid #000", margin: "4px 0" }} />;
}

/** Section header — centered, bordered above and below, all-caps */
function SecHead({ title }: { title: string }) {
  return (
    <div
      style={{
        ...MONO,
        textAlign: "center",
        fontWeight: 700,
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: 2,
        borderTop: "1px solid #000",
        borderBottom: "1px solid #000",
        padding: "2px 0",
        margin: "4px 0",
      }}
    >
      {title}
    </div>
  );
}

/** Label : Value row — label fixed-width left, value flex right */
function InfoRow({ label, value }: { label: string; value?: string | number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        ...MONO,
        fontSize: 11,
        lineHeight: 1.65,
      }}
    >
      <span style={{ minWidth: 118, flexShrink: 0, color: "#333" }}>
        {label}
      </span>
      <span style={{ flexShrink: 0, margin: "0 4px", color: "#555" }}>:</span>
      <span style={{ flex: 1, fontWeight: 600, wordBreak: "break-word" }}>
        {value ?? "—"}
      </span>
    </div>
  );
}

/** Amount row — label left, Rs. amount right-aligned */
function AmtRow({
  label,
  value,
  bold = false,
  large = false,
  color,
}: {
  label: string;
  value?: number;
  bold?: boolean;
  large?: boolean;
  color?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        ...MONO,
        fontSize: large ? 13 : 11,
        fontWeight: bold ? 700 : 400,
        lineHeight: 1.65,
        color: color ?? "#000",
      }}
    >
      <span style={{ flex: 1 }}>{label}</span>
      <span
        style={{
          fontVariantNumeric: "tabular-nums",
          textAlign: "right",
          minWidth: 82,
          flexShrink: 0,
        }}
      >
        Rs.{fmtAmt(value ?? 0)}
      </span>
    </div>
  );
}

// ─── Status colours ───────────────────────────────────────────────────────────

const STATUS_COLOR: Record<PayStatus, string> = {
  PAID: "#15803d",
  PARTIAL: "#c2410c",
  UNPAID: "#b91c1c",
  OVERDUE: "#7f1d1d",
};

const DOC_TITLES: Record<DocType, string> = {
  water_bill: "WATER BILL",
  payment_receipt: "PAYMENT RECEIPT",
  reading_payment_receipt: "READING & PAYMENT RECEIPT",
};

// ─── Main Component ───────────────────────────────────────────────────────────

export function UnifiedBillDocument({
  data,
  id = "unified-bill",
  paperWidth = "80mm",
  className = "",
}: UnifiedBillDocumentProps) {
  const docTitle = DOC_TITLES[data.docType];
  const office = (data.officeName ?? "WATER SUPPLY OFFICE").toUpperCase();
  const municipality = (data.municipalityName ?? "Municipality").toUpperCase();

  const isWaterBill = data.docType === "water_bill";
  const hasPayment = data.docType !== "water_bill";
  const showReadings =
    data.previousReading !== undefined && data.currentReading !== undefined;

  // Screen preview width (print width fixed at 80mm by @page CSS)
  const screenW = paperWidth === "58mm" ? 220 : 302;

  return (
    <div
      id={id}
      className={className}
      style={{
        ...MONO,
        width: screenW,
        background: "#ffffff",
        color: "#000000",
        padding: "14px 10px 10px",
        fontSize: 11,
        lineHeight: 1.6,
      }}
    >
      {/* ══ HEADER ══ */}
      <div style={{ textAlign: "center", marginBottom: 6 }}>
        {/* Logo — black/white for thermal */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 46,
            height: 46,
            borderRadius: "50%",
            border: "2px solid #000",
            marginBottom: 6,
          }}
        >
          <svg viewBox="0 0 48 52" width={28} height={28} fill="none">
            <rect x="16" y="8" width="16" height="22" rx="3" fill="#111" />
            <rect x="8" y="17" width="32" height="6" rx="3" fill="#111" />
            <rect x="21" y="30" width="6" height="8" rx="1" fill="#444" />
            <circle cx="24" cy="43" r="3" fill="#666" />
            <circle cx="18" cy="47" r="2" fill="#999" />
            <circle cx="30" cy="46" r="2" fill="#999" />
          </svg>
        </div>
        <div style={{ fontWeight: 900, fontSize: 13, letterSpacing: 1 }}>
          {office}
        </div>
        <div style={{ fontSize: 10, color: "#555", marginBottom: 2 }}>
          {municipality}
        </div>
        <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: 3 }}>
          {docTitle}
        </div>
      </div>

      <Line />

      {/* ══ REFERENCE NUMBERS ══ */}
      {isWaterBill && (
        <>
          {data.billNumber && (
            <InfoRow label="Bill No" value={data.billNumber} />
          )}
          <InfoRow label="Bill Date" value={fmtDate(data.billDate)} />
          <InfoRow label="Due Date" value={fmtDate(data.dueDate)} />
          <Dash />
        </>
      )}

      {hasPayment && (
        <>
          {data.receiptNumber && (
            <InfoRow label="Receipt No" value={data.receiptNumber} />
          )}
          {data.billNumber && (
            <InfoRow label="Bill No" value={data.billNumber} />
          )}
          <InfoRow label="Date" value={fmtDate(data.receiptDate)} />
          <InfoRow
            label="Time"
            value={
              data.receiptTime ??
              new Date().toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })
            }
          />
          <Dash />
        </>
      )}

      {/* ══ CONSUMER INFO ══ */}
      <InfoRow label="Consumer ID" value={data.consumerId} />
      <InfoRow label="Consumer Name" value={data.consumerName} />
      {data.mobile && <InfoRow label="Mobile No" value={data.mobile} />}
      <InfoRow label="Address" value={data.address} />
      {data.ward && <InfoRow label="Ward" value={data.ward} />}
      <Dash />

      {/* ══ METER INFO ══ */}
      {(data.meterNumber || data.meterSize) && (
        <>
          {data.meterNumber && (
            <InfoRow label="Meter No" value={data.meterNumber} />
          )}
          {data.meterSize && (
            <InfoRow label="Meter Size" value={data.meterSize} />
          )}
        </>
      )}

      {/* ══ READING DETAILS ══ */}
      {showReadings && (
        <>
          <SecHead title="Reading Details" />
          <InfoRow label="Previous Reading" value={data.previousReading} />
          <InfoRow label="Current Reading" value={data.currentReading} />
          <InfoRow
            label="Consumed Unit"
            value={
              data.consumedUnits ??
              (data.currentReading ?? 0) - (data.previousReading ?? 0)
            }
          />
          {data.meterStatus && (
            <InfoRow
              label="Meter Status"
              value={data.meterStatus.toUpperCase()}
            />
          )}
        </>
      )}

      {/* ══ BILL DETAILS ══ */}
      <SecHead title="Bill Details" />
      {data.minimumCharge !== undefined && (
        <AmtRow label="Minimum Charge" value={data.minimumCharge} />
      )}
      {data.consumptionCharge !== undefined && (
        <AmtRow label="Consumption Charge" value={data.consumptionCharge} />
      )}
      {data.serviceCharge !== undefined && (
        <AmtRow label="Service Charge" value={data.serviceCharge} />
      )}
      {data.penalty !== undefined && data.penalty > 0 && (
        <AmtRow label="Late Penalty" value={data.penalty} />
      )}
      {data.vatTax !== undefined && (
        <AmtRow label="VAT / Tax" value={data.vatTax} />
      )}
      <Dash />
      {data.currentBill !== undefined && (
        <AmtRow label="Current Bill" value={data.currentBill} bold />
      )}
      {data.previousDue !== undefined && (
        <AmtRow label="Previous Due" value={data.previousDue} />
      )}
      {data.advanceAdjustment !== undefined && (
        <AmtRow label="Advance Adjustment" value={data.advanceAdjustment} />
      )}
      <Line />

      {/* ══ TOTAL ══ */}
      <AmtRow label="TOTAL PAYABLE" value={data.totalPayable} bold large />
      <Line />

      {/* ══ PAYMENT STATUS ══ */}
      <SecHead title="Payment Status" />
      <div
        style={{
          textAlign: "center",
          fontWeight: 900,
          fontSize: 20,
          letterSpacing: 5,
          color: STATUS_COLOR[data.paymentStatus],
          padding: "4px 0",
          ...MONO,
        }}
      >
        {data.paymentStatus}
      </div>

      {/* Unpaid notice */}
      {(data.paymentStatus === "UNPAID" ||
        data.paymentStatus === "OVERDUE") && (
        <>
          <Dash />
          <AmtRow
            label="Due Amount"
            value={data.dueAmount ?? data.totalPayable}
            color="#b91c1c"
            bold
          />
          <Dash />
          <div
            style={{
              ...MONO,
              fontSize: 10,
              color: "#444",
              textAlign: "center",
              padding: "2px 0",
              lineHeight: 1.7,
            }}
          >
            <div>Please pay before due date.</div>
            <div>Thank you for your timely payment.</div>
          </div>
        </>
      )}

      {/* ══ PAYMENT DETAILS (receipt docs) ══ */}
      {hasPayment && (
        <>
          <SecHead title="Payment Details" />
          {data.paymentMethod && (
            <InfoRow
              label="Payment Method"
              value={data.paymentMethod.replace(/_/g, " ").toUpperCase()}
            />
          )}
          <AmtRow label="Amount Paid" value={data.amountPaid ?? 0} bold />
          <AmtRow label="Due Amount" value={data.dueAmount ?? 0} />
          <AmtRow label="Advance Amount" value={data.advanceAmount ?? 0} />
          <Dash />
          {data.collectedBy && (
            <InfoRow label="Collected By" value={data.collectedBy} />
          )}
          {data.transactionId && (
            <InfoRow label="Transaction ID" value={data.transactionId} />
          )}
          {data.collectionDate && (
            <InfoRow label="Collection Date" value={data.collectionDate} />
          )}
          {data.collectionTime && (
            <InfoRow label="Collection Time" value={data.collectionTime} />
          )}
        </>
      )}

      <Line />

      {/* ══ FOOTER ══ */}
      <div style={{ textAlign: "center", padding: "4px 0", ...MONO }}>
        <div style={{ fontWeight: 900, fontSize: 14, letterSpacing: 5 }}>
          THANK YOU
        </div>
        <div style={{ fontSize: 10, color: "#555", marginTop: 3 }}>
          {isWaterBill
            ? "Keep This Bill For Future Reference"
            : "Please Keep This Receipt Safe"}
        </div>
      </div>
    </div>
  );
}

