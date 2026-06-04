<?php

namespace App\Modules\Billing\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with(['consumer', 'bill']);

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

        $payments = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($payments);
    }

    public function process(Request $request)
    {
        $validated = $request->validate([
            'bill_id' => 'required|exists:bills,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string|in:cash,qr,esewa,khalti,fonepay,bank_transfer',
            'transaction_id' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $bill = Bill::findOrFail($validated['bill_id']);

        $payment = Payment::create([
            'receipt_number' => 'RCT-' . strtoupper(Str::random(10)),
            'bill_id' => $bill->id,
            'consumer_id' => $bill->consumer_id,
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'transaction_id' => $validated['transaction_id'] ?? null,
            'payment_status' => 'completed',
            'collected_by' => $request->user()->id,
            'payment_date' => now(),
            'notes' => $validated['notes'] ?? null,
        ]);

        $totalPaid = $bill->payments()->sum('amount');
        $bill->update([
            'paid_amount' => $totalPaid,
            'due_amount' => max(0, $bill->total_amount - $totalPaid),
            'status' => $totalPaid >= $bill->total_amount ? 'paid' : 'partial',
            'paid_at' => $totalPaid >= $bill->total_amount ? now() : null,
        ]);

        return $this->success($payment, 'Payment processed successfully', 201);
    }
}
