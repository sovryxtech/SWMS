<?php

namespace App\Modules\Billing\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Resources\PaymentResource;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with(['consumer', 'bill']);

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

        $total = Payment::whereIn('payment_status', ['verified', 'completed'])->sum('amount');
        $todayCollection = Payment::whereIn('payment_status', ['verified', 'completed'])
            ->whereDate('payment_date', $today)
            ->sum('amount');
        $monthly = Payment::whereIn('payment_status', ['verified', 'completed'])
            ->whereDate('payment_date', '>=', $monthStart)
            ->sum('amount');
        $outstanding = Bill::whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->sum('due_amount');

        $pending = Payment::where('payment_status', 'pending')->count();
        $verified = Payment::whereIn('payment_status', ['verified', 'completed'])->count();
        $rejected = Payment::where('payment_status', 'rejected')->count();
        $pendingAmount = Payment::where('payment_status', 'pending')->sum('amount');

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

        $receiptNumber = 'RCPT-' . now()->year . '-' . str_pad((string) (Payment::max('id') + 1), 4, '0', STR_PAD_LEFT);

        $payment = Payment::create([
            'receipt_number' => $receiptNumber,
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

        $totalPaid = $bill->payments()->sum('amount');
        $bill->update([
            'paid_amount' => $totalPaid,
            'due_amount' => max(0, $bill->total_amount - $totalPaid),
            'status' => $totalPaid >= $bill->total_amount ? 'paid' : 'partial',
            'paid_at' => $totalPaid >= $bill->total_amount ? now() : null,
        ]);

        $payment->load(['consumer', 'bill']);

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

        return response()->json([
            'data' => new PaymentResource($payment->load(['consumer', 'bill'])),
            'message' => 'Payment verified successfully',
        ]);
    }

    public function reject(Payment $payment)
    {
        $payment->update(['payment_status' => 'rejected']);

        return response()->json([
            'data' => new PaymentResource($payment->load(['consumer', 'bill'])),
            'message' => 'Payment rejected',
        ]);
    }
}
