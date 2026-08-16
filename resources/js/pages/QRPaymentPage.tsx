import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import apiClient from '@/api/client';
import esewaLogo from '@/assets/esewa-logo.png';
import khaltiLogo from '@/assets/khalti-logo.png';
import fonepayLogo from '@/assets/fonepay-logo.png';

interface Bill {
  id: number;
  bill_number: string;
  consumer: {
    id: number;
    name: string;
    consumer_code: string;
    phone: string;
  };
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  status: string;
  consumption: number;
  usage_charge: number;
  service_charge: number;
  tax_amount: number;
  penalty: number;
}

interface PaymentMethod {
  id: string;
  name: string;
  logo?: string;
  requiresTransactionId: boolean;
}

const paymentMethods: PaymentMethod[] = [
  { id: 'esewa', name: 'eSewa', logo: esewaLogo, requiresTransactionId: true },
  { id: 'khalti', name: 'Khalti', logo: khaltiLogo, requiresTransactionId: true },
  { id: 'fonepay', name: 'FonePay', logo: fonepayLogo, requiresTransactionId: true },
  { id: 'bank_transfer', name: 'Bank Transfer', requiresTransactionId: true },
  { id: 'qr', name: 'QR Payment', requiresTransactionId: false },
  { id: 'cash', name: 'Cash', requiresTransactionId: false },
];

export default function QRPaymentPage() {
  const { qrToken } = useParams<{ qrToken: string }>();
  const navigate = useNavigate();

  const [bill, setBill] = useState<Bill | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [paymentData, setPaymentData] = useState({
    amount: '',
    payment_method: 'esewa',
    transaction_id: '',
    notes: '',
    payer_name: '',
    payer_phone: '',
    payer_email: '',
  });

  useEffect(() => {
    if (!qrToken) {
      setError('Invalid QR code');
      setLoading(false);
      return;
    }

    autoLogin();
  }, [qrToken]);

  const autoLogin = async () => {
    try {
      const response = await apiClient.post(`/qr-payment/auto-login/${qrToken}`);
      
      if (response.data.success) {
        if (response.data.auto_login && response.data.token) {
          localStorage.setItem('token', response.data.token);
          setIsAuthenticated(true);
        }
        
        setBill(response.data.data);
        setPaymentData(prev => ({
          ...prev,
          amount: response.data.data.due_amount.toString(),
        }));
      }
    } catch (err: any) {
      await fetchBill();
    } finally {
      setLoading(false);
    }
  };

  const fetchBill = async () => {
    try {
      const response = await apiClient.get(`/qr-payment/bill/${qrToken}`);
      
      if (response.data.success) {
        setBill(response.data.data);
        setPaymentData(prev => ({
          ...prev,
          amount: response.data.data.due_amount.toString(),
        }));
      } else {
        setError(response.data.message || 'Failed to load bill');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid or expired QR code');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bill) return;

    const amount = parseFloat(paymentData.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    const selectedMethod = paymentMethods.find(m => m.id === paymentData.payment_method);
    if (selectedMethod?.requiresTransactionId && !paymentData.transaction_id.trim()) {
      alert(`Please enter the transaction ID for ${selectedMethod.name}`);
      return;
    }

    if (!isAuthenticated) {
      if (!paymentData.payer_name.trim() || !paymentData.payer_phone.trim()) {
        alert('Please enter your name and phone number');
        return;
      }
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await apiClient.post(`/qr-payment/pay/${qrToken}`, paymentData);
      
      if (response.data.success) {
        setSuccess(true);
        setReceiptNumber(response.data.receipt_number);
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Failed to process payment';
      setError(errorMsg);
      alert('Payment failed: ' + errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading bill details...</p>
        </div>
      </div>
    );
  }

  if (error && !bill) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md p-6">
          <div className="flex items-center gap-2 text-red-600 mb-4">
            <XCircle className="h-6 w-6" />
            <h2 className="text-xl font-bold">Error</h2>
          </div>
          <p className="text-gray-700 mb-4">{error}</p>
          <Button onClick={() => navigate('/')} className="w-full">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md p-6">
          <div className="flex items-center gap-2 text-green-600 mb-4">
            <CheckCircle2 className="h-6 w-6" />
            <h2 className="text-xl font-bold">Payment Submitted</h2>
          </div>
          <p className="text-gray-600 mb-4">Your payment has been submitted successfully</p>
          
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
              <p className="text-sm text-yellow-800">
                Your payment is pending verification. You will receive a notification once it's approved.
              </p>
            </div>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg space-y-2 mb-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Receipt Number:</span>
              <span className="font-semibold">{receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="font-semibold">Rs. {paymentData.amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method:</span>
              <span className="font-semibold capitalize">
                {paymentMethods.find(m => m.id === paymentData.payment_method)?.name}
              </span>
            </div>
          </div>

          <Button onClick={() => navigate('/')} className="w-full">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="p-6">
          <h1 className="text-2xl font-bold mb-2">Pay Your Water Bill</h1>
          <p className="text-gray-600 mb-6">
            {isAuthenticated ? 'You are logged in' : 'Guest checkout'}
          </p>

          {bill && (
            <div className="space-y-6">
              {/* Bill Summary */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Bill Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Bill Number:</span>
                    <p className="font-semibold">{bill.bill_number}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Consumer:</span>
                    <p className="font-semibold">{bill.consumer.name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Consumer Code:</span>
                    <p className="font-semibold">{bill.consumer.consumer_code}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Due Date:</span>
                    <p className="font-semibold">{new Date(bill.due_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Consumption:</span>
                    <p className="font-semibold">{bill.consumption} units</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <p className="font-semibold capitalize">{bill.status}</p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Amount Due:</span>
                    <span className="text-2xl font-bold text-blue-700">
                      Rs. {bill.due_amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Amount */}
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium mb-1">
                    Payment Amount (Rs.) *
                  </label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    You can pay more than the due amount. Excess will be applied to older bills.
                  </p>
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium mb-2">Select Payment Method *</label>
                  <div className="space-y-2">
                    {paymentMethods.map((method) => (
                      <div key={method.id} className="flex items-center space-x-2 border p-3 rounded-lg hover:bg-gray-50">
                        <input
                          type="radio"
                          id={method.id}
                          name="payment_method"
                          value={method.id}
                          checked={paymentData.payment_method === method.id}
                          onChange={(e) => setPaymentData({ ...paymentData, payment_method: e.target.value })}
                          className="w-4 h-4"
                        />
                        <label htmlFor={method.id} className="flex items-center gap-2 flex-1 cursor-pointer">
                          {method.logo && (
                            <img src={method.logo} alt={method.name} className="h-6 w-auto" />
                          )}
                          <span>{method.name}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Transaction ID */}
                {paymentMethods.find(m => m.id === paymentData.payment_method)?.requiresTransactionId && (
                  <div>
                    <label htmlFor="transaction_id" className="block text-sm font-medium mb-1">
                      Transaction ID *
                    </label>
                    <Input
                      id="transaction_id"
                      type="text"
                      value={paymentData.transaction_id}
                      onChange={(e) => setPaymentData({ ...paymentData, transaction_id: e.target.value })}
                      required
                      placeholder="Enter your transaction ID"
                    />
                  </div>
                )}

                {/* Guest Information */}
                {!isAuthenticated && (
                  <div className="bg-yellow-50 p-4 rounded-lg space-y-4">
                    <h4 className="font-semibold">Your Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="payer_name" className="block text-sm font-medium mb-1">
                          Name *
                        </label>
                        <Input
                          id="payer_name"
                          type="text"
                          value={paymentData.payer_name}
                          onChange={(e) => setPaymentData({ ...paymentData, payer_name: e.target.value })}
                          required
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <label htmlFor="payer_phone" className="block text-sm font-medium mb-1">
                          Phone Number *
                        </label>
                        <Input
                          id="payer_phone"
                          type="tel"
                          value={paymentData.payer_phone}
                          onChange={(e) => setPaymentData({ ...paymentData, payer_phone: e.target.value })}
                          required
                          placeholder="98XXXXXXXX"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label htmlFor="payer_email" className="block text-sm font-medium mb-1">
                          Email (Optional)
                        </label>
                        <Input
                          id="payer_email"
                          type="email"
                          value={paymentData.payer_email}
                          onChange={(e) => setPaymentData({ ...paymentData, payer_email: e.target.value })}
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label htmlFor="notes" className="block text-sm font-medium mb-1">
                    Notes (Optional)
                  </label>
                  <Textarea
                    id="notes"
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                    placeholder="Add any additional information..."
                    rows={3}
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
                      <p className="text-sm text-red-800">{error}</p>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    `Pay Rs. ${paymentData.amount || '0'}`
                  )}
                </Button>
              </form>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
