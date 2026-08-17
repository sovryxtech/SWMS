<?php

namespace App\Modules\CitizenPortal\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;
use App\Modules\MeterReading\Models\Meter;
use App\Models\Notification;
use App\Models\User;
use App\Http\Controllers\Notification\NotificationController;
use App\Traits\MaskEmail;
use Illuminate\Http\Request;

class CitizenPortalController extends Controller
{
    use MaskEmail;

    /**
     * Find consumer for the authenticated citizen user.
     * Tries email match first, then falls back to phone match.
     */
    private function findConsumerForUser(\App\Models\User $user): ?\App\Modules\Consumer\Models\Consumer
    {
        if ($user->email) {
            $consumer = \App\Modules\Consumer\Models\Consumer::where('email', $user->email)->first();
            if ($consumer) return $consumer;
        }
        if ($user->phone) {
            $consumer = \App\Modules\Consumer\Models\Consumer::where('phone', $user->phone)->first();
            if ($consumer) return $consumer;
        }
        return null;
    }

    public function dashboard(Request $request)
    {
        $user = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->success([
                'consumer' => null,
                'current_bill' => null,
                'outstanding_due' => 0,
                'last_reading' => null,
                'open_complaints_count' => 0,
                'recent_bills' => [],
                'usage_chart' => [],
                'notifications' => Notification::where('user_id', $user->id)
                    ->orderBy('created_at', 'desc')
                    ->limit(4)
                    ->get()
                    ->map(fn($n) => [
                        'id' => $n->id,
                        'type' => $n->type ?? 'info',
                        'title' => $n->subject ?? 'Notification',
                        'message' => $n->message ?? '',
                        'is_read' => $n->is_read,
                        'time' => $n->created_at?->diffForHumans() ?? '',
                    ]),
            ]);
        }

        $currentBill = Bill::where('consumer_id', $consumer->id)
            ->whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->orderBy('billing_period_end', 'desc')
            ->first();

        $outstandingDue = Bill::where('consumer_id', $consumer->id)
            ->whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->sum('due_amount');

        $lastReading = MeterReading::where('consumer_id', $consumer->id)
            ->orderBy('reading_date', 'desc')
            ->first();

        $prevReading = MeterReading::where('consumer_id', $consumer->id)
            ->where('id', '!=', $lastReading?->id)
            ->orderBy('reading_date', 'desc')
            ->first();

        $openComplaintsCount = Complaint::where('consumer_id', $consumer->id)
            ->whereNotIn('status', ['closed', 'resolved'])
            ->count();

        $recentBills = Bill::where('consumer_id', $consumer->id)
            ->orderBy('billing_period_end', 'desc')
            ->limit(3)
            ->get();

        $readings = MeterReading::where('consumer_id', $consumer->id)
            ->orderBy('reading_date', 'desc')
            ->limit(6)
            ->get()
            ->reverse()
            ->values();

        $chartData = $readings->map(fn($r) => [
            'month' => $r->reading_date ? \Carbon\Carbon::parse($r->reading_date)->format('Y-m') : substr($r->reading_date ?? '', 0, 7),
            'units' => $r->consumption ?? 0,
        ]);

        $notifications = Notification::where('consumer_id', $consumer->id)
            ->orWhere('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->limit(4)
            ->get()
            ->map(fn($n) => [
                'id' => $n->id,
                'type' => $n->type ?? 'info',
                'title' => $n->subject ?? 'Notification',
                'message' => $n->message ?? '',
                'is_read' => $n->is_read,
                'time' => $n->created_at?->diffForHumans() ?? '',
            ]);

        $meter = $consumer->meters()->first();

        return $this->success([
            'consumer' => [
                'id' => $consumer->id,
                'consumer_code' => $consumer->consumer_code,
                'name' => $consumer->name,
                'phone' => $consumer->phone,
                'email' => $this->maskEmail($consumer->email),
                'address' => $consumer->address,
                'connection_status' => $consumer->connection_status,
                'connection_type' => $consumer->connection_type,
                'meter_number' => $meter?->meter_number ?? 'N/A',
            ],
            'current_bill' => $currentBill ? [
                'id'                 => $currentBill->id,
                'bill_number'        => $currentBill->bill_number,
                'total_amount'       => $currentBill->total_amount,
                'due_amount'         => $currentBill->due_amount,
                'due_date'           => $currentBill->due_date           ? \Carbon\Carbon::parse($currentBill->due_date)->format('Y-m-d')           : null,
                'billing_period_end' => $currentBill->billing_period_end ? \Carbon\Carbon::parse($currentBill->billing_period_end)->format('Y-m-d') : null,
                'status'             => $currentBill->status,
                'consumption'        => $currentBill->consumption,
            ] : null,
            'outstanding_due' => $outstandingDue,
            'last_reading' => $lastReading ? [
                'current_reading' => $lastReading->current_reading,
                'consumption' => $lastReading->consumption,
                'reading_date' => $lastReading->reading_date ? \Carbon\Carbon::parse($lastReading->reading_date)->format('Y-m-d') : null,
                'previous_reading' => $prevReading?->current_reading ?? 0,
            ] : null,
            'open_complaints_count' => $openComplaintsCount,
            'recent_bills' => $recentBills->map(fn($b) => [
                'id'                 => $b->id,
                'bill_number'        => $b->bill_number,
                'total_amount'       => $b->total_amount,
                'status'             => $b->status,
                'billing_period_end' => $b->billing_period_end ? \Carbon\Carbon::parse($b->billing_period_end)->format('Y-m-d') : null,
                'consumption'        => $b->consumption,
            ]),
            'usage_chart' => $chartData,
            'notifications' => $notifications,
        ]);
    }
    public function getMyBills(Request $request)
    {
        $user = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->success([]);
        }

        $bills = Bill::where('consumer_id', $consumer->id)
            ->orderBy('billing_period_end', 'desc')
            ->get()
            ->map(fn($b) => [
                'id'                   => $b->id,
                'bill_number'          => $b->bill_number,
                'billing_period_start' => $b->billing_period_start ? \Carbon\Carbon::parse($b->billing_period_start)->format('Y-m-d') : null,
                'billing_period_end'   => $b->billing_period_end   ? \Carbon\Carbon::parse($b->billing_period_end)->format('Y-m-d')   : null,
                'due_date'             => $b->due_date              ? \Carbon\Carbon::parse($b->due_date)->format('Y-m-d')             : null,
                'previous_reading'     => $b->previous_reading,
                'current_reading'      => $b->current_reading,
                'consumption'          => $b->consumption,
                'usage_charge'         => (float) $b->usage_charge,
                'service_charge'       => (float) $b->service_charge,
                'tax_amount'           => (float) $b->tax_amount,
                'penalty'              => (float) $b->penalty,
                'total_amount'         => (float) $b->total_amount,
                'paid_amount'          => (float) $b->paid_amount,
                'due_amount'           => (float) $b->due_amount,
                'status'               => $b->status,
                'payment_method'       => $b->payment_method,
                'paid_at'              => $b->paid_at    ? \Carbon\Carbon::parse($b->paid_at)->format('Y-m-d')    : null,
                'created_at'           => $b->created_at ? \Carbon\Carbon::parse($b->created_at)->format('Y-m-d') : null,
                'has_pending_payment'  => Payment::where('bill_id', $b->id)->where('payment_status', 'pending')->exists(),
                'qr_payment_url'       => $b->qr_token && $b->isQrTokenValid() ? $b->getQrPaymentUrl() : null,
                'qr_expires_at'        => $b->qr_expires_at,
            ]);

        return $this->success($bills);
    }

    public function getMyBill(Request $request, $id)
    {
        $user = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->error('Consumer profile not found', 404);
        }

        $bill = Bill::where('consumer_id', $consumer->id)
            ->where('id', $id)
            ->first();

        if (!$bill) {
            return $this->error('Bill not found', 404);
        }

        return $this->success([
            'id'                   => $bill->id,
            'bill_number'          => $bill->bill_number,
            'billing_period_start' => $bill->billing_period_start ? \Carbon\Carbon::parse($bill->billing_period_start)->format('Y-m-d') : null,
            'billing_period_end'   => $bill->billing_period_end   ? \Carbon\Carbon::parse($bill->billing_period_end)->format('Y-m-d')   : null,
            'due_date'             => $bill->due_date              ? \Carbon\Carbon::parse($bill->due_date)->format('Y-m-d')             : null,
            'previous_reading' => $bill->previous_reading,
            'current_reading' => $bill->current_reading,
            'consumption' => $bill->consumption,
            'usage_charge' => (float) $bill->usage_charge,
            'service_charge' => (float) $bill->service_charge,
            'tax_amount' => (float) $bill->tax_amount,
            'penalty' => (float) $bill->penalty,
            'total_amount' => (float) $bill->total_amount,
            'paid_amount' => (float) $bill->paid_amount,
            'due_amount' => (float) $bill->due_amount,
            'status'         => $bill->status,
            'payment_method' => $bill->payment_method,
            'paid_at'        => $bill->paid_at    ? \Carbon\Carbon::parse($bill->paid_at)->format('Y-m-d')    : null,
            'created_at'     => $bill->created_at ? \Carbon\Carbon::parse($bill->created_at)->format('Y-m-d') : null,
            'qr_payment_url' => $bill->qr_token && $bill->isQrTokenValid() ? $bill->getQrPaymentUrl() : null,
            'qr_expires_at'  => $bill->qr_expires_at,
        ]);
    }

    public function getMyComplaints(Request $request)
    {
        $user     = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->success([]);
        }

        $complaints = Complaint::where('consumer_id', $consumer->id)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($c) => [
                'id'               => $c->id,
                'ticket_number'    => $c->ticket_number,
                'subject'          => $c->subject,
                'description'      => $c->description,
                'category'         => $c->category,
                'priority'         => $c->priority,
                'status'           => $c->status,
                'resolution_notes' => $c->resolution_notes,
                'assigned_to'      => $c->assigned_to,
                'assigned_at'      => $c->assigned_at ? \Carbon\Carbon::parse($c->assigned_at)->format('Y-m-d') : null,
                'resolved_at'      => $c->resolved_at ? \Carbon\Carbon::parse($c->resolved_at)->format('Y-m-d') : null,
                'created_at'       => $c->created_at ? \Carbon\Carbon::parse($c->created_at)->format('Y-m-d') : null,
            ]);

        return $this->success($complaints);
    }

    public function getMyComplaint(Request $request, $id)
    {
        $user     = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->error('Consumer profile not found', 404);
        }

        $complaint = Complaint::where('consumer_id', $consumer->id)
            ->where('id', $id)
            ->first();

        if (!$complaint) {
            return $this->error('Complaint not found', 404);
        }

        return $this->success([
            'id'               => $complaint->id,
            'ticket_number'    => $complaint->ticket_number,
            'subject'          => $complaint->subject,
            'description'      => $complaint->description,
            'category'         => $complaint->category,
            'priority'         => $complaint->priority,
            'status'           => $complaint->status,
            'resolution_notes' => $complaint->resolution_notes,
            'assigned_to'      => $complaint->assigned_to,
            'assigned_at'      => $complaint->assigned_at ? \Carbon\Carbon::parse($complaint->assigned_at)->format('Y-m-d') : null,
            'resolved_at'      => $complaint->resolved_at ? \Carbon\Carbon::parse($complaint->resolved_at)->format('Y-m-d') : null,
            'created_at'       => $complaint->created_at ? \Carbon\Carbon::parse($complaint->created_at)->format('Y-m-d') : null,
        ]);
    }

    public function fileComplaint(Request $request)
    {
        $user     = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->error('Consumer profile not found', 404);
        }

        $validated = $request->validate([
            'subject'     => 'required|string|max:255',
            'description' => 'required|string',
            'category'    => 'nullable|string|max:100',
            'priority'    => 'nullable|string|in:low,medium,high',
        ]);

        $complaint = Complaint::create([
            'ticket_number' => 'TKT-' . strtoupper(\Illuminate\Support\Str::random(8)),
            'consumer_id'   => $consumer->id,
            'subject'       => $validated['subject'],
            'description'   => $validated['description'],
            'category'      => $validated['category'] ?? 'general',
            'priority'      => $validated['priority'] ?? 'medium',
            'status'        => 'pending',
            'created_by'    => $user->id,
        ]);

        return $this->success([
            'id'            => $complaint->id,
            'ticket_number' => $complaint->ticket_number,
            'subject'       => $complaint->subject,
            'status'        => $complaint->status,
            'created_at'    => \Carbon\Carbon::parse($complaint->created_at)->format('Y-m-d'),
        ], 'Complaint filed successfully', 201);
    }

    public function getMyPayments(Request $request)
    {
        $user     = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->success([]);
        }

        $payments = Payment::where('consumer_id', $consumer->id)
            ->with('bill:id,bill_number,billing_period_end,consumption')
            ->orderBy('payment_date', 'desc')
            ->orderBy('id', 'desc')
            ->get()
            ->map(fn($p) => [
                'id'             => $p->id,
                'receipt_number' => $p->receipt_number,
                'bill_id'        => $p->bill_id,
                'bill_number'    => $p->bill?->bill_number,
                'billing_period' => $p->bill?->billing_period_end
                    ? \Carbon\Carbon::parse($p->bill->billing_period_end)->format('Y-m')
                    : null,
                'amount'         => (float) $p->amount,
                'payment_method' => $p->payment_method,
                'transaction_id' => $p->transaction_id,
                'payment_status' => $p->payment_status,
                'payment_date'   => $p->payment_date
                    ? \Carbon\Carbon::parse($p->payment_date)->format('Y-m-d')
                    : null,
                'notes'          => $p->notes,
            ]);

        return $this->success($payments);
    }

    public function recordPayment(Request $request)
    {
        $user     = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->error('Consumer profile not found', 404);
        }

        $validated = $request->validate([
            'bill_id'        => 'required|integer|exists:bills,id',
            'payment_method' => 'required|string|max:50',
            'transaction_id' => 'nullable|string|max:255',
        ]);

        // Verify the bill belongs to this consumer
        $bill = Bill::where('id', $validated['bill_id'])
            ->where('consumer_id', $consumer->id)
            ->whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->first();

        if (!$bill) {
            return $this->error('Bill not found or already paid', 404);
        }

        $amount = $bill->due_amount;

        $payment = Payment::create([
            'receipt_number' => 'RCT-' . strtoupper(\Illuminate\Support\Str::random(10)),
            'bill_id'        => $bill->id,
            'consumer_id'    => $consumer->id,
            'amount'         => $amount,
            'payment_method' => $validated['payment_method'],
            'transaction_id' => $validated['transaction_id'] ?? null,
            'payment_status' => 'pending',          // awaits admin verification
            'collected_by'   => $user->id,
            'received_by'    => $user->name,
            'payment_date'   => now()->toDateString(),
        ]);

        // Mark bill as pending — do NOT set to 'paid' until admin verifies
        // Keep existing paid_amount (don't reset prior partial payments)
        $bill->status = 'unpaid';              // stays unpaid until verified
        $bill->save();

        // Notify admin and billing staff about the new payment
        $staff = User::whereIn('role', ['super_admin', 'admin', 'billing_staff'])->where('is_active', true)->get();
        foreach ($staff as $staffUser) {
            NotificationController::sendToUser(
                $staffUser->id,
                'payment',
                'New Payment Received',
                "Payment of Rs. {$amount} for bill {$bill->bill_number} by {$consumer->name}",
                ['payment_id' => $payment->id, 'amount' => $amount, 'bill_number' => $bill->bill_number, 'consumer_name' => $consumer->name]
            );
        }

        return $this->success([
            'receipt_number' => $payment->receipt_number,
            'bill_id'        => $bill->id,
            'bill_number'    => $bill->bill_number,
            'amount'         => (float) $amount,
            'payment_method' => $payment->payment_method,
            'payment_date'   => $payment->payment_date
                ? \Carbon\Carbon::parse($payment->payment_date)->format('Y-m-d')
                : null,
            'payment_status' => $payment->payment_status,
        ], 'Payment submitted and awaiting admin verification', 201);
    }

    public function getConsumerByCode(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])
            ->first();

        if (!$consumer) {
            return $this->error('Consumer not found', 404);
        }

        return $this->success([
            'id' => $consumer->id,
            'consumer_code' => $consumer->consumer_code,
            'name' => $consumer->name,
            'phone' => $consumer->phone,
        ]);
    }

    public function getBills(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string|exists:consumers,consumer_code',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])->first();

        $bills = Bill::where('consumer_id', $consumer->id)
            ->orderBy('billing_period_end', 'desc')
            ->get();

        return $this->success($bills->map(fn($b) => [
            'id' => $b->id,
            'bill_number' => $b->bill_number,
            'billing_period_start' => $b->billing_period_start ? \Carbon\Carbon::parse($b->billing_period_start)->format('Y-m-d') : null,
            'billing_period_end' => $b->billing_period_end ? \Carbon\Carbon::parse($b->billing_period_end)->format('Y-m-d') : null,
            'due_date' => $b->due_date ? \Carbon\Carbon::parse($b->due_date)->format('Y-m-d') : null,
            'total_amount' => (float) $b->total_amount,
            'due_amount' => (float) $b->due_amount,
            'status' => $b->status,
            'consumption' => $b->consumption,
        ]));
    }

    public function submitComplaint(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string|exists:consumers,consumer_code',
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])->first();

        $complaint = Complaint::create([
            'ticket_number' => 'TKT-' . \Illuminate\Support\Str::random(8),
            'consumer_id' => $consumer->id,
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'category' => $validated['category'] ?? null,
            'priority' => 'medium',
            'status' => 'pending',
            'created_by' => $consumer->id,
        ]);

        return $this->success([
            'id' => $complaint->id,
            'ticket_number' => $complaint->ticket_number,
            'subject' => $complaint->subject,
            'status' => $complaint->status,
            'created_at' => \Carbon\Carbon::parse($complaint->created_at)->format('Y-m-d'),
        ], 'Complaint submitted successfully', 201);
    }

    public function getConnection(Request $request)
    {
        $user = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->success([
                'consumer' => null,
                'meter' => null,
                'last_reading' => null,
            ]);
        }

        $meter = $consumer->meters()->first();
        $lastReading = MeterReading::where('consumer_id', $consumer->id)
            ->orderBy('reading_date', 'desc')
            ->first();
        $prevReading = MeterReading::where('consumer_id', $consumer->id)
            ->where('id', '!=', $lastReading?->id)
            ->orderBy('reading_date', 'desc')
            ->first();

        return $this->success([
            'consumer' => [
                'id' => $consumer->id,
                'consumer_code' => $consumer->consumer_code,
                'name' => $consumer->name,
                'phone' => $consumer->phone,
                'email' => $this->maskEmail($consumer->email),
                'address' => $consumer->address,
                'profile_photo' => $consumer->profile_photo,
                'connection_type' => $consumer->connection_type,
                'connection_status' => $consumer->connection_status,
                'connection_date' => $consumer->connection_date,
                'ward_number' => $consumer->ward_number,
                'municipality' => $consumer->municipality,
                'district' => $consumer->district,
                'province' => $consumer->province,
            ],
            'meter' => $meter ? [
                'meter_number' => $meter->meter_number,
                'meter_type' => $meter->meter_type,
                'installation_date' => $meter->installation_date ? \Carbon\Carbon::parse($meter->installation_date)->format('Y-m-d') : null,
                'initial_reading' => $meter->initial_reading,
            ] : null,
            'last_reading' => $lastReading ? [
                'current_reading' => $lastReading->current_reading,
                'previous_reading' => $prevReading?->current_reading ?? 0,
                'consumption' => $lastReading->consumption,
                'reading_date' => $lastReading->reading_date ? \Carbon\Carbon::parse($lastReading->reading_date)->format('Y-m-d') : null,
            ] : null,
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        $consumer = $this->findConsumerForUser($user);

        if (!$consumer) {
            return $this->error('Consumer profile not found', 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|max:20',
            'email' => 'sometimes|email|max:255',
            'address' => 'sometimes|string|max:500',
            'ward_number' => 'sometimes|string|max:10',
            'municipality' => 'sometimes|string|max:255',
            'district' => 'sometimes|string|max:255',
        ]);

        $consumer->update($validated);

        return $this->success([
            'consumer' => [
                'id' => $consumer->id,
                'consumer_code' => $consumer->consumer_code,
                'name' => $consumer->name,
                'phone' => $consumer->phone,
                'email' => $this->maskEmail($consumer->email),
                'address' => $consumer->address,
                'connection_type' => $consumer->connection_type,
                'connection_status' => $consumer->connection_status,
                'connection_date' => $consumer->connection_date,
                'ward_number' => $consumer->ward_number,
                'municipality' => $consumer->municipality,
                'district' => $consumer->district,
            ],
        ], 'Profile updated successfully');
    }
}
