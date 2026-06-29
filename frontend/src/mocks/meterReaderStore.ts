import type { Bill, Consumer, Meter, MeterReading } from "@/types";
import { getMockBills, getMockReadings, MOCK_CONSUMER } from "./mockData";

const STORAGE_METERS = "swms_mock_meters_v2";
const STORAGE_CONSUMERS_MR = "swms_mock_consumers_mr_v2";
const STORAGE_PENDING = "swms_mr_pending_sync";

export interface FieldReadingPayload {
  consumer_id: number;
  consumer_code: string;
  meter_id: number;
  previous_reading: number;
  current_reading: number;
  reading_date: string;
  meter_image: string | null;
  latitude: number | null;
  longitude: number | null;
  generate_bill: boolean;
}

export interface PendingFieldReading extends FieldReadingPayload {
  local_id: string;
  consumption: number;
  created_at: string;
  synced: boolean;
  bill_generated: boolean;
  bill_id?: number;
  bill_number?: string;
  total_amount?: number;
}

function seedConsumers(): Consumer[] {
  return ([
    MOCK_CONSUMER,
    {
      id: 2,
      consumer_code: "CNS-DEMO002",
      name: "Sita Devi Sharma",
      citizenship_number: "98765432101",
      phone: "9812345678",
      email: "sita@example.com",
      address: "Ward 2, Lakeside Road",
      ward_number: "2",
      municipality: "Sample Municipality",
      district: "Kathmandu",
      province: "Bagmati",
      connection_type: "domestic",
      connection_status: "active",
      connection_date: "2023-06-01",
      latitude: null,
      longitude: null,
      created_at: "2023-06-01T00:00:00Z",
    },
    {
      id: 3,
      consumer_code: "CNS-WARD4-108",
      name: "Krishna General Store",
      citizenship_number: null,
      phone: "9851023456",
      email: null,
      address: "Ward 4, Market Chowk",
      ward_number: "4",
      municipality: "Sample Municipality",
      district: "Kathmandu",
      province: "Bagmati",
      connection_type: "commercial",
      connection_status: "active",
      connection_date: "2022-11-20",
      latitude: null,
      longitude: null,
      created_at: "2022-11-20T00:00:00Z",
    },
    {
      id: 4,
      consumer_code: "CNS-WARD1-022",
      name: "Gita Kumari Rai",
      citizenship_number: "11223344556",
      phone: "9800112233",
      email: null,
      address: "Ward 1, Hillside Tole",
      ward_number: "1",
      municipality: "Sample Municipality",
      district: "Kathmandu",
      province: "Bagmati",
      connection_type: "domestic",
      connection_status: "active",
      connection_date: "2024-03-10",
      latitude: null,
      longitude: null,
      created_at: "2024-03-10T00:00:00Z",
    },
    {
      id: 5,
      consumer_code: "CNS-WARD3-045",
      name: "Bishnu Kumar Karki",
      citizenship_number: "22334455667",
      phone: "9851098765",
      email: "bishnu@example.com",
      address: "Ward 3, Shanti Nagar",
      ward_number: "3",
      municipality: "Sample Municipality",
      district: "Kathmandu",
      province: "Bagmati",
      connection_type: "domestic",
      connection_status: "active",
      connection_date: "2023-08-15",
      latitude: null,
      longitude: null,
      created_at: "2023-08-15T00:00:00Z",
    },
    {
      id: 6,
      consumer_code: "CNS-WARD5-077",
      name: "Maya Tamang",
      citizenship_number: "33445566778",
      phone: "9841567890",
      email: null,
      address: "Ward 5, Riverside Road",
      ward_number: "5",
      municipality: "Sample Municipality",
      district: "Kathmandu",
      province: "Bagmati",
      connection_type: "domestic",
      connection_status: "active",
      connection_date: "2023-11-01",
      latitude: null,
      longitude: null,
      created_at: "2023-11-01T00:00:00Z",
    },
    {
      id: 7,
      consumer_code: "CNS-WARD6-091",
      name: "Ramesh Bahadur Magar",
      citizenship_number: "44556677889",
      phone: "9808123456",
      email: null,
      address: "Ward 6, Upper Colony",
      ward_number: "6",
      municipality: "Sample Municipality",
      district: "Kathmandu",
      province: "Bagmati",
      connection_type: "domestic",
      connection_status: "active",
      connection_date: "2022-05-20",
      latitude: null,
      longitude: null,
      created_at: "2022-05-20T00:00:00Z",
    },
  ] as Consumer[]);
}

function seedMeters(): Meter[] {
  return ([
    {
      id: 1,
      meter_number: "MTR-2024-0001",
      consumer_id: 1,
      meter_type: "digital",
      initial_reading: 0,
      current_reading: 135,
      installation_date: "2024-01-15",
      last_reading_date: "2025-04-28",
      status: "active",
    },
    {
      id: 2,
      meter_number: "MTR-2023-0042",
      consumer_id: 2,
      meter_type: "digital",
      initial_reading: 0,
      current_reading: 89,
      installation_date: "2023-06-01",
      last_reading_date: "2025-03-28",
      status: "active",
    },
    {
      id: 3,
      meter_number: "MTR-2022-0118",
      consumer_id: 3,
      meter_type: "analog",
      initial_reading: 0,
      current_reading: 1240,
      installation_date: "2022-11-20",
      last_reading_date: "2025-04-15",
      status: "active",
    },
    {
      id: 4,
      meter_number: "MTR-2024-0008",
      consumer_id: 4,
      meter_type: "digital",
      initial_reading: 0,
      current_reading: 42,
      installation_date: "2024-03-10",
      last_reading_date: "2025-04-20",
      status: "active",
    },
    {
      id: 5,
      meter_number: "MTR-2023-0065",
      consumer_id: 5,
      meter_type: "digital",
      initial_reading: 0,
      current_reading: 345,
      installation_date: "2023-08-15",
      last_reading_date: "2025-04-22",
      status: "active",
    },
    {
      id: 6,
      meter_number: "MTR-2023-0099",
      consumer_id: 6,
      meter_type: "digital",
      initial_reading: 0,
      current_reading: 79,
      installation_date: "2023-11-01",
      last_reading_date: "2025-04-25",
      status: "active",
    },
    {
      id: 7,
      meter_number: "MTR-2022-0034",
      consumer_id: 7,
      meter_type: "analog",
      initial_reading: 0,
      current_reading: 215,
      installation_date: "2022-05-20",
      last_reading_date: "2025-04-18",
      status: "active",
    },
  ] as Meter[]);
}

function loadList<T>(key: string, seed: () => T[]): T[] {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw) as T[];
  const data = seed();
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

function saveList<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getMeterReaderConsumers(): Consumer[] {
  return loadList(STORAGE_CONSUMERS_MR, seedConsumers);
}

export function getMeters(): Meter[] {
  return loadList(STORAGE_METERS, seedMeters);
}

export function searchConsumers(query: string): Consumer[] {
  const q = query.trim().toLowerCase();
  if (!q) return getMeterReaderConsumers();
  return getMeterReaderConsumers().filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.consumer_code.toLowerCase().includes(q) ||
      c.phone?.includes(q) ||
      c.ward_number?.includes(q),
  );
}

export function getConsumerByCode(code: string): Consumer | undefined {
  return getMeterReaderConsumers().find(
    (c) => c.consumer_code.toLowerCase() === code.trim().toLowerCase(),
  );
}

export function getMeterByConsumerId(consumerId: number): Meter | undefined {
  return getMeters().find((m) => m.consumer_id === consumerId);
}

export function getLastReadingForConsumer(
  consumerId: number,
): MeterReading | null {
  const readings = getMockReadings()
    .filter((r) => r.consumer_id === consumerId)
    .sort((a, b) => b.reading_date.localeCompare(a.reading_date));
  return readings[0] ?? null;
}

export function getPreviousReadingValue(consumerId: number): number {
  const last = getLastReadingForConsumer(consumerId);
  if (last) return last.current_reading;
  const meter = getMeterByConsumerId(consumerId);
  return meter?.current_reading ?? 0;
}

export function getPendingReadings(): PendingFieldReading[] {
  const raw = localStorage.getItem(STORAGE_PENDING);
  return raw ? (JSON.parse(raw) as PendingFieldReading[]) : [];
}

function savePending(items: PendingFieldReading[]) {
  localStorage.setItem(STORAGE_PENDING, JSON.stringify(items));
}

import { getLocalSetting } from "@/services/settings";

const DEFAULT_RATE_PER_UNIT = 6;
const DEFAULT_SERVICE_CHARGE = 100;
const DEFAULT_METER_RENT = 50;
const DEFAULT_MINIMUM_CHARGE = 50;

export function calculateBillAmount(
  consumption: number,
  connectionType: string,
) {
  // Try to read billing defaults from settings (synchronous local fallback)
  const billingDefaults = (getLocalSetting("billing.defaults") as any) ?? {};

  const ratePerUnit =
    typeof billingDefaults.rate_per_unit === "number"
      ? billingDefaults.rate_per_unit
      : DEFAULT_RATE_PER_UNIT;
  const serviceCharge =
    typeof billingDefaults.service_charge === "number"
      ? billingDefaults.service_charge
      : DEFAULT_SERVICE_CHARGE;
  const meterRent =
    typeof billingDefaults.meter_rent === "number"
      ? billingDefaults.meter_rent
      : DEFAULT_METER_RENT;
  const minimumCharge =
    typeof billingDefaults.minimum_charge === "number"
      ? billingDefaults.minimum_charge
      : DEFAULT_MINIMUM_CHARGE;

  const multiplier = connectionType === "commercial" ? 1.5 : 1;
  const usage = consumption * ratePerUnit * multiplier;
  const usageCharge = Math.round(usage);

  // Basic subtotal before applying minimum charge
  const subtotal = usageCharge + serviceCharge + meterRent;

  const totalAmount = Math.round(Math.max(subtotal, minimumCharge));

  return {
    usage_charge: usageCharge,
    service_charge: serviceCharge,
    meter_rent: meterRent,
    minimum_charge: minimumCharge,
    total_amount: totalAmount,
  };
}

export function generateBillForReading(
  payload: FieldReadingPayload,
  consumption: number,
  connectionType: string,
): { bill_id: number; bill_number: string; total_amount: number; bill: Bill } {
  const amounts = calculateBillAmount(consumption, connectionType);
  const bills = getMockBills();
  const bill: Bill = {
    id: Date.now(),
    bill_number: `BILL-${new Date().getFullYear()}-${String(bills.length + 1).padStart(4, "0")}`,
    consumer_id: payload.consumer_id,
    meter_reading_id: null,
    billing_period_start: payload.reading_date.slice(0, 8) + "01",
    billing_period_end: payload.reading_date,
    due_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
    previous_reading: payload.previous_reading,
    current_reading: payload.current_reading,
    consumption,
    usage_charge: amounts.usage_charge,
    service_charge: amounts.service_charge,
    penalty: 0,
    total_amount: amounts.total_amount,
    paid_amount: 0,
    due_amount: amounts.total_amount,
    status: "unpaid",
    payment_method: null,
    paid_at: null,
    created_at: new Date().toISOString(),
  };
  bills.unshift(bill);
  localStorage.setItem("swms_mock_bills", JSON.stringify(bills));
  return {
    bill_id: bill.id,
    bill_number: bill.bill_number,
    total_amount: bill.total_amount,
    bill,
  };
}

export function saveFieldReading(
  payload: FieldReadingPayload,
  options: { forceOffline?: boolean; online?: boolean },
): PendingFieldReading {
  const consumption = Math.max(
    0,
    payload.current_reading - payload.previous_reading,
  );
  const online = options.online ?? navigator.onLine;
  const shouldQueue = options.forceOffline || !online;

  const entry: PendingFieldReading = {
    ...payload,
    local_id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    consumption,
    created_at: new Date().toISOString(),
    synced: false,
    bill_generated: false,
  };

  if (payload.generate_bill) {
    const consumer = getMeterReaderConsumers().find(
      (c) => c.id === payload.consumer_id,
    );
    const billResult = generateBillForReading(
      payload,
      consumption,
      consumer?.connection_type ?? "domestic",
    );
    entry.bill_generated = true;
    entry.bill_id = billResult.bill_id;
    entry.bill_number = billResult.bill_number;
    entry.total_amount = billResult.total_amount;
  }

  if (shouldQueue) {
    const pending = getPendingReadings();
    pending.unshift(entry);
    savePending(pending);
    return entry;
  }

  applyReadingToStore(entry);
  entry.synced = true;
  return entry;
}

function applyReadingToStore(entry: PendingFieldReading) {
  const readings = getMockReadings();
  const reading: MeterReading = {
    id: Date.now(),
    meter_id: entry.meter_id,
    consumer_id: entry.consumer_id,
    reader_id: 2,
    previous_reading: entry.previous_reading,
    current_reading: entry.current_reading,
    consumption: entry.consumption,
    reading_date: entry.reading_date,
    meter_image: entry.meter_image,
    latitude: entry.latitude,
    longitude: entry.longitude,
    is_synced: true,
    source: "pos",
  };
  readings.unshift(reading);
  localStorage.setItem("swms_mock_readings", JSON.stringify(readings));

  const meters = getMeters();
  const meter = meters.find((m) => m.id === entry.meter_id);
  if (meter) {
    meter.current_reading = entry.current_reading;
    meter.last_reading_date = entry.reading_date;
    saveList(STORAGE_METERS, meters);
  }
}

export function syncPendingReadings(): { synced: number; failed: number } {
  const pending = getPendingReadings().filter((p) => !p.synced);
  let synced = 0;
  let failed = 0;

  for (const item of pending) {
    try {
      applyReadingToStore(item);
      item.synced = true;
      synced++;
    } catch {
      failed++;
    }
  }

  const remaining = getPendingReadings().map((p) => {
    const match = pending.find((x) => x.local_id === p.local_id);
    return match?.synced ? { ...p, synced: true } : p;
  });

  savePending(remaining.filter((p) => !p.synced));
  recordSync({ synced, failed });
  return { synced, failed };
}

export function getUnsyncedCount(): number {
  return getPendingReadings().filter((p) => !p.synced).length;
}

export function getOutstandingDue(consumerId: number): number {
  const bills = getMockBills().filter(
    (b) => b.consumer_id === consumerId && b.status !== "paid",
  );
  return bills.reduce((sum, b) => sum + b.due_amount, 0);
}

export function getBillingInfo(consumerId: number) {
  const readings = getMockReadings()
    .filter((r) => r.consumer_id === consumerId)
    .sort((a, b) => b.reading_date.localeCompare(a.reading_date));
  const lastReading = readings[0] ?? null;
  const bills = getMockBills()
    .filter((b) => b.consumer_id === consumerId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const lastBill = bills[0] ?? null;
  return {
    previousReading: lastReading?.current_reading ?? 0,
    lastReadingDate: lastReading?.reading_date ?? null,
    outstandingDue: getOutstandingDue(consumerId),
    lastBill,
  };
}

export function isAbnormalConsumption(
  consumerId: number,
  currentConsumption: number,
): boolean {
  const readings = getMockReadings().filter(
    (r) => r.consumer_id === consumerId,
  );
  if (readings.length < 2) return false;
  const avg = readings.reduce((s, r) => s + r.consumption, 0) / readings.length;
  return avg > 0 && currentConsumption > avg * 3;
}

export function getAverageConsumption(consumerId: number): number {
  const readings = getMockReadings().filter(
    (r) => r.consumer_id === consumerId,
  );
  if (readings.length === 0) return 0;
  return Math.round(
    readings.reduce((s, r) => s + r.consumption, 0) / readings.length,
  );
}

export function getTodayStats() {
  const today = new Date().toISOString().slice(0, 10);
  const readings = getMockReadings();
  const todayReadings = readings.filter((r) => r.reading_date === today);
  const consumers = getMeterReaderConsumers();
  return {
    totalAssigned: consumers.length,
    completed: todayReadings.length,
    pending: Math.max(0, consumers.length - todayReadings.length),
    online: navigator.onLine,
  };
}

export function getMockPayments() {
  const raw = localStorage.getItem("swms_mock_payments");
  return raw ? JSON.parse(raw) : [];
}

export function getSyncHistory() {
  const raw = localStorage.getItem("swms_mock_sync_history");
  return raw ? JSON.parse(raw) : [];
}

export function recordSync(result: { synced: number; failed: number }) {
  const history = getSyncHistory();
  history.unshift({
    id: Date.now(),
    timestamp: new Date().toISOString(),
    synced: result.synced,
    failed: result.failed,
  });
  localStorage.setItem(
    "swms_mock_sync_history",
    JSON.stringify(history.slice(0, 50)),
  );
}

export function findConsumerByMeter(meterNumber: string): Consumer | undefined {
  const meters = getMeters();
  const meter = meters.find((m) =>
    m.meter_number.toLowerCase().includes(meterNumber.toLowerCase()),
  );
  if (!meter) return undefined;
  return getMeterReaderConsumers().find((c) => c.id === meter.consumer_id);
}
