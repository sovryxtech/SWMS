export interface ReceiptData {
  organizationName: string
  municipalityName: string
  consumerId: string
  consumerName: string
  address: string
  mobile: string
  meterNumber: string
  meterSize: string
  readingMonth: string
  readingDate: string
  zone: string
  ward: string
  previousReading: number
  currentReading: number
  consumption: number
  meterStatus: string
  minimumCharge: number
  consumptionCharge: number
  serviceCharge: number
  vatTax: number
  currentBillAmount: number
  previousDue: number
  totalPayable: number
  paymentMethod: string
  amountPaid: number
  outstandingDue: number
  advanceAmount: number
  paymentStatus: string
  billNumber: string
  receiptNumber: string
  transactionId: string
  collectionDate: string
  collectionTime: string
  collectedBy: string
  contact: string
  website: string
}

const LINE_58 = 32
const LINE_80 = 48

function sep(w: number, char = '='): string {
  return char.repeat(w)
}

function centerLine(text: string, width: number): string {
  const t = text.length >= width ? text.slice(0, width - 2) : text
  const pad = Math.max(0, Math.floor((width - t.length) / 2))
  return ' '.repeat(pad) + t
}

function pair(label: string, value: string, width: number): string {
  const line = `${label} : ${value}`
  if (line.length <= width) return line
  const indent = '  '.repeat(Math.min(3, Math.floor(width / 8)))
  return `${label} :\n${indent}${value}`
}

function fmtRs(n: number): string {
  return `Rs. ${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
}

export function generateThermalText(data: ReceiptData, pw: '58mm' | '80mm' = '80mm'): string {
  const w = pw === '58mm' ? LINE_58 : LINE_80
  const ln: string[] = []

  const S = (c = '=') => ln.push(sep(w, c))
  const C = (t: string) => ln.push(centerLine(t, w))
  const L = (t = '') => ln.push(t)
  const P = (l: string, v: string | number) => {
    const val = typeof v === 'number' ? fmtRs(v) : String(v)
    ln.push(pair(l, val, w))
  }

  // Header
  S(); C(data.organizationName); C('Reading & Payment Receipt'); S(); L()
  C('Water Supply Department'); C(data.municipalityName); L()
  P('Receipt Type', 'Reading & Payment Receipt'); L()

  // Reading Information
  L('Reading Information'); L()
  P('Reading Month', data.readingMonth)
  P('Reading Date', `${data.readingDate} 08:15`)
  P('Zone', data.zone); P('Ward', data.ward); L()

  // Consumer Details
  L('Consumer Details'); S()
  P('Consumer ID', data.consumerId)
  P('Consumer Name', data.consumerName)
  P('Address', data.address)
  P('Mobile No', data.mobile)
  P('Meter No', data.meterNumber)
  P('Meter Size', data.meterSize); L()

  // Reading Details
  L('Reading Details'); S()
  P('Previous Reading', String(data.previousReading))
  P('Current Reading', String(data.currentReading))
  P('Consumption Unit', String(data.consumption))
  P('Meter Status', data.meterStatus.toUpperCase()); L()

  // Bill Details
  L('Bill Details'); S()
  P('Minimum Charge', data.minimumCharge)
  P('Consumption Charge', data.consumptionCharge)
  P('Service Charge', data.serviceCharge)
  P('VAT/Tax', data.vatTax)
  P('Current Bill Amount', data.currentBillAmount); L()

  // Outstanding Details
  L('Outstanding Details'); L()
  P('Previous Due Amount', data.previousDue)
  P('Total Payable Amount', data.totalPayable); L()

  // Payment Details
  L('Payment Details'); S()
  P('Payment Method', data.paymentMethod.toUpperCase())
  P('Amount Paid', data.amountPaid)
  P('Outstanding Due', data.outstandingDue)
  P('Advance Amount', data.advanceAmount)
  P('Payment Status', data.paymentStatus); L()

  // Receipt Information
  L('Receipt Information'); S()
  P('Bill No', data.billNumber)
  P('Receipt No', data.receiptNumber)
  P('Transaction ID', data.transactionId)
  P('Collection Date', data.collectionDate)
  P('Collection Time', data.collectionTime)
  P('Collected By', data.collectedBy); L()

  // Notice Section
  L('Notice Section'); S()
  L('Important Notice:'); L()
  L('Please pay water bills before the due date.'); L()
  L('Advance balances will be adjusted in future bills.'); L()
  L('Keep this receipt for future reference.'); L()

  // Footer
  L('Footer'); S()
  C('Thank You'); C('Please Keep This Receipt Safe'); S(); L()
  L('Municipality Contact:'); L(data.contact); L()
  L('Website:'); L(data.website); L()

  return ln.join('\n')
}

export function generateEscPosBytes(text: string): Uint8Array {
  const enc = new TextEncoder()
  const parts: Uint8Array[] = []
  const P = (s: string) => parts.push(enc.encode(s))
  P('\x1B\x40')            // Initialize
  P('\x1B\x61\x01')        // Center align
  P(text)
  P('\x1B\x61\x00')        // Left align
  P('\x1B\x64\x04')        // Feed 4 lines
  P('\x1D\x56\x01')        // Partial cut

  let total = 0
  for (const p of parts) total += p.length
  const buf = new Uint8Array(total)
  let off = 0
  for (const p of parts) { buf.set(p, off); off += p.length }
  return buf
}

export async function printBluetooth(data: ReceiptData, pw: '58mm' | '80mm' = '80mm'): Promise<void> {
  if (!(navigator as any).bluetooth) throw new Error('Bluetooth not available')
  const text = generateThermalText(data, pw)
  const bytes = generateEscPosBytes(text)

  const device = await (navigator as any).bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: ['00001101-0000-1000-8000-00805f9b34fb'],
  })

  const server = await device.gatt!.connect()
  const service = await server.getPrimaryService('00001101-0000-1000-8000-00805f9b34fb')
  const chars = await service.getCharacteristics()
  if (!chars.length) throw new Error('No writable characteristic found')

  const char = chars[0]
  const chunk = 512
  for (let i = 0; i < bytes.length; i += chunk) {
    await char.writeValue(bytes.slice(i, i + chunk))
  }
  device.gatt?.disconnect()
}

export function formatNepaliMonth(dateStr: string): string {
  const m = ['Baisakh', 'Jestha', 'Ashad', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra']
  const d = new Date(dateStr)
  const ny = d.getFullYear() + 57
  return `${m[d.getMonth()]} ${ny}`
}

export function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${d.getDate()}-${months[d.getMonth()]}-${d.getFullYear()}`
}

export function formatDisplayTime(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export function buildReceiptData(opts: {
  consumerId: string
  consumerName: string
  address: string
  mobile: string
  meterNumber: string
  municipality: string
  ward: string
  previousReading: number
  currentReading: number
  consumption: number
  meterStatus: string
  minimumCharge: number
  consumptionCharge: number
  serviceCharge: number
  vatTax: number
  currentBillAmount: number
  previousDue: number
  totalPayable: number
  paymentMethod: string
  amountPaid: number
  billNumber: string
  receiptNumber: string
  transactionId: string
  paymentDate: string           // ISO timestamp or date string
  collectedBy: string
}): ReceiptData {
  const advance = Math.max(0, opts.amountPaid - opts.totalPayable)
  const outstanding = Math.max(0, opts.totalPayable - opts.amountPaid)
  const status = outstanding === 0 && opts.amountPaid >= opts.totalPayable ? 'PAID' : 'PARTIAL'

  return {
    organizationName: 'WATER SUPPLY OFFICE',
    municipalityName: opts.municipality || 'Sample Municipality',
    consumerId: opts.consumerId,
    consumerName: opts.consumerName,
    address: opts.address,
    mobile: opts.mobile,
    meterNumber: opts.meterNumber,
    meterSize: '15 mm',
    readingMonth: formatNepaliMonth(opts.paymentDate),
    readingDate: opts.paymentDate.slice(0, 10),
    zone: '13',
    ward: opts.ward,
    previousReading: opts.previousReading,
    currentReading: opts.currentReading,
    consumption: opts.consumption,
    meterStatus: opts.meterStatus,
    minimumCharge: opts.minimumCharge,
    consumptionCharge: opts.consumptionCharge,
    serviceCharge: opts.serviceCharge,
    vatTax: opts.vatTax,
    currentBillAmount: opts.currentBillAmount,
    previousDue: opts.previousDue,
    totalPayable: opts.totalPayable,
    paymentMethod: opts.paymentMethod,
    amountPaid: opts.amountPaid,
    outstandingDue: outstanding,
    advanceAmount: advance,
    paymentStatus: status,
    billNumber: opts.billNumber,
    receiptNumber: opts.receiptNumber,
    transactionId: opts.transactionId,
    collectionDate: formatDisplayDate(opts.paymentDate),
    collectionTime: formatDisplayTime(opts.paymentDate),
    collectedBy: opts.collectedBy,
    contact: '9800000000',
    website: 'www.watersupply.gov.np',
  }
}
