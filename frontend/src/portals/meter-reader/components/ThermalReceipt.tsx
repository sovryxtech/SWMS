import { useRef, useEffect, useCallback } from 'react'
import QRCode from 'qrcode'
import JsBarcode from 'jsbarcode'
import type { ReceiptData } from '../utils/thermalPrint'

interface Props {
  data: ReceiptData
  paperWidth?: '58mm' | '80mm'
  showQR?: boolean
  showBarcode?: boolean
  id?: string
}

const sep = '='.repeat(44)

function Line({ children }: { children: React.ReactNode }) {
  return <div className="text-[11px] leading-[1.6]">{children}</div>
}

function Row({ label, value, bold }: { label: string; value: React.ReactNode; bold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span>{label} :</span>
      <span className={bold ? 'font-bold' : ''}>{value}</span>
    </div>
  )
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="text-center">{children}</div>
}

function Sep() {
  return <div className="font-mono text-[11px] whitespace-pre">{sep}</div>
}

export default function ThermalReceipt({ data, paperWidth = '80mm', showQR = true, showBarcode = true, id }: Props) {
  const qrRef = useRef<HTMLCanvasElement>(null)
  const barcodeRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (qrRef.current && showQR) {
      QRCode.toCanvas(qrRef.current, data.billNumber, {
        width: 100, margin: 2, color: { dark: '#000', light: '#fff' },
      })
    }
  }, [data.billNumber, showQR])

  const drawBarcode = useCallback(() => {
    if (barcodeRef.current && showBarcode) {
      try {
        JsBarcode(barcodeRef.current, data.receiptNumber, {
          format: 'CODE128', width: 1.5, height: 36, displayValue: true,
          fontSize: 11, margin: 0, background: '#fff', lineColor: '#000',
        })
      } catch { /* ignore */ }
    }
  }, [data.receiptNumber, showBarcode])

  useEffect(() => { drawBarcode() }, [drawBarcode])

  const w = paperWidth === '58mm' ? 'max-w-[58mm]' : 'max-w-[80mm]'

  return (
    <div id={id} className={`mx-auto bg-white text-black ${w}`} style={{ fontFamily: "'Courier New', 'Liberation Mono', monospace" }}>
      {/* Header */}
      <div className="px-3 py-4 space-y-0.5">
        <Sep />
        <Center><span className="font-bold text-sm">{data.organizationName}</span></Center>
        <Center><span className="text-xs">Reading & Payment Receipt</span></Center>
        <Sep />
        <div className="h-1" />
        <Center><span className="text-[11px]">Water Supply Department</span></Center>
        <Center><span className="text-[11px]">{data.municipalityName}</span></Center>
        <div className="h-1" />
        <Row label="Receipt Type" value="Reading & Payment Receipt" />

        {/* Reading Information */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Reading Information</span></Line>
        <Row label="Reading Month" value={data.readingMonth} />
        <Row label="Reading Date" value={`${data.readingDate} 08:15`} />
        <Row label="Zone" value={data.zone} />
        <Row label="Ward" value={data.ward} />

        {/* Consumer Details */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Consumer Details</span></Line>
        <Sep />
        <Row label="Consumer ID" value={data.consumerId} />
        <Row label="Consumer Name" value={data.consumerName} bold />
        <Row label="Address" value={data.address} />
        <Row label="Mobile No" value={data.mobile} />
        <Row label="Meter No" value={data.meterNumber} />
        <Row label="Meter Size" value={data.meterSize} />

        {/* Reading Details */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Reading Details</span></Line>
        <Sep />
        <Row label="Previous Reading" value={String(data.previousReading)} />
        <Row label="Current Reading" value={String(data.currentReading)} />
        <Row label="Consumption Unit" value={String(data.consumption)} />
        <Row label="Meter Status" value={data.meterStatus.toUpperCase()} />

        {/* Bill Details */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Bill Details</span></Line>
        <Sep />
        <Row label="Minimum Charge" value={`Rs. ${data.minimumCharge.toFixed(2)}`} />
        <Row label="Consumption Charge" value={`Rs. ${data.consumptionCharge.toFixed(2)}`} />
        <Row label="Service Charge" value={`Rs. ${data.serviceCharge.toFixed(2)}`} />
        <Row label="VAT/Tax" value={`Rs. ${data.vatTax.toFixed(2)}`} />
        <Row label="Current Bill Amount" value={`Rs. ${data.currentBillAmount.toFixed(2)}`} bold />

        {/* Outstanding Details */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Outstanding Details</span></Line>
        <Row label="Previous Due Amount" value={`Rs. ${data.previousDue.toFixed(2)}`} />
        <Row label="Total Payable Amount" value={`Rs. ${data.totalPayable.toFixed(2)}`} bold />

        {/* Payment Details */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Payment Details</span></Line>
        <Sep />
        <Row label="Payment Method" value={data.paymentMethod.toUpperCase()} />
        <Row label="Amount Paid" value={`Rs. ${data.amountPaid.toFixed(2)}`} bold />
        <Row label="Outstanding Due" value={`Rs. ${data.outstandingDue.toFixed(2)}`} />
        <Row label="Advance Amount" value={`Rs. ${data.advanceAmount.toFixed(2)}`} />
        <Row label="Payment Status" value={data.paymentStatus} bold />

        {/* Receipt Information */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Receipt Information</span></Line>
        <Sep />
        <Row label="Bill No" value={data.billNumber} />
        <Row label="Receipt No" value={data.receiptNumber} />
        <Row label="Transaction ID" value={data.transactionId} />
        <Row label="Collection Date" value={data.collectionDate} />
        <Row label="Collection Time" value={data.collectionTime} />
        <Row label="Collected By" value={data.collectedBy} />

        {/* Notice Section */}
        <div className="h-1" />
        <Line><span className="font-bold text-xs">Notice Section</span></Line>
        <Sep />
        <div className="text-[11px] leading-[1.5]">
          <span className="font-bold">Important Notice:</span>
          <div className="h-0.5" />
          Please pay water bills before the due date.
          <div className="h-0.5" />
          Advance balances will be adjusted in future bills.
          <div className="h-0.5" />
          Keep this receipt for future reference.
        </div>

        {/* Footer */}
        <div className="h-1" />
        <Sep />
        <Center><span className="font-bold text-xs">Thank You</span></Center>
        <Center><span className="text-[11px]">Please Keep This Receipt Safe</span></Center>
        <Sep />

        <div className="h-0.5" />
        <Line>Municipality Contact:</Line>
        <Line>{data.contact}</Line>
        <div className="h-0.5" />
        <Line>Website:</Line>
        <Line>{data.website}</Line>

        {/* QR Code & Barcode */}
        <div className="flex justify-center gap-4 pt-2">
          {showQR && (
            <div className="flex flex-col items-center">
              <canvas ref={qrRef} />
              <span className="text-[9px] text-gray-500 mt-0.5">Scan to verify bill</span>
            </div>
          )}
          {showBarcode && (
            <div className="flex flex-col items-center">
              <canvas ref={barcodeRef} />
              <span className="text-[9px] text-gray-500 mt-0.5">Receipt No: {data.receiptNumber}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
