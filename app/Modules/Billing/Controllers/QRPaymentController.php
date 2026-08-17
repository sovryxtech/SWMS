<?php

namespace App\Modules\Billing\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Notification\NotificationController;
use App\Mail\PaymentConfirmationMail;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Resources\BillResource;
use App\Modules\Billing\Resources\PaymentResource;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class QRPaymentController extends Controller
{
    /**
     * Retrieve bill details by QR token (public access)
     * Returns bill information for the payment page
     */
    public function getBillByQrToken(string $qrToken)
    {
        $bill = Bill::with(['consumer', 'meter', 'tariff'])
            ->where('qr_token', $qrToken)
            ->first();

        if (!$bill) {
            return response()->json(['success' => false, 'message' => 'Invalid or expired QR code'], 404);
        }

        if (!$bill->isQrTokenValid()) {
            return response()->json(['success' => false, 'message' => 'This QR code has expired. Please contact the office for a new bill.'], 410);
        }

        if ($bill->status === 'paid') {
            return response()->json(['success' => false, 'message' => 'This bill has already been paid'], 400);
        }

        // Calculate total outstanding balance including previous unpaid bills
        $previousDue = Bill::where('consumer_id', $bill->consumer_id)
            ->where('id', '!=', $bill->id)
            ->whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->sum('due_amount');

        $totalPayable = (float) $bill->due_amount + (float) $previousDue;

        $billData = (new BillResource($bill))->toArray(request());
        $billData['previous_due']  = (float) $previousDue;
        $billData['total_payable'] = $totalPayable;

        return response()->json([
            'success' => true,
            'data'    => $billData,
            'payment_url' => url('/api/qr-payment/pay/' . $qrToken),
        ]);
    }

    /**
     * Auto-login consumer using QR token
     * Creates a temporary session token for the consumer to complete payment
     */
    public function autoLoginByQrToken(string $qrToken)
    {
        $bill = Bill::with('consumer')
            ->where('qr_token', $qrToken)
            ->first();

        if (!$bill || !$bill->isQrTokenValid()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired QR code',
            ], 404);
        }

        $consumer = $bill->consumer;

        // Check if consumer has a linked user account
        $user = \App\Models\User::where('email', $consumer->email)
            ->where('role', 'citizen')
            ->first();

        if (!$user) {
            // No user account exists - return bill data for guest checkout
            return response()->json([
                'success' => true,
                'auto_login' => false,
                'message' => 'No account found. You can proceed as guest.',
                'data' => new BillResource($bill),
                'payment_url' => url('/api/qr-payment/pay/' . $qrToken),
            ]);
        }

        // Generate temporary auth token for this consumer
        $token = $user->createToken('qr-payment-token', ['qr-payment'])->plainTextToken;

        return response()->json([
            'success' => true,
            'auto_login' => true,
            'message' => 'Logged in successfully',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
            'data' => new BillResource($bill),
            'payment_url' => url('/api/qr-payment/pay/' . $qrToken),
        ]);
    }

    /**
     * Process QR payment (public or authenticated)
     * Allows both logged-in users and guests to pay
     */
    public function processQrPayment(Request $request, string $qrToken)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string|in:qr,esewa,khalti,fonepay,bank_transfer,cheque,cash',
            'transaction_id' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            // Guest payment fields (if not logged in)
            'payer_name' => 'nullable|string|max:100',
            'payer_phone' => 'nullable|string|max:20',
            'payer_email' => 'nullable|email|max:255',
        ]);

        $bill = Bill::with(['consumer', 'organization'])
            ->where('qr_token', $qrToken)
            ->first();

        if (!$bill || !$bill->isQrTokenValid()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired QR code',
            ], 404);
        }

        // Only allow payment for unpaid or partially paid bills
        if ($bill->status === 'paid') {
            return response()->json([
                'success' => false,
                'message' => 'This bill has already been paid',
            ], 400);
        }

        // Validate amount doesn't exceed due amount
        if ($validated['amount'] > $bill->due_amount) {
            // Allow overpayment (excess will be applied to other bills)
            // No error, just a note
        }

        $receiptNumber = 'RCPT-' . now()->year . '-' . strtoupper(substr(uniqid(), -8));

        // Determine who is paying
        $collectedBy = Auth::id(); // null if guest
        $receivedBy = $validated['payer_name'] ?? ($request->user()?->name ?? 'Online Payment');

        // Create payment record with 'pending' status for online payments
        $payment = Payment::create([
            'receipt_number' => $receiptNumber,
            'organization_id' => $bill->organization_id,
            'bill_id' => $bill->id,
            'consumer_id' => $bill->consumer_id,
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'transaction_id' => $validated['transaction_id'] ?? null,
            'payment_status' => 'pending', // Pending verification
            'collected_by' => $collectedBy,
            'received_by' => $receivedBy,
            'payment_date' => now(),
            'notes' => $validated['notes'] ?? 'QR Code Payment',
        ]);

        // Don't update bill status yet - wait for verification
        // But we can store additional guest info if provided
        if (!Auth::check() && ($validated['payer_phone'] ?? null)) {
            $payment->update([
                'notes' => ($validated['notes'] ?? 'QR Code Payment') . 
                    " | Guest: {$receivedBy}, Phone: {$validated['payer_phone']}" .
                    ($validated['payer_email'] ?? null ? ", Email: {$validated['payer_email']}" : ''),
            ]);
        }

        $payment->load(['consumer', 'bill']);

        // Send notification to consumer
        $consumer = $bill->consumer;
        try {
            if ($consumer && $consumer->email) {
                Mail::to($consumer->email)->queue(new PaymentConfirmationMail($payment));
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('QR Payment confirmation mail failed: ' . $e->getMessage());
        }

        NotificationController::sendToConsumer(
            $payment->consumer_id,
            'payment_received',
            'Payment Received',
            "Your payment of Rs. {$payment->amount} for bill {$payment->bill->bill_number} has been received and is pending verification. Receipt: {$payment->receipt_number}.",
            ['payment_id' => $payment->id, 'receipt_number' => $payment->receipt_number, 'amount' => $payment->amount]
        );

        return response()->json([
            'success' => true,
            'message' => 'Payment submitted successfully. Your payment is pending verification.',
            'data' => new PaymentResource($payment),
            'receipt_number' => $payment->receipt_number,
        ], 201);
    }

    /**
     * Generate or regenerate QR token for a bill (admin only)
     */
    public function generateQrToken(Request $request, Bill $bill)
    {
        // This endpoint is for admin use
        if (!$request->user() || !in_array($request->user()->role, ['admin', 'super_admin', 'billing_staff'])) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $token = $bill->generateQrToken();
        $qrUrl = $bill->getQrPaymentUrl();

        return response()->json([
            'success' => true,
            'message' => 'QR code generated successfully',
            'data' => [
                'qr_token' => $token,
                'qr_url' => $qrUrl,
                'qr_expires_at' => $bill->qr_expires_at->toDateTimeString(),
            ],
        ]);
    }

    /**
     * Get QR code data for a bill (admin only)
     */
    public function getQrCode(Bill $bill)
    {
        if (!$bill->qr_token || !$bill->isQrTokenValid()) {
            $bill->generateQrToken();
        }

        return response()->json([
            'success' => true,
            'data' => [
                'qr_url' => $bill->getQrPaymentUrl(),
                'qr_token' => $bill->qr_token,
                'qr_expires_at' => $bill->qr_expires_at->toDateTimeString(),
                'is_valid' => $bill->isQrTokenValid(),
            ],
        ]);
    }
}
