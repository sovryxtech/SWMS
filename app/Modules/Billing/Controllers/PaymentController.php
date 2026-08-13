<?php

namespace App\Modules\Billing\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Notification\NotificationController;
use App\Mail\PaymentConfirmationMail;
use App\Mail\PaymentVerificationMail;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Resources\PaymentResource;
use App\Modules\Consumer\Models\Consumer;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = Payment::with(['consumer', 'bill.meter']);

        $this->scopeOrg($query, $request);

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        if ($request->filled('payment_method')) {
            $query->byMethod($request->payment_method);
        }

        if ($request->filled('date_from')) {
            $query->where('payment_date', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->where('payment_date', '<=', $request->date_to);
        }

        if ($request->filled('consumer_id')) {
            $query->where('consumer_id', $request->consumer_id);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('consumer', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('consumer_code', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $payments = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return PaymentResource::collection($payments)->response();
    }

    public function stats(Request $request)
    {
        $today = now()->format('Y-m-d');
        $monthStart = now()->startOfMonth()->format('Y-m-d');

        $paymentQuery = Payment::query();
        $this->scopeOrg($paymentQuery, $request);
        $billQuery = Bill::query();
        $this->scopeOrg($billQuery, $request);

        $total = (clone $paymentQuery)->whereIn('payment_status', ['verified', 'completed'])->sum('amount');
        $todayCollection = (clone $paymentQuery)->whereIn('payment_status', ['verified', 'completed'])
            ->whereDate('payment_date', $today)
            ->sum('amount');
        $monthly = (clone $paymentQuery)->whereIn('payment_status', ['verified', 'completed'])
            ->whereDate('payment_date', '>=', $monthStart)
            ->sum('amount');
        $outstanding = (clone $billQuery)->whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->sum('due_amount');

        $pending = (clone $paymentQuery)->where('payment_status', 'pending')->count();
        $verified = (clone $paymentQuery)->whereIn('payment_status', ['verified', 'completed'])->count();
        $rejected = (clone $paymentQuery)->where('payment_status', 'rejected')->count();
        $pendingAmount = (clone $paymentQuery)->where('payment_status', 'pending')->sum('amount');

        return response()->json([
            'data' => [
                'total_collection' => (float) $total,
                'today_collection' => (float) $todayCollection,
                'monthly_collection' => (float) $monthly,
                'outstanding_balance' => (float) $outstanding,
                'pending_count' => $pending,
                'verified_count' => $verified,
                'rejected_count' => $rejected,
                'pending_amount' => (float) $pendingAmount,
            ],
        ]);
    }

    public function process(Request $request)
    {
        $validated = $request->validate([
            'bill_id' => 'required|exists:bills,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string|in:cash,qr,esewa,khalti,fonepay,bank_transfer,cheque',
            'transaction_id' => 'nullable|string|max:255',
            'received_by' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
            'payment_date' => 'nullable|date',
        ]);

        $bill = Bill::findOrFail($validated['bill_id']);

        $receiptNumber = 'RCPT-' . now()->year . '-' . strtoupper(substr(uniqid(), -8));

        $payment = Payment::create([
            'receipt_number' => $receiptNumber,
            'organization_id' => $this->orgId($request),
            'bill_id' => $bill->id,
            'consumer_id' => $bill->consumer_id,
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'transaction_id' => $validated['transaction_id'] ?? null,
            'payment_status' => 'verified',
            'collected_by' => $request->user()->id,
            'received_by' => $validated['received_by'] ?? $request->user()->name ?? 'Admin',
            'payment_date' => $validated['payment_date'] ?? now(),
            'notes' => $validated['notes'] ?? null,
        ]);

        $remainingDue = $bill->due_amount;
        $excess = max(0, $validated['amount'] - $remainingDue);

        $totalPaid = $bill->payments()->sum('amount');
        $bill->update([
            'paid_amount' => $totalPaid,
            'due_amount' => max(0, $bill->total_amount - $totalPaid),
            'status' => $totalPaid >= $bill->total_amount ? 'paid' : 'partial',
            'paid_at' => $totalPaid >= $bill->total_amount ? now() : null,
        ]);

        // Distribute excess payment to older unpaid bills for the same consumer
        if ($excess > 0) {
            $olderBills = Bill::where('consumer_id', $bill->consumer_id)
                ->where('id', '!=', $bill->id)
                ->whereIn('status', ['unpaid', 'partial', 'overdue'])
                ->where('due_amount', '>', 0)
                ->orderBy('due_date')
                ->orderBy('id')
                ->get();

            foreach ($olderBills as $olderBill) {
                if ($excess <= 0) break;

                $applyAmount = min($excess, $olderBill->due_amount);
                $excess -= $applyAmount;

                $olderTotalPaid = $olderBill->paid_amount + $applyAmount;
                $olderBill->update([
                    'paid_amount' => $olderTotalPaid,
                    'due_amount' => max(0, $olderBill->total_amount - $olderTotalPaid),
                    'status' => $olderTotalPaid >= $olderBill->total_amount ? 'paid' : 'partial',
                    'paid_at' => $olderTotalPaid >= $olderBill->total_amount ? now() : null,
                ]);
            }
        }

        $payment->load(['consumer', 'bill']);

        // Send notification — wrapped in try/catch so mail failure doesn't break payment
        $consumer = Consumer::find($payment->consumer_id);
        try {
            if ($consumer && $consumer->email) {
                Mail::to($consumer->email)->queue(new PaymentConfirmationMail($payment));
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Payment confirmation mail failed: ' . $e->getMessage());
        }
        NotificationController::sendToConsumer(
            $payment->consumer_id,
            'payment_confirmed',
            'Payment Confirmed',
            "Payment of Rs. {$payment->amount} for bill {$payment->bill->bill_number} has been received. Receipt: {$payment->receipt_number}.",
            ['payment_id' => $payment->id, 'receipt_number' => $payment->receipt_number, 'amount' => $payment->amount]
        );

        return response()->json([
            'data' => new PaymentResource($payment),
            'message' => 'Payment processed successfully',
        ], 201);
    }

    public function verify(Payment $payment)
    {
        $payment->update(['payment_status' => 'verified']);

        $bill = $payment->bill;
        $totalPaid = $bill->payments()->where('payment_status', 'verified')->sum('amount');
        $bill->update([
            'paid_amount' => $totalPaid,
            'due_amount' => max(0, $bill->total_amount - $totalPaid),
            'status' => $totalPaid >= $bill->total_amount ? 'paid' : 'partial',
            'paid_at' => $totalPaid >= $bill->total_amount ? now() : null,
        ]);

        $payment->load(['consumer', 'bill']);

        // Send verification notification — wrapped in try/catch
        $consumer = Consumer::find($payment->consumer_id);
        try {
            if ($consumer && $consumer->email) {
                Mail::to($consumer->email)->queue(new PaymentVerificationMail($payment, 'verified'));
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Payment verification mail failed: ' . $e->getMessage());
        }
        NotificationController::sendToConsumer(
            $payment->consumer_id,
            'payment_verified',
            'Payment Verified',
            "Your payment of Rs. {$payment->amount} has been verified successfully.",
            ['payment_id' => $payment->id, 'status' => 'verified', 'amount' => $payment->amount]
        );

        return response()->json([
            'data' => new PaymentResource($payment),
            'message' => 'Payment verified successfully',
        ]);
    }

    public function reject(Request $request, Payment $payment)
    {
        $remarks = $request->input('notes');

        $payment->update([
            'payment_status' => 'rejected',
            'notes' => $remarks,
        ]);

        // Recalculate bill amounts (exclude this rejected payment)
        $bill = $payment->bill;
        $totalPaid = $bill->payments()->where('payment_status', 'verified')->sum('amount');
        $bill->update([
            'paid_amount' => $totalPaid,
            'due_amount' => $bill->total_amount - $totalPaid,
            'status' => $totalPaid > 0 ? 'partial' : 'unpaid',
            'paid_at' => null,
        ]);

        $payment->load(['consumer', 'bill']);

        // Send rejection notification — wrapped in try/catch
        $consumer = Consumer::find($payment->consumer_id);
        try {
            if ($consumer && $consumer->email) {
                Mail::to($consumer->email)->queue(new PaymentVerificationMail($payment, 'rejected', $remarks));
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Payment rejection mail failed: ' . $e->getMessage());
        }
        $message = "Your payment of Rs. {$payment->amount} has been rejected.";
        if ($remarks) {
            $message .= " Reason: {$remarks}";
        }
        $message .= " Please contact the office.";
        NotificationController::sendToConsumer(
            $payment->consumer_id,
            'payment_rejected',
            'Payment Rejected',
            $message,
            ['payment_id' => $payment->id, 'status' => 'rejected', 'amount' => $payment->amount, 'remarks' => $remarks]
        );

        return response()->json([
            'data' => new PaymentResource($payment),
            'message' => 'Payment rejected',
        ]);
    }

    public function requestInfo(Request $request, Payment $payment)
    {
        $request->validate(['notes' => 'required|string']);

        $payment->update([
            'payment_status' => 'info_requested',
            'notes' => $request->input('notes'),
        ]);

        $payment->load(['consumer', 'bill']);

        $consumer = Consumer::find($payment->consumer_id);
        try {
            if ($consumer && $consumer->email) {
                Mail::to($consumer->email)->queue(new PaymentVerificationMail($payment, 'info_requested', $request->input('notes')));
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Payment info request mail failed: ' . $e->getMessage());
        }
        NotificationController::sendToConsumer(
            $payment->consumer_id,
            'payment_info_requested',
            'Additional Information Required',
            "Additional information is required for your payment of Rs. {$payment->amount}. Details: {$request->input('notes')}",
            ['payment_id' => $payment->id, 'status' => 'info_requested', 'amount' => $payment->amount, 'remarks' => $request->input('notes')]
        );

        return response()->json([
            'data' => new PaymentResource($payment),
            'message' => 'Additional information requested from consumer',
        ]);
    }
}
