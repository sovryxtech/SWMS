<?php

namespace App\Modules\Billing\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Settings\Models\Setting;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Tariff;
use App\Modules\Billing\Requests\BillRequest;
use App\Modules\Billing\Resources\BillResource;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use App\Mail\BillGeneratedMail;
use App\Http\Controllers\Notification\NotificationController;
use App\Traits\ResolvesOrganization;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class BillController extends Controller
{
    use ResolvesOrganization;
    private function scopeByUserRole(Builder $query, User $user): void
    {
        if ($user->role === 'citizen') {
            $consumer = Consumer::where('email', $user->email)
                ->orWhere('phone', $user->phone)
                ->first();
            if (!$consumer) {
                $query->whereRaw('1 = 0');
                return;
            }
            $query->where('consumer_id', $consumer->id);
        } elseif ($user->role === 'meter_reader') {
            $consumerIds = \App\Modules\MeterReading\Models\MeterReading::where('reader_id', $user->id)
                ->distinct()
                ->pluck('consumer_id');
            if ($consumerIds->isEmpty()) {
                $query->whereRaw('1 = 0');
                return;
            }
            $query->whereIn('consumer_id', $consumerIds);
        }
    }

    private function userCanViewConsumer(User $user, int $consumerId): bool
    {
        if (in_array($user->role, ['super_admin', 'admin', 'billing_staff', 'accountant', 'technician'])) {
            return true;
        }
        if ($user->role === 'citizen') {
            $consumer = Consumer::where('email', $user->email)
                ->orWhere('phone', $user->phone)
                ->first();
            return $consumer && $consumer->id === $consumerId;
        }
        if ($user->role === 'meter_reader') {
            return \App\Modules\MeterReading\Models\MeterReading::where('reader_id', $user->id)
                ->where('consumer_id', $consumerId)
                ->exists();
        }
        return false;
    }

    public function index(Request $request)
    {
        $validated = $request->validate([
            'status'         => 'nullable|string|in:unpaid,paid,partial,overdue,cancelled',
            'payment_status' => 'nullable|string|in:paid,due',
            'consumer_id'    => 'nullable|integer|exists:consumers,id',
            'search'         => 'nullable|string|max:255',
            'date_from'      => 'nullable|date_format:Y-m-d',
            'date_to'        => 'nullable|date_format:Y-m-d|after_or_equal:date_from',
            'per_page'       => 'nullable|integer|min:1|max:100',
            'has_meter_reading' => 'nullable|boolean',
            'province_id'    => 'nullable|integer|exists:provinces,id',
            'district_id'    => 'nullable|integer|exists:districts,id',
            'palika_id'      => 'nullable|integer|exists:palikas,id',
            'ward_id'        => 'nullable|integer|exists:wards,id',
        ]);

        $user = $request->user();
        $query = Bill::with('consumer');

        $this->scopeOrg($query, $request);
        $this->scopeByUserRole($query, $user);

        if ($request->filled('status')) {
            $query->where('status', $validated['status']);
        }

        if ($request->filled('payment_status')) {
            if ($validated['payment_status'] === 'paid') {
                $query->where('status', 'paid');
            } elseif ($validated['payment_status'] === 'due') {
                $query->whereIn('status', ['unpaid', 'partial', 'overdue']);
            }
        }

        if ($request->filled('consumer_id')) {
            if ($user->role !== 'citizen') {
                $query->where('consumer_id', $validated['consumer_id']);
            }
        }

        if ($request->filled('search')) {
            $searchTerm = $validated['search'];
            $query->where(function ($q) use ($searchTerm) {
                $q->where('bill_number', 'like', '%' . $searchTerm . '%')
                  ->orWhereHas('consumer', fn($cq) => $cq->where('name', 'like', '%' . $searchTerm . '%'));
            });
        }

        if ($request->filled('date_from')) {
            $query->where('billing_period_start', '>=', $validated['date_from']);
        }

        if ($request->filled('date_to')) {
            $query->where('billing_period_end', '<=', $validated['date_to']);
        }

        if ($request->filled('has_meter_reading') && $validated['has_meter_reading']) {
            $query->whereNotNull('meter_reading_id');
        }

        if ($request->filled('province_id')) {
            $query->whereHas('consumer', fn($q) => $q->where('province_id', $validated['province_id']));
        }

        if ($request->filled('district_id')) {
            $query->whereHas('consumer', fn($q) => $q->where('district_id', $validated['district_id']));
        }

        if ($request->filled('palika_id')) {
            $query->whereHas('consumer', fn($q) => $q->where('palika_id', $validated['palika_id']));
        }

        if ($request->filled('ward_id')) {
            $query->whereHas('consumer', fn($q) => $q->where('ward_id', $validated['ward_id']));
        }

        $bills = $query->orderBy('created_at', 'desc')
            ->paginate($validated['per_page'] ?? 15);

        $bills->getCollection()->transform(fn($b) => (new BillResource($b))->toArray(request()));

        return $this->paginatedSuccess($bills);
    }

    public function generate(BillRequest $request)
    {
        $consumer = Consumer::with('meters')->findOrFail($request->consumer_id);
        $meter = $consumer->meters()->active()->first();

        if (!$meter) {
            return $this->error('No active meter found for this consumer', 400);
        }

        $latestReading = MeterReading::where('meter_id', $meter->id)
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->first();

        $tariff = Tariff::active()
            ->effective()
            ->byConnectionType($consumer->connection_type)
            ->first();

        // Fallback defaults when no tariff is configured in the database
        if (!$tariff) {
            $tariff = (object) [
                'id' => null,
                'min_charge' => 200,
                'rate_per_unit' => 8,
                'service_charge' => 50,
                'penalty_rate' => 0,
            ];
        }

        $previousReading = $latestReading?->previous_reading ?? $meter->initial_reading;
        $currentReading = $latestReading?->current_reading ?? $previousReading;
        $consumption = max(0, $currentReading - $previousReading);

        $usageCharge = $consumption > 0
            ? max($tariff->min_charge, $consumption * $tariff->rate_per_unit)
            : $tariff->min_charge;

        $totalAmount = $usageCharge + $tariff->service_charge;

        // Compute tax from billing.taxes setting
        $taxAmount = 0;
        $taxName = null;
        $taxSetting = Setting::where('key', 'billing.taxes')->first();
        $taxConfig = $taxSetting?->value;
        if (($taxConfig['percent'] ?? 0) > 0) {
            $taxName = $taxConfig['name'] ?? 'VAT';
            $taxPercent = (float) $taxConfig['percent'];
            $taxAmount = round($totalAmount * $taxPercent / 100, 2);
        }

        // Compute late penalty on overdue unpaid bills
        $penaltyAmount = 0;
        $penaltySetting = Setting::where('key', 'billing.penalty')->first();
        $penaltyConfig = $penaltySetting?->value;
        if (($penaltyConfig['enabled'] ?? false) && ($penaltyConfig['rate'] ?? 0) > 0) {
            $graceDays = max(0, (int) ($penaltyConfig['grace_days'] ?? 0));
            $penaltyRate = (float) ($penaltyConfig['rate'] ?? 0);
            $cutoffDate = now()->subDays($graceDays);

            $overdueBills = Bill::where('consumer_id', $consumer->id)
                ->whereIn('status', ['unpaid', 'partial', 'overdue'])
                ->where('due_date', '<', $cutoffDate)
                ->get();

            foreach ($overdueBills as $ob) {
                $daysOverdue = now()->diffInDays($ob->due_date);
                $monthsOverdue = max(1, (int) ceil($daysOverdue / 30));
                $penaltyAmount += $ob->due_amount * ($penaltyRate / 100) * $monthsOverdue;
            }
            $penaltyAmount = round($penaltyAmount, 2);
        }

        $bill = Bill::create([
            'bill_number' => 'BILL-' . strtoupper(Str::random(10)),
            'organization_id' => $this->orgId($request),
            'consumer_id' => $consumer->id,
            'meter_id' => $meter->id,
            'meter_reading_id' => $latestReading?->id,
            'tariff_id' => $tariff->id,
            'billing_period_start' => $request->billing_period_start,
            'billing_period_end' => $request->billing_period_end,
            'due_date' => $request->due_date,
            'previous_reading' => $previousReading,
            'current_reading' => $currentReading,
            'consumption' => $consumption,
            'usage_charge' => $usageCharge,
            'service_charge' => $tariff->service_charge,
            'tax_name' => $taxName,
            'tax_amount' => $taxAmount,
            'penalty' => $penaltyAmount,
            'total_amount' => $totalAmount + $taxAmount + $penaltyAmount,
            'paid_amount' => 0,
            'due_amount' => $totalAmount + $taxAmount + $penaltyAmount,
            'status' => 'unpaid',
            'generated_by' => $request->user()->id,
            'notes' => $request->notes,
        ]);

        // Auto-generate QR code for the bill
        $bill->generateQrToken();

        $bill->load('consumer');

        // Send notification
        if ($bill->consumer->email) {
            Mail::to($bill->consumer->email)->queue(new BillGeneratedMail($bill));
        }
        NotificationController::sendToConsumer(
            $bill->consumer_id,
            'bill_generated',
            'New Bill Generated',
            "Bill {$bill->bill_number} of Rs. {$bill->total_amount} has been generated. Due date: {$bill->due_date->format('M d, Y')}.",
            ['bill_id' => $bill->id, 'bill_number' => $bill->bill_number, 'amount' => $bill->total_amount]
        );

        return $this->success(
            new BillResource($bill),
            'Bill generated successfully',
            201
        );
    }

    public function show(Bill $bill)
    {
        $user = request()->user();

        if (!$this->userCanViewConsumer($user, $bill->consumer_id)) {
            return $this->error('Forbidden: you are not authorized to view this bill', 403);
        }

        $bill->load(['consumer', 'payments', 'meter']);

        return $this->success(new BillResource($bill));
    }

    public function stats(Request $request)
    {
        $user = $request->user();
        $query = Bill::query();
        $this->scopeOrg($query, $request);
        $this->scopeByUserRole($query, $user);

        if ($request->boolean('has_meter_reading')) {
            $query->whereNotNull('meter_reading_id');
        }

        $totalAmount = (clone $query)->sum('total_amount');
        $totalPaid = (clone $query)->sum('paid_amount');
        $totalDue = (clone $query)->sum('due_amount');

        $overdueQuery = clone $query;
        $overdueQuery->where(function ($q) {
            $q->where('status', 'overdue')
              ->orWhere(function ($q2) {
                  $q2->whereIn('status', ['unpaid', 'partial'])
                     ->where('due_date', '<', now());
              });
        });
        $overdueAmount = $overdueQuery->sum('due_amount');

        $generatedCount = (clone $query)->count();

        return $this->success([
            'total_bills' => $generatedCount,
            'total_amount' => (float) $totalAmount,
            'total_collected' => (float) $totalPaid,
            'total_outstanding' => (float) $totalDue,
            'overdue_count' => $overdueQuery->count(),
            'overdue_amount' => (float) $overdueAmount,
            'collection_rate' => $totalAmount > 0 ? round(($totalPaid / $totalAmount) * 100, 2) : 0,
        ]);
    }

    public function destroy(Bill $bill)
    {
        $user = request()->user();

        if (!in_array($user->role, ['super_admin', 'admin'])) {
            return $this->error('Forbidden: only administrators can delete bills', 403);
        }

        $bill->delete();

        return $this->success(null, 'Bill deleted successfully');
    }

    public function overdue()
    {
        $user = request()->user();
        $query = Bill::with('consumer')->overdue();
        $this->scopeOrg($query, request());
        $this->scopeByUserRole($query, $user);

        $bills = $query->orderBy('due_date')->paginate(15);

        $bills->getCollection()->transform(fn($b) => (new BillResource($b))->toArray(request()));

        return $this->paginatedSuccess($bills);
    }
}
