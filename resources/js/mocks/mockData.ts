import type { Bill, Complaint, Consumer, MeterReading, Payment, User } from '@/types'

export const MOCK_CONSUMER: Consumer = {
  id: 1,
  consumer_code: 'CNS-DEMO001',
  name: 'Ram Bahadur Thapa',
  citizenship_number: '12345678901',
  phone: '9841234567',
  email: 'consumer@swms.gov.np',
  address: 'Ward 3, Main Road',
  ward_number: '3',
  municipality: 'Sample Municipality',
  district: 'Kathmandu',
  province: 'Bagmati',
  connection_type: 'domestic',
  connection_status: 'active',
  connection_date: '2024-01-15',
  latitude: null,
  longitude: null,
  profile_photo: null,
  province_id: null,
  district_id: null,
  palika_id: null,
  ward_no: null,
  ward_id: null,
  ward_name: null,
  area_name: null,
  created_at: '2024-01-15T00:00:00Z',
}

export const MOCK_USERS: Record<string, { password: string; user: User }> = {
  'superadmin@swms.gov.np': {
    password: 'superadmin123',
    user: {
      id: 0,
      name: 'Platform Super Admin',
      email: 'superadmin@swms.gov.np',
      phone: null,
      role: 'super_admin',
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      organization_id: null,
    },
  },
  'admin@swms.gov.np': {
    password: 'admin123',
    user: {
      id: 1,
      name: 'System Administrator',
      email: 'admin@swms.gov.np',
      phone: '014567890',
      role: 'admin',
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      organization_id: 1,
    },
  },
  'reader@swms.gov.np': {
    password: 'reader123',
    user: {
      id: 2,
      name: 'Hari Meter Reader',
      email: 'reader@swms.gov.np',
      phone: '9841111111',
      role: 'meter_reader',
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
    },
  },
  'consumer@swms.gov.np': {
    password: 'consumer123',
    user: {
      id: 3,
      name: MOCK_CONSUMER.name,
      email: 'consumer@swms.gov.np',
      phone: MOCK_CONSUMER.phone,
      role: 'citizen',
      is_active: true,
      created_at: '2024-02-01T00:00:00Z',
    },
  },
}

const STORAGE_BILLS = 'swms_mock_bills_v2'
const STORAGE_PAYMENTS = 'swms_mock_payments_v2'
const STORAGE_COMPLAINTS = 'swms_mock_complaints'
const STORAGE_READINGS = 'swms_mock_readings'
const STORAGE_USERS = 'swms_mock_users'

function seedBills(): Bill[] {
  return ([
    {
      id: 101,
      bill_number: 'BILL-2081-0456',
      consumer_id: 1,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 120,
      current_reading: 135,
      consumption: 15,
      usage_charge: 750,
      service_charge: 100,
      penalty: 0,
      total_amount: 850,
      paid_amount: 0,
      due_amount: 850,
      status: 'unpaid',
      payment_method: null,
      paid_at: null,
      created_at: '2025-05-01T00:00:00Z',
    },
    {
      id: 100,
      bill_number: 'BILL-2081-0399',
      consumer_id: 1,
      billing_period_start: '2025-03-01',
      billing_period_end: '2025-03-31',
      due_date: '2025-04-15',
      previous_reading: 105,
      current_reading: 120,
      consumption: 15,
      usage_charge: 750,
      service_charge: 100,
      penalty: 0,
      total_amount: 850,
      paid_amount: 850,
      due_amount: 0,
      status: 'paid',
      payment_method: 'esewa',
      paid_at: '2025-04-10T10:00:00Z',
      created_at: '2025-04-01T00:00:00Z',
    },
    {
      id: 99,
      bill_number: 'BILL-2081-0312',
      consumer_id: 1,
      billing_period_start: '2025-02-01',
      billing_period_end: '2025-02-28',
      due_date: '2025-03-15',
      previous_reading: 88,
      current_reading: 105,
      consumption: 17,
      usage_charge: 850,
      service_charge: 100,
      penalty: 0,
      total_amount: 950,
      paid_amount: 950,
      due_amount: 0,
      status: 'paid',
      payment_method: 'khalti',
      paid_at: '2025-03-12T14:30:00Z',
      created_at: '2025-03-01T00:00:00Z',
    },
    // ── Consumer 2 – Sita Devi Sharma ────────────────────────────
    {
      id: 201,
      bill_number: 'BILL-2081-0501',
      consumer_id: 2,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 75,
      current_reading: 97,
      consumption: 22,
      usage_charge: 1100,
      service_charge: 100,
      penalty: 50,
      total_amount: 1250,
      paid_amount: 500,
      due_amount: 750,
      status: 'partial',
      payment_method: 'cash',
      paid_at: '2025-05-10T09:00:00Z',
      created_at: '2025-05-01T00:00:00Z',
    },
    {
      id: 200,
      bill_number: 'BILL-2081-0421',
      consumer_id: 2,
      billing_period_start: '2025-03-01',
      billing_period_end: '2025-03-31',
      due_date: '2025-04-15',
      previous_reading: 56,
      current_reading: 75,
      consumption: 19,
      usage_charge: 950,
      service_charge: 100,
      penalty: 0,
      total_amount: 1050,
      paid_amount: 1050,
      due_amount: 0,
      status: 'paid',
      payment_method: 'esewa',
      paid_at: '2025-04-08T11:30:00Z',
      created_at: '2025-04-01T00:00:00Z',
    },
    // ── Consumer 3 – Krishna General Store ──────────────────────
    {
      id: 301,
      bill_number: 'BILL-2081-0601',
      consumer_id: 3,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 1180,
      current_reading: 1240,
      consumption: 60,
      usage_charge: 3000,
      service_charge: 200,
      penalty: 150,
      total_amount: 3350,
      paid_amount: 0,
      due_amount: 3350,
      status: 'unpaid',
      payment_method: null,
      paid_at: null,
      created_at: '2025-05-01T00:00:00Z',
    },
    {
      id: 300,
      bill_number: 'BILL-2081-0531',
      consumer_id: 3,
      billing_period_start: '2025-03-01',
      billing_period_end: '2025-03-31',
      due_date: '2025-04-15',
      previous_reading: 1120,
      current_reading: 1180,
      consumption: 60,
      usage_charge: 3000,
      service_charge: 200,
      penalty: 0,
      total_amount: 3200,
      paid_amount: 3200,
      due_amount: 0,
      status: 'paid',
      payment_method: 'bank_transfer',
      paid_at: '2025-04-12T15:00:00Z',
      created_at: '2025-04-01T00:00:00Z',
    },
    // ── Consumer 4 – Gita Kumari Rai ────────────────────────────
    {
      id: 401,
      bill_number: 'BILL-2081-0701',
      consumer_id: 4,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 28,
      current_reading: 42,
      consumption: 14,
      usage_charge: 700,
      service_charge: 100,
      penalty: 0,
      total_amount: 800,
      paid_amount: 0,
      due_amount: 800,
      status: 'unpaid',
      payment_method: null,
      paid_at: null,
      created_at: '2025-05-01T00:00:00Z',
    },
    // ── Consumer 5 – Bishnu Kumar Karki ─────────────────────────
    {
      id: 501,
      bill_number: 'BILL-2081-0801',
      consumer_id: 5,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 310,
      current_reading: 345,
      consumption: 35,
      usage_charge: 1750,
      service_charge: 100,
      penalty: 200,
      total_amount: 2050,
      paid_amount: 0,
      due_amount: 2050,
      status: 'unpaid',
      payment_method: null,
      paid_at: null,
      created_at: '2025-05-01T00:00:00Z',
    },
    // ── Consumer 6 – Maya Tamang ─────────────────────────────────
    {
      id: 601,
      bill_number: 'BILL-2081-0901',
      consumer_id: 6,
      meter_reading_id: null,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 62,
      current_reading: 79,
      consumption: 17,
      usage_charge: 850,
      service_charge: 100,
      penalty: 0,
      total_amount: 950,
      paid_amount: 0,
      due_amount: 950,
      status: 'unpaid',
      payment_method: null,
      paid_at: null,
      created_at: '2025-05-01T00:00:00Z',
    },
    // ── Consumer 7 – Ramesh Bahadur Magar ───────────────────────
    {
      id: 701,
      bill_number: 'BILL-2081-1001',
      consumer_id: 7,
      meter_reading_id: null,
      billing_period_start: '2025-04-01',
      billing_period_end: '2025-04-30',
      due_date: '2025-05-15',
      previous_reading: 190,
      current_reading: 215,
      consumption: 25,
      usage_charge: 1250,
      service_charge: 100,
      penalty: 100,
      total_amount: 1450,
      paid_amount: 0,
      due_amount: 1450,
      status: 'unpaid',
      payment_method: null,
      paid_at: null,
      created_at: '2025-05-01T00:00:00Z',
    },
  ] as Bill[])
}

function seedPayments(): Payment[] {
  return [
    {
      id: 1,
      receipt_number: 'RCT-DEMO001',
      bill_id: 100,
      consumer_id: 1,
      amount: 850,
      payment_method: 'esewa',
      transaction_id: 'ESW-123456',
      payment_status: 'completed',
      payment_date: '2025-04-10',
    },
    {
      id: 2,
      receipt_number: 'RCT-DEMO002',
      bill_id: 99,
      consumer_id: 1,
      amount: 950,
      payment_method: 'khalti',
      transaction_id: 'KHT-789012',
      payment_status: 'completed',
      payment_date: '2025-03-12',
    },
    {
      id: 3,
      receipt_number: 'RCT-DEMO003',
      bill_id: 200,
      consumer_id: 2,
      amount: 1050,
      payment_method: 'esewa',
      transaction_id: 'ESW-234567',
      payment_status: 'completed',
      payment_date: '2025-04-08',
    },
    {
      id: 4,
      receipt_number: 'RCT-DEMO004',
      bill_id: 300,
      consumer_id: 3,
      amount: 3200,
      payment_method: 'bank_transfer',
      transaction_id: 'BANK-9988',
      payment_status: 'completed',
      payment_date: '2025-04-12',
    },
    {
      id: 5,
      receipt_number: 'RCT-DEMO005',
      bill_id: 201,
      consumer_id: 2,
      amount: 500,
      payment_method: 'cash',
      transaction_id: null,
      payment_status: 'completed',
      payment_date: '2025-05-10',
    },
  ]
}

function seedComplaints(): Complaint[] {
  return [
    {
      id: 1,
      ticket_number: 'TKT-DEMO001',
      consumer_id: 1,
      subject: 'Low water pressure',
      description: 'Pressure is very low in the morning hours.',
      category: 'supply',
      priority: 'medium',
      status: 'in_progress',
      assigned_to: 2,
      assigned_at: '2025-05-05T00:00:00Z',
      resolved_at: null,
      resolution_notes: null,
      province_id: null,
      district_id: null,
      palika_id: null,
      ward_no: null,
      ward_id: null,
      ward_name: null,
      created_at: '2025-05-01T00:00:00Z',
    },
    {
      id: 2,
      ticket_number: 'TKT-DEMO002',
      consumer_id: 1,
      subject: 'Meter reading dispute',
      description: 'Last reading seems higher than actual usage.',
      category: 'billing',
      priority: 'low',
      status: 'resolved',
      assigned_to: null,
      assigned_at: null,
      resolved_at: '2025-04-20T00:00:00Z',
      resolution_notes: 'Re-read scheduled and bill adjusted.',
      province_id: null,
      district_id: null,
      palika_id: null,
      ward_no: null,
      ward_id: null,
      ward_name: null,
      created_at: '2025-04-15T00:00:00Z',
    },
  ]
}

function seedReadings(): MeterReading[] {
  return [
    {
      id: 1,
      meter_id: 1,
      consumer_id: 1,
      reader_id: 2,
      previous_reading: 120,
      current_reading: 135,
      consumption: 15,
      reading_date: '2025-04-28',
      meter_image: null,
      latitude: null,
      longitude: null,
      is_synced: true,
      source: 'web',
    },
    {
      id: 2,
      meter_id: 1,
      consumer_id: 1,
      reader_id: 2,
      previous_reading: 105,
      current_reading: 120,
      consumption: 15,
      reading_date: '2025-03-28',
      meter_image: null,
      latitude: null,
      longitude: null,
      is_synced: true,
      source: 'web',
    },
  ]
}

function load<T>(key: string, seed: () => T[]): T[] {
  const raw = localStorage.getItem(key)
  if (raw) return JSON.parse(raw) as T[]
  const data = seed()
  localStorage.setItem(key, JSON.stringify(data))
  return data
}

function save<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function getMockBills(): Bill[] {
  return load(STORAGE_BILLS, seedBills)
}

export function getMockPayments(): Payment[] {
  return load(STORAGE_PAYMENTS, seedPayments)
}

export function getMockComplaints(): Complaint[] {
  return load(STORAGE_COMPLAINTS, seedComplaints)
}

export function getMockReadings(): MeterReading[] {
  return load(STORAGE_READINGS, seedReadings)
}

export function getMockUsers(): Record<string, { password: string; user: User }> {
  const raw = localStorage.getItem(STORAGE_USERS)
  if (raw) return { ...MOCK_USERS, ...JSON.parse(raw) }
  return { ...MOCK_USERS }
}

export function saveMockUsers(users: Record<string, { password: string; user: User }>) {
  const custom = Object.fromEntries(
    Object.entries(users).filter(([email]) => !(email in MOCK_USERS))
  )
  localStorage.setItem(STORAGE_USERS, JSON.stringify(custom))
}

export function payMockBill(billId: number, amount: number, method: string, txnId?: string) {
  const bills = getMockBills()
  const bill = bills.find((b) => b.id === billId)
  if (!bill) return null

  const payments = getMockPayments()
  const payment: Payment = {
    id: Date.now(),
    receipt_number: `RCT-${Date.now()}`,
    bill_id: billId,
    consumer_id: bill.consumer_id,
    amount,
    payment_method: method,
    transaction_id: txnId ?? null,
    payment_status: 'completed',
    payment_date: new Date().toISOString().slice(0, 10),
  }
  payments.unshift(payment)
  save(STORAGE_PAYMENTS, payments)

  bill.paid_amount = amount
  bill.due_amount = Math.max(0, bill.total_amount - amount)
  bill.status = bill.due_amount === 0 ? 'paid' : 'partial'
  bill.payment_method = method
  bill.paid_at = new Date().toISOString()
  save(STORAGE_BILLS, bills)

  return payment
}

export function addMockComplaint(subject: string, description: string, category?: string) {
  const list = getMockComplaints()
  const complaint: Complaint = {
    id: Date.now(),
    ticket_number: `TKT-${Date.now().toString(36).toUpperCase()}`,
    consumer_id: 1,
    subject,
    description,
    category: category ?? 'general',
    priority: 'medium',
    status: 'pending',
    assigned_to: null,
    assigned_at: null,
    resolved_at: null,
    resolution_notes: null,
    province_id: null,
    district_id: null,
    palika_id: null,
    ward_no: null,
    ward_id: null,
    ward_name: null,
    created_at: new Date().toISOString(),
  }
  list.unshift(complaint)
  save(STORAGE_COMPLAINTS, list)
  return complaint
}

export function addMockReading(data: {
  consumer_code: string
  current_reading: number
  reading_date: string
}) {
  const list = getMockReadings()
  const prev = list[0]?.current_reading ?? 120
  const reading: MeterReading = {
    id: Date.now(),
    meter_id: 1,
    consumer_id: 1,
    reader_id: 2,
    previous_reading: prev,
    current_reading: data.current_reading,
    consumption: Math.max(0, data.current_reading - prev),
    reading_date: data.reading_date,
    meter_image: null,
    latitude: null,
    longitude: null,
    is_synced: true,
    source: 'web',
  }
  list.unshift(reading)
  save(STORAGE_READINGS, list)
  return reading
}

export function updateMockProfile(updates: Partial<Consumer> & { name?: string; phone?: string }) {
  Object.assign(MOCK_CONSUMER, updates)
  return MOCK_CONSUMER
}
