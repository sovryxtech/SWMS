/**
 * ConsumerQRPaymentPage
 * Public entry reached by scanning a bill QR code.
 * Shows full breakdown: current bill + previous due + penalty = total payable
 * Flow: scan → see bill details → login → /consumer/payments?bill_id=X
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, CreditCard, CheckCircle2, QrCode, Droplets } from 'lucide-react';
import apiClient from '@/api/client';
import { useAppSelector } from '@/hooks';

interface BillData {
  id: number;
  bill_number: string;
  consumer: { name: string; consumer_code: string; phone: string };
  total_amount: number;
  due_amount: number;
  paid_amount: number;
  status: string;
  due_date: string;
  consumption: number;
  usage_charge: number;
  service_charge: number;
  tax_amount: number;
  penalty: number;
  previous_due: number;
  total_payable: number;
}

export default function ConsumerQRPaymentPage() {
  const { qrToken } = useParams<{ qrToken: string }>();
  const navigate = useNavigate();
  const user = useAppSelector((s: any) => s.auth?.user);

  const [bill, setBill] = useState<BillData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!qrToken) { setError('Invalid QR code.'); setLoading(false); return; }
    loadBill();
  }, [qrToken]);

  const loadBill = async () => {
    try {
      const res = await apiClient.get(`/qr-payment/bill/${qrToken}`);
      const data = res.data?.data ?? res.data;
      setBill(data);
    } catch (err: any) {
      if (err.response?.status === 404) setError('QR code not found or expired.');
      else if (err.response?.status === 410) setError('This QR code has expired. Please contact the office.');
      else setError(err.response?.data?.message ?? 'Failed to load bill.');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = () => {
    if (!bill) return;
    if (!user) {
      navigate(`/consumer/login?returnUrl=/consumer/pay/${qrToken}`);
      return;
    }
    navigate(`/consumer/payments?bill_id=${bill.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Loading bill…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
        <div className="max-w-sm w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mx-auto mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-2">QR Code Invalid</h2>
          <p className="text-sm text-slate-500 mb-6">{error}</p>
          <button onClick={() => navigate('/consumer/login')}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!bill) return null;

  const isPaid    = bill.status === 'paid';
  const isOverdue = bill.status === 'overdue';
  const previousDue  = Number(bill.previous_due ?? 0);
  const currentDue   = Number(bill.due_amount ?? 0);
  const totalPayable = Number(bill.total_payable ?? (currentDue + previousDue));

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <div className="bg-blue-600 px-4 py-5 text-white text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Droplets className="h-5 w-5" />
          <span className="text-sm font-bold uppercase tracking-widest">Water Supply Office</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <QrCode className="h-4 w-4 text-blue-200" />
          <span className="text-xs text-blue-200">Scanned from bill QR code</span>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-4">

        {/* Status badge */}
        <div className="text-center">
          {isPaid ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-4 py-1.5 text-sm font-bold text-green-700">
              <CheckCircle2 className="h-4 w-4" /> Paid
            </span>
          ) : isOverdue ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-4 py-1.5 text-sm font-bold text-red-700">
              <AlertCircle className="h-4 w-4" /> Overdue
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-700">
              Unpaid
            </span>
          )}
        </div>

        {/* Consumer info */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Consumer</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Name</span>
              <span className="font-semibold text-slate-900">{bill.consumer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Consumer ID</span>
              <span className="font-mono font-semibold text-blue-600">{bill.consumer.consumer_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Bill No.</span>
              <span className="font-mono text-slate-700">{bill.bill_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Due Date</span>
              <span className={`font-semibold ${isOverdue ? 'text-red-600' : 'text-slate-700'}`}>
                {new Date(bill.due_date).toLocaleDateString('en-NP')}
              </span>
            </div>
          </div>
        </div>

        {/* Full bill breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">Bill Breakdown</p>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Usage Charge ({bill.consumption} units)</span>
              <span>Rs. {Number(bill.usage_charge).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Service Charge</span>
              <span>Rs. {Number(bill.service_charge).toLocaleString()}</span>
            </div>
            {Number(bill.tax_amount) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>VAT / Tax</span>
                <span>Rs. {Number(bill.tax_amount).toLocaleString()}</span>
              </div>
            )}
            {Number(bill.penalty) > 0 && (
              <div className="flex justify-between text-red-600 font-medium">
                <span>Late Penalty</span>
                <span>Rs. {Number(bill.penalty).toLocaleString()}</span>
              </div>
            )}
            <div className="my-2 border-t border-slate-100" />
            <div className="flex justify-between font-bold text-slate-900">
              <span>Current Bill</span>
              <span>Rs. {Number(bill.total_amount).toLocaleString()}</span>
            </div>
            {bill.paid_amount > 0 && (
              <div className="flex justify-between text-green-600 text-sm">
                <span>Paid</span>
                <span>– Rs. {Number(bill.paid_amount).toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Current Due</span>
              <span>Rs. {currentDue.toLocaleString()}</span>
            </div>
            {previousDue > 0 && (
              <div className="flex justify-between font-semibold text-orange-600">
                <span>Previous Outstanding</span>
                <span>Rs. {previousDue.toLocaleString()}</span>
              </div>
            )}
            <div className="my-2 border-t-2 border-slate-300" />
            <div className="flex justify-between font-extrabold text-base text-red-700">
              <span>TOTAL PAYABLE</span>
              <span>Rs. {totalPayable.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Action */}
        {isPaid ? (
          <div className="rounded-2xl bg-green-50 border border-green-200 p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-green-600 mx-auto mb-2" />
            <p className="font-bold text-green-800">This bill is already paid</p>
            <p className="text-sm text-green-600 mt-1">Thank you for your payment!</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {!user && (
              <p className="text-xs text-slate-500 text-center mb-3">
                You'll be asked to login before completing payment.
              </p>
            )}
            <button onClick={handlePay}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700 active:scale-[0.98] transition">
              <CreditCard className="h-5 w-5" />
              {user
                ? `Pay Total — Rs. ${totalPayable.toLocaleString()}`
                : 'Login to Pay'}
            </button>
            {previousDue > 0 && (
              <p className="text-xs text-orange-600 text-center mt-2">
                Includes Rs. {previousDue.toLocaleString()} from previous unpaid bills
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
