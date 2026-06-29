/**
 * Centralized Receipt Printer Component
 * Standardized thermal receipt format for all bills, payments, and receipts
 */

export interface ReceiptData {
  // Receipt/Bill identification
  receiptNo?: string
  billNo?: string
  date: string
  time: string

  // Consumer information
  consumerId: string
  consumerName: string
  mobile: string
  address: string
  ward: string

  // Meter information
  meterNo: string
  meterSize: string

  // Reading details
  previousReading: number
  currentReading: number
  consumedUnit: number
  meterStatus: string

  // Bill breakdown
  minimumCharge: number
  consumptionCharge: number
  serviceCharge: number
  vatTax: number
  currentBill: number
  penalty?: number
  previousDue: number
  advanceAdjustment?: number
  totalPayable: number

  // Payment details (for paid receipts)
  paymentMethod?: string
  amountPaid?: number
  dueAmount?: number
  advanceAmount?: number
  collectedBy?: string
  transactionId?: string

  // Status
  paymentStatus: 'PAID' | 'UNPAID' | 'PARTIAL'
}

/**
 * Builds the standardized receipt HTML
 */
function buildReceiptHtml(data: ReceiptData, t: (key: string, replacements?: Record<string, string | number>) => string): string {
  const r = (label: string, value: string | number, bold = false) => {
    return `<div class="row${bold ? ' bold' : ''}"><span>${label}</span><span>${value}</span></div>`
  }
  const dash = () => '<hr class="dash"/>'
  const line = () => '<hr class="line"/>'
  const sec = (title: string) => `<div class="sec-hdr">${title}</div>`

  const isPaid = data.paymentStatus === 'PAID'
  const isUnpaid = data.paymentStatus === 'UNPAID'

  return `
    <div class="center bold" style="font-size:13px;">WATER SUPPLY OFFICE</div>
    <div class="center" style="font-size:10px;color:#555;">Sample Municipality</div>
    <div class="center bold" style="font-size:12px;letter-spacing:3px;margin-top:4px;">
      ${isPaid ? t('readingPaymentReceipt') : t('waterBill')}
    </div>
    ${line()}
    ${data.receiptNo ? r(t('receiptNumber'), data.receiptNo) : ''}
    ${data.billNo ? r(t('billNumber'), data.billNo) : ''}
    ${r(t('date'), data.date)}
    ${r(t('time'), data.time)}
    ${dash()}
    ${r(t('consumerId'), data.consumerId)}
    ${r(t('consumerName'), data.consumerName)}
    ${r(t('mobileNumber'), data.mobile)}
    ${r(t('address'), data.address)}
    ${r(t('ward'), data.ward)}
    ${dash()}
    ${r(t('meterNumber'), data.meterNo)}
    ${r(t('meterSize'), data.meterSize)}
    ${sec(t('readingDetails'))}
    ${r(t('previousReading'), String(data.previousReading))}
    ${r(t('currentReading'), String(data.currentReading))}
    ${r(t('consumption'), String(data.consumedUnit))}
    ${r('Meter Status', data.meterStatus.toUpperCase())}
    ${sec(t('billDetails'))}
    ${r(t('minimumCharge'), `Rs ${data.minimumCharge.toFixed(2)}`)}
    ${r(t('consumptionCharge'), `Rs ${data.consumptionCharge.toFixed(2)}`)}
    ${r(t('serviceCharge'), `Rs ${data.serviceCharge.toFixed(2)}`)}
    ${r('VAT / Tax', `Rs ${data.vatTax.toFixed(2)}`)}
    ${dash()}
    ${r(t('currentBill'), `Rs ${data.currentBill.toFixed(2)}`)}
    ${r(t('previousDue'), `Rs ${data.previousDue.toFixed(2)}`)}
    ${r(t('advanceAdjustment'), `Rs ${(data.advanceAdjustment || 0).toFixed(2)}`)}
    ${line()}
    ${r(t('totalPayable'), `Rs.${data.totalPayable.toFixed(2)}`, true)}
    ${sec(t('paymentStatus'))}
    <div class="center bold ${isPaid ? 'green' : 'red'} big" style="padding:4px 0">${data.paymentStatus}</div>
    ${isPaid && data.paymentMethod ? `
      ${sec(t('paymentDetails'))}
      ${r(t('paymentMethod'), data.paymentMethod)}
      ${r(t('amountPaid'), `Rs.${(data.amountPaid || 0).toFixed(2)}`, true)}
      ${r(t('dueAmount'), `Rs.${(data.dueAmount || 0).toFixed(2)}`)}
      ${r(t('advanceAmount'), `Rs.${(data.advanceAmount || 0).toFixed(2)}`)}
      ${dash()}
      ${data.collectedBy ? r(t('collectedBy'), data.collectedBy) : ''}
      ${data.transactionId ? r(t('transactionId'), data.transactionId) : ''}
    ` : ''}
    ${isUnpaid ? `
      ${dash()}
      ${r(t('dueAmount'), `Rs.${data.totalPayable.toFixed(2)}`)}
      ${dash()}
      <div style="font-size:10px;text-align:center;margin-top:4px">Please pay before due date.</div>
      <div style="font-size:10px;text-align:center">Thank you for your timely payment.</div>
    ` : ''}
    ${line()}
    <div class="center bold" style="font-size:14px;letter-spacing:5px;">THANK YOU</div>
    <div class="center" style="font-size:10px;color:#555;margin-top:3px;">
      ${isPaid ? t('keepReceiptSafe') : t('keepBillFuture')}
    </div>
  `
}

/**
 * Opens a print preview window with the receipt
 */
export function printReceipt(data: ReceiptData, t: (key: string, replacements?: Record<string, string | number>) => string): void {
  const html = buildReceiptHtml(data, t)
  const w = window.open('', '_blank', 'width=400,height=700')
  if (!w) return

  w.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8"/>
    <title>${data.paymentStatus === 'PAID' ? t('readingPaymentReceipt') : t('waterBill')}</title>
    <style>
      @page { size: 80mm auto; margin: 0; }
      * { margin:0; padding:0; box-sizing:border-box; }
      html, body { 
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        background: #f5f5f5;
      }
      body { 
        font-family:'Courier New',monospace; 
        font-size:11px; 
        color:#000; 
        padding: 20px;
      }
      .receipt-container {
        width: 80mm;
        max-width: 80mm;
        background: #fff;
        padding: 12px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      .center { text-align:center; }
      .bold   { font-weight:bold; }
      .row    { display:flex; justify-content:space-between; line-height:1.8; }
      .sec-hdr{ text-align:center; font-weight:bold; font-size:11px;
                border-top:1px solid #000; border-bottom:1px solid #000;
                margin:4px 0; padding:2px 0; letter-spacing: 2px; }
      .dash   { border:none; border-top:1px dashed #000; margin:4px 0; }
      .line   { border:none; border-top:1px solid #000; margin:4px 0; }
      .green  { color:#15803d; }
      .red    { color:#b91c1c; }
      .big    { font-size:20px; font-weight:900; letter-spacing:4px; }
      @media print {
        html, body { background: #fff; padding: 0; }
        .receipt-container { box-shadow: none; padding: 8px; }
        @page { size: 80mm auto; margin: 0; }
      }
    </style>
  </head><body><div class="receipt-container">${html}</div></body></html>`)
  
  w.document.close()
  w.focus()
  setTimeout(() => { w.print(); w.close() }, 300)
}

/**
 * Helper function to format date
 */
export function formatReceiptDate(dateStr: string): string {
  const d = new Date(dateStr)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${d.getDate()}-${months[d.getMonth()]}-${d.getFullYear()}`
}

/**
 * Helper function to format time
 */
export function formatReceiptTime(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}
