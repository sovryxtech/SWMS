<?php

namespace App\Modules\Report\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Employee\Models\Employee;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\MeterReading\Models\MeterReading;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    use ResolvesOrganization;
    private const VARIANTS = ['blue', 'green', 'amber', 'purple', 'rose', 'cyan', 'indigo', 'teal'];

    private function variant(int $i): string
    {
        return self::VARIANTS[$i % count(self::VARIANTS)];
    }

    private function filterByDate(Request $request, $query, string $column = 'created_at')
    {
        if ($request->filled('date_from')) {
            $query->where($column, '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->where($column, '<=', $request->date_to);
        }
    }

    // ─── LEGACY METHODS (kept for backward compatibility) ──────────

    public function dailyCollection(Request $request)
    {
        $date = $request->get('date', now()->toDateString());
        $query = Payment::whereDate('payment_date', $date)->with('consumer');
        $this->scopeOrg($query, $request);
        $payments = $query->get();
        $items = $payments->groupBy(fn($p) => $p->payment_date->format('Y-m-d'))->map(function ($group, $period) {
            return [
                'date' => $period,
                'cash' => $group->where('payment_method', 'cash')->sum('amount'),
                'online' => $group->whereIn('payment_method', ['esewa', 'khalti', 'fonepay'])->sum('amount'),
                'total' => $group->sum('amount'),
            ];
        })->values();
        return $this->success($items);
    }

    public function monthlyRevenue(Request $request)
    {
        $year = $request->get('year', now()->year);
        $months = range(1, 12);
        $monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        $driver = DB::getDriverName();
        $monthExtract = $driver === 'mysql'
            ? "EXTRACT(MONTH FROM %s)"
            : "CAST(strftime('%%m', %s) AS INTEGER)";

        $collected = Payment::select(
            DB::raw(sprintf($monthExtract, 'payment_date') . ' as m'),
            DB::raw('SUM(amount) as total')
        )->where(fn($q) => $this->scopeOrg($q, $request))->whereYear('payment_date', $year)->groupBy('m')->pluck('total', 'm');
        $billed = Bill::select(
            DB::raw(sprintf($monthExtract, 'billing_period_start') . ' as m'),
            DB::raw('SUM(total_amount) as total')
        )->where(fn($q) => $this->scopeOrg($q, $request))->whereYear('billing_period_start', $year)->groupBy('m')->pluck('total', 'm');
        $items = [];
        foreach ($months as $m) {
            $c = (int)($collected[$m] ?? 0);
            $b = (int)($billed[$m] ?? 0);
            $items[] = [
                'month' => $monthNames[$m - 1], 'year' => (int)$year,
                'billed' => $b, 'collected' => $c, 'outstanding' => $b - $c,
            ];
        }
        return $this->success($items);
    }

    public function outstandingReport()
    {
        $request = request();
        $query = Bill::unpaid()->with('consumer');
        $this->scopeOrg($query, $request);
        $bills = $query->get();
        $items = $bills->groupBy(fn($b) => $b->consumer_id)->map(function ($group, $consumerId) {
            $first = $group->first();
            return [
                'consumer_name' => $first->consumer?->name ?? 'Unknown',
                'consumer_id' => (int)$consumerId,
                'ward' => (string)($first->consumer?->ward_number ?? ''),
                'total_billed' => (int)$group->sum('total_amount'),
                'total_paid' => (int)$group->sum('paid_amount'),
                'balance' => (int)$group->sum('due_amount'),
            ];
        })->values();
        return $this->success($items);
    }

    // ─── CONSUMER REPORT ───────────────────────────────────────────

    public function consumerReport(Request $request)
    {
        $query = Consumer::query();
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'created_at');
        if ($request->filled('ward')) $query->where('ward_number', $request->ward);
        if ($request->filled('connection_type')) $query->where('connection_type', $request->connection_type);
        if ($request->filled('status')) $query->where('connection_status', $request->status);
        if ($request->filled('search')) $query->where(function ($q) {
            $q->where('name', 'like', '%' . request('search') . '%')
              ->orWhere('consumer_code', 'like', '%' . request('search') . '%')
              ->orWhere('phone', 'like', '%' . request('search') . '%');
        });

        $all = $query->get();
        $currentDue = Bill::whereIn('consumer_id', $all->pluck('id'))->whereIn('status', ['unpaid', 'overdue'])->sum('due_amount');
        $advance = Payment::whereIn('consumer_id', $all->pluck('id'))->where('payment_status', 'completed')->sum('amount')
            - Bill::whereIn('consumer_id', $all->pluck('id'))->sum('total_amount');

        $rows = $all->map(fn($c) => [
            'consumer_id' => $c->id,
            'consumer_code' => $c->consumer_code,
            'name' => $c->name,
            'mobile' => $c->phone,
            'address' => $c->address,
            'ward' => $c->ward_number,
            'connection_type' => $c->connection_type,
            'meter_number' => optional($c->meters()->first())->meter_number ?? '—',
            'status' => $c->connection_status,
            'registration_date' => $c->created_at?->toDateString(),
            'current_due' => (float) $c->bills()->whereIn('status', ['unpaid', 'overdue'])->sum('due_amount'),
            'advance_balance' => 0,
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Total Consumers', 'value' => $all->count(), 'variant' => $this->variant(0)],
                ['label' => 'Active', 'value' => $all->where('connection_status', 'active')->count(), 'variant' => $this->variant(1)],
                ['label' => 'Inactive', 'value' => $all->where('connection_status', 'inactive')->count(), 'variant' => $this->variant(2)],
                ['label' => 'Disconnected', 'value' => $all->where('connection_status', 'disconnected')->count(), 'variant' => $this->variant(3)],
                ['label' => 'New Connections', 'value' => $all->where('created_at', '>=', now()->subMonth())->count(), 'variant' => $this->variant(4)],
            ],
            'columns' => [
                ['key' => 'consumer_code', 'label' => 'Consumer ID'],
                ['key' => 'name', 'label' => 'Consumer Name'],
                ['key' => 'mobile', 'label' => 'Mobile'],
                ['key' => 'address', 'label' => 'Address'],
                ['key' => 'ward', 'label' => 'Ward'],
                ['key' => 'connection_type', 'label' => 'Connection Type'],
                ['key' => 'meter_number', 'label' => 'Meter Number'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'registration_date', 'label' => 'Registration Date'],
                ['key' => 'current_due', 'label' => 'Current Due'],
                ['key' => 'advance_balance', 'label' => 'Advance Balance'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── READING REPORT ────────────────────────────────────────────

    public function readingReport(Request $request)
    {
        if ($request->filled('status') && $request->status === 'pending') {
            $ids = MeterReading::pluck('consumer_id');
            $all = Consumer::whereNotIn('id', $ids)->where('connection_status', 'active')->get();

            $rows = $all->map(fn($c) => [
                'reading_date' => null,
                'consumer_id' => $c->id,
                'consumer_name' => $c->name ?? '—',
                'meter_number' => $c->meter?->meter_number ?? '—',
                'previous_reading' => 0,
                'current_reading' => 0,
                'consumption' => 0,
                'reader_name' => '—',
                'meter_status' => $c->meter?->status ?? '—',
            ]);

            return $this->success([
                'summary' => [
                    ['label' => 'Total Readings', 'value' => 0, 'variant' => $this->variant(0)],
                    ['label' => 'Completed', 'value' => 0, 'variant' => $this->variant(1)],
                    ['label' => 'Pending', 'value' => $all->count(), 'variant' => $this->variant(2)],
                    ['label' => 'Avg Consumption', 'value' => '0 kWh', 'variant' => $this->variant(3)],
                ],
                'columns' => [
                    ['key' => 'reading_date', 'label' => 'Reading Date'],
                    ['key' => 'consumer_id', 'label' => 'Consumer ID'],
                    ['key' => 'consumer_name', 'label' => 'Consumer Name'],
                    ['key' => 'meter_number', 'label' => 'Meter Number'],
                    ['key' => 'previous_reading', 'label' => 'Previous Reading'],
                    ['key' => 'current_reading', 'label' => 'Current Reading'],
                    ['key' => 'consumption', 'label' => 'Consumption'],
                    ['key' => 'reader_name', 'label' => 'Reader Name'],
                    ['key' => 'meter_status', 'label' => 'Meter Status'],
                ],
                'rows' => $rows->values(),
            ]);
        }

        $query = MeterReading::with(['consumer', 'reader']);
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'reading_date');
        if ($request->filled('ward')) $query->whereHas('consumer', fn($q) => $q->where('ward_number', $request->ward));
        if ($request->filled('reader_id')) $query->where('reader_id', $request->reader_id);
        if ($request->filled('search')) $query->whereHas('consumer', fn($q) => $q->where('name', 'like', '%' . $request->search . '%'));

        $all = $query->get();

        $rows = $all->map(fn($r) => [
            'reading_date' => $r->reading_date?->toDateString(),
            'consumer_id' => $r->consumer_id,
            'consumer_name' => $r->consumer?->name ?? '—',
            'meter_number' => $r->meter?->meter_number ?? '—',
            'previous_reading' => (float) $r->previous_reading,
            'current_reading' => (float) $r->current_reading,
            'consumption' => (float) $r->consumption,
            'reader_name' => $r->reader?->name ?? '—',
            'meter_status' => $r->meter?->status ?? '—',
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Total Readings', 'value' => $all->count(), 'variant' => $this->variant(0)],
                ['label' => 'Completed', 'value' => $all->count(), 'variant' => $this->variant(1)],
                ['label' => 'Pending', 'value' => MeterReading::where('reading_date', '<', now()->subMonth())->whereDoesntHave('bill')->count(), 'variant' => $this->variant(2)],
                ['label' => 'Avg Consumption', 'value' => round($all->avg('consumption'), 1) . ' kWh', 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'reading_date', 'label' => 'Reading Date'],
                ['key' => 'consumer_id', 'label' => 'Consumer ID'],
                ['key' => 'consumer_name', 'label' => 'Consumer Name'],
                ['key' => 'meter_number', 'label' => 'Meter Number'],
                ['key' => 'previous_reading', 'label' => 'Previous Reading'],
                ['key' => 'current_reading', 'label' => 'Current Reading'],
                ['key' => 'consumption', 'label' => 'Consumption'],
                ['key' => 'reader_name', 'label' => 'Reader Name'],
                ['key' => 'meter_status', 'label' => 'Meter Status'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── BILLING REPORT ────────────────────────────────────────────

    public function billingReport(Request $request)
    {
        $query = Bill::with('consumer');
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'billing_period_start');
        if ($request->filled('ward')) $query->whereHas('consumer', fn($q) => $q->where('ward_number', $request->ward));
        if ($request->filled('status')) $query->where('status', $request->status);
        if ($request->filled('search')) $query->whereHas('consumer', fn($q) => $q->where('name', 'like', '%' . $request->search . '%'));

        $all = $query->get();

        $rows = $all->map(fn($b) => [
            'bill_number' => $b->bill_number,
            'consumer' => $b->consumer?->name ?? '—',
            'billing_month' => $b->billing_period_start?->format('M Y'),
            'consumption' => (float) $b->consumption,
            'current_bill' => (float) $b->usage_charge,
            'previous_due' => 0,
            'advance_adjustment' => 0,
            'total_payable' => (float) $b->total_amount,
            'status' => $b->status,
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Bills Generated', 'value' => $all->count(), 'variant' => $this->variant(0)],
                ['label' => 'Paid', 'value' => $all->where('status', 'paid')->count(), 'variant' => $this->variant(1)],
                ['label' => 'Unpaid', 'value' => $all->whereIn('status', ['unpaid', 'overdue'])->count(), 'variant' => $this->variant(2)],
                ['label' => 'Revenue Generated', 'value' => 'Rs ' . number_format($all->sum('total_amount'), 0), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'bill_number', 'label' => 'Bill Number'],
                ['key' => 'consumer', 'label' => 'Consumer'],
                ['key' => 'billing_month', 'label' => 'Billing Month'],
                ['key' => 'consumption', 'label' => 'Consumption'],
                ['key' => 'current_bill', 'label' => 'Current Bill'],
                ['key' => 'previous_due', 'label' => 'Previous Due'],
                ['key' => 'advance_adjustment', 'label' => 'Advance Adjustment'],
                ['key' => 'total_payable', 'label' => 'Total Payable'],
                ['key' => 'status', 'label' => 'Status'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── COLLECTION REPORT ─────────────────────────────────────────

    public function collectionReport(Request $request)
    {
        $query = Payment::with(['consumer', 'collector']);
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'payment_date');
        if ($request->filled('ward')) $query->whereHas('consumer', fn($q) => $q->where('ward_number', $request->ward));
        if ($request->filled('collector')) $query->where('collected_by', $request->collector);
        if ($request->filled('payment_method')) $query->where('payment_method', $request->payment_method);

        $all = $query->get();
        $onlineMethods = ['esewa', 'khalti', 'fonepay', 'bank_transfer', 'qr'];
        $totalBill = Bill::sum('total_amount');
        $totalPaid = Payment::where('payment_status', 'completed')->sum('amount');

        $rows = $all->map(fn($p) => [
            'receipt_number' => $p->receipt_number,
            'consumer' => $p->consumer?->name ?? '—',
            'amount' => (float) $p->amount,
            'payment_method' => $p->payment_method,
            'collector' => $p->collector?->name ?? '—',
            'collection_date' => $p->payment_date?->toDateString(),
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Total Collection', 'value' => 'Rs ' . number_format($all->sum('amount'), 0), 'variant' => $this->variant(0)],
                ['label' => 'Cash', 'value' => 'Rs ' . number_format($all->where('payment_method', 'cash')->sum('amount'), 0), 'variant' => $this->variant(1)],
                ['label' => 'Online', 'value' => 'Rs ' . number_format($all->whereIn('payment_method', $onlineMethods)->sum('amount'), 0), 'variant' => $this->variant(2)],
                ['label' => 'Outstanding', 'value' => 'Rs ' . number_format(max(0, $totalBill - $totalPaid), 0), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'receipt_number', 'label' => 'Receipt Number'],
                ['key' => 'consumer', 'label' => 'Consumer'],
                ['key' => 'amount', 'label' => 'Amount Collected'],
                ['key' => 'payment_method', 'label' => 'Payment Method'],
                ['key' => 'collector', 'label' => 'Collector'],
                ['key' => 'collection_date', 'label' => 'Collection Date'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── PAYMENT REPORT ────────────────────────────────────────────

    public function paymentReport(Request $request)
    {
        $query = Payment::with(['consumer', 'bill']);
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'payment_date');
        if ($request->filled('payment_method')) $query->where('payment_method', $request->payment_method);
        if ($request->filled('payment_status')) $query->where('payment_status', $request->payment_status);

        $all = $query->get();

        $rows = $all->map(fn($p) => [
            'transaction_id' => $p->transaction_id ?? '—',
            'receipt_number' => $p->receipt_number,
            'consumer' => $p->consumer?->name ?? '—',
            'amount' => (float) $p->amount,
            'method' => $p->payment_method,
            'status' => $p->payment_status,
            'date' => $p->payment_date?->toDateString(),
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Total Transactions', 'value' => $all->count(), 'variant' => $this->variant(0)],
                ['label' => 'Successful', 'value' => $all->where('payment_status', 'completed')->count(), 'variant' => $this->variant(1)],
                ['label' => 'Failed', 'value' => $all->where('payment_status', 'failed')->count(), 'variant' => $this->variant(2)],
                ['label' => 'Refunds', 'value' => $all->where('payment_method', 'refund')->count(), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'transaction_id', 'label' => 'Transaction ID'],
                ['key' => 'receipt_number', 'label' => 'Receipt Number'],
                ['key' => 'consumer', 'label' => 'Consumer'],
                ['key' => 'amount', 'label' => 'Amount'],
                ['key' => 'method', 'label' => 'Method'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'date', 'label' => 'Date'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── COMPLAINT REPORT ──────────────────────────────────────────

    public function complaintReport(Request $request)
    {
        $query = Complaint::with(['consumer', 'assignedTo']);
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'created_at');
        if ($request->filled('ward')) $query->where('ward_no', $request->ward);
        if ($request->filled('category')) $query->where('category', $request->category);
        if ($request->filled('priority')) $query->where('priority', $request->priority);
        if ($request->filled('status')) $query->where('status', $request->status);

        $all = $query->get();

        $rows = $all->map(fn($c) => [
            'ticket_number' => $c->ticket_number,
            'consumer' => $c->consumer?->name ?? '—',
            'category' => $c->category,
            'priority' => $c->priority,
            'status' => $c->status,
            'assigned_to' => $c->assignedTo?->name ?? '—',
            'created_date' => $c->created_at?->toDateString(),
            'resolved_date' => $c->resolved_at?->toDateString() ?? '—',
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Open', 'value' => $all->where('status', 'pending')->count(), 'variant' => $this->variant(0)],
                ['label' => 'In Progress', 'value' => $all->where('status', 'in_progress')->count(), 'variant' => $this->variant(1)],
                ['label' => 'Resolved', 'value' => $all->where('status', 'resolved')->count(), 'variant' => $this->variant(2)],
                ['label' => 'Rejected', 'value' => $all->where('status', 'closed')->count(), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'ticket_number', 'label' => 'Ticket Number'],
                ['key' => 'consumer', 'label' => 'Consumer'],
                ['key' => 'category', 'label' => 'Complaint Type'],
                ['key' => 'priority', 'label' => 'Priority'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'assigned_to', 'label' => 'Assigned To'],
                ['key' => 'created_date', 'label' => 'Created Date'],
                ['key' => 'resolved_date', 'label' => 'Resolved Date'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── METER REPORT ──────────────────────────────────────────────

    public function meterReport(Request $request)
    {
        $query = Meter::with('consumer');
        $this->scopeOrg($query, $request);
        if ($request->filled('status')) $query->where('status', $request->status);
        if ($request->filled('ward')) $query->whereHas('consumer', fn($q) => $q->where('ward_number', $request->ward));
        if ($request->filled('search')) $query->where(function ($q) {
            $q->where('meter_number', 'like', '%' . request('search') . '%')
              ->orWhereHas('consumer', fn($c) => $c->where('name', 'like', '%' . request('search') . '%'));
        });

        $all = $query->get();

        $rows = $all->map(fn($m) => [
            'meter_number' => $m->meter_number,
            'consumer' => $m->consumer?->name ?? '—',
            'meter_size' => $m->meter_type,
            'status' => $m->status,
            'installation_date' => $m->installation_date?->toDateString(),
            'last_reading' => (float) $m->current_reading,
            'replacement_date' => '—',
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'Installed Meters', 'value' => $all->count(), 'variant' => $this->variant(0)],
                ['label' => 'Active', 'value' => $all->where('status', 'active')->count(), 'variant' => $this->variant(1)],
                ['label' => 'Faulty', 'value' => $all->where('status', 'faulty')->count(), 'variant' => $this->variant(2)],
                ['label' => 'Damaged', 'value' => $all->where('status', 'damaged')->count(), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'meter_number', 'label' => 'Meter Number'],
                ['key' => 'consumer', 'label' => 'Consumer'],
                ['key' => 'meter_size', 'label' => 'Meter Size'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'installation_date', 'label' => 'Installation Date'],
                ['key' => 'last_reading', 'label' => 'Last Reading'],
                ['key' => 'replacement_date', 'label' => 'Replacement Date'],
            ],
            'rows' => $rows->values(),
        ]);
    }

    // ─── WARD REPORT ───────────────────────────────────────────────

    public function wardReport(Request $request)
    {
        $baseConsumerQuery = Consumer::query();
        $this->scopeOrg($baseConsumerQuery, $request);

        $wards = (clone $baseConsumerQuery)->select('ward_number')
            ->whereNotNull('ward_number')
            ->distinct()
            ->pluck('ward_number')
            ->sort()
            ->values();

        $rows = [];
        foreach ($wards as $ward) {
            $consumerIds = (clone $baseConsumerQuery)->where('ward_number', $ward)->pluck('id');
            $bills = Bill::whereIn('consumer_id', $consumerIds);
            $this->scopeOrg($bills, $request);
            $revenue = (float) $bills->sum('total_amount');
            $paymentQuery = Payment::whereIn('consumer_id', $consumerIds)->where('payment_status', 'completed');
            $this->scopeOrg($paymentQuery, $request);
            $collections = (float) $paymentQuery->sum('amount');
            $complaintQuery = Complaint::whereIn('consumer_id', $consumerIds);
            $this->scopeOrg($complaintQuery, $request);
            $complaints = $complaintQuery->count();

            $rows[] = [
                'ward' => "Ward $ward",
                'consumers' => $consumerIds->count(),
                'bills_generated' => $bills->count(),
                'revenue' => $revenue,
                'collections' => $collections,
                'outstanding_due' => max(0, $revenue - $collections),
                'complaints' => $complaints,
            ];
        }

        $totalConsumers = collect($rows)->sum('consumers');
        $totalRevenue = collect($rows)->sum('revenue');
        $totalCollection = collect($rows)->sum('collections');

        return $this->success([
            'summary' => [
                ['label' => 'Consumers', 'value' => $totalConsumers, 'variant' => $this->variant(0)],
                ['label' => 'Revenue', 'value' => 'Rs ' . number_format($totalRevenue, 0), 'variant' => $this->variant(1)],
                ['label' => 'Collection', 'value' => 'Rs ' . number_format($totalCollection, 0), 'variant' => $this->variant(2)],
                ['label' => 'Complaints', 'value' => collect($rows)->sum('complaints'), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'ward', 'label' => 'Ward'],
                ['key' => 'consumers', 'label' => 'Consumers'],
                ['key' => 'bills_generated', 'label' => 'Bills Generated'],
                ['key' => 'revenue', 'label' => 'Revenue'],
                ['key' => 'collections', 'label' => 'Collections'],
                ['key' => 'outstanding_due', 'label' => 'Outstanding Due'],
                ['key' => 'complaints', 'label' => 'Complaints'],
            ],
            'rows' => $rows,
        ]);
    }

    // ─── STAFF REPORT ──────────────────────────────────────────────

    public function staffReport(Request $request)
    {
        $empQuery = Employee::with('user')->active();
        $this->scopeOrg($empQuery, $request);
        $employees = $empQuery->get();

        $rows = [];
        foreach ($employees as $emp) {
            $userId = $emp->user_id;
            $readings = MeterReading::where('reader_id', $userId)->count();
            $collections = Payment::where('collected_by', $userId)->sum('amount');
            $resolved = Complaint::where('assigned_to', $userId)->where('status', 'resolved')->count();

            $rows[] = [
                'name' => $emp->user?->name ?? $emp->employee_code,
                'role' => $emp->designation ?? $emp->department,
                'department' => $emp->department ?? '—',
                'readings_completed' => $readings,
                'collections' => 'Rs ' . number_format($collections, 0),
                'complaints_resolved' => $resolved,
                'attendance' => '—',
                'performance_score' => '—',
            ];
        }

        $totalCollections = collect($rows)->sum(fn($r) => (float) str_replace(['Rs ', ','], '', $r['collections']));

        return $this->success([
            'summary' => [
                ['label' => 'Total Staff', 'value' => $employees->count(), 'variant' => $this->variant(0)],
                ['label' => 'Readings Completed', 'value' => collect($rows)->sum('readings_completed'), 'variant' => $this->variant(1)],
                ['label' => 'Collections Made', 'value' => 'Rs ' . number_format($totalCollections, 0), 'variant' => $this->variant(2)],
                ['label' => 'Complaints Resolved', 'value' => collect($rows)->sum('complaints_resolved'), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'name', 'label' => 'Staff Name'],
                ['key' => 'role', 'label' => 'Role'],
                ['key' => 'department', 'label' => 'Department'],
                ['key' => 'readings_completed', 'label' => 'Readings Completed'],
                ['key' => 'collections', 'label' => 'Collections'],
                ['key' => 'complaints_resolved', 'label' => 'Complaints Resolved'],
                ['key' => 'attendance', 'label' => 'Attendance %'],
                ['key' => 'performance_score', 'label' => 'Performance Score'],
            ],
            'rows' => $rows,
        ]);
    }

    // ─── AUDIT REPORT ──────────────────────────────────────────────

    public function auditReport(Request $request)
    {
        $query = AuditLog::with('user');
        $this->scopeOrg($query, $request);
        $this->filterByDate($request, $query, 'created_at');
        if ($request->filled('module')) $query->where('module', $request->module);
        if ($request->filled('action')) $query->where('action', $request->action);

        $all = $query->orderBy('created_at', 'desc')->get();

        $rows = $all->map(fn($log) => [
            'date_time' => $log->created_at?->toDateTimeString(),
            'user' => $log->user?->name ?? 'System',
            'module' => $log->module,
            'action' => $log->action,
            'record_id' => $log->record_id ?? '—',
            'old_value' => $log->old_value ?? '—',
            'new_value' => $log->new_value ?? '—',
            'ip_address' => $log->ip_address ?? '—',
        ]);

        return $this->success([
            'summary' => [
                ['label' => 'User Actions', 'value' => $all->where('action', '!=', 'system')->count(), 'variant' => $this->variant(0)],
                ['label' => 'Bill Changes', 'value' => $all->where('module', 'billing')->count(), 'variant' => $this->variant(1)],
                ['label' => 'Payment Changes', 'value' => $all->where('module', 'payment')->count(), 'variant' => $this->variant(2)],
                ['label' => 'Consumer Updates', 'value' => $all->where('module', 'consumer')->count(), 'variant' => $this->variant(3)],
            ],
            'columns' => [
                ['key' => 'date_time', 'label' => 'Date Time'],
                ['key' => 'user', 'label' => 'User'],
                ['key' => 'module', 'label' => 'Module'],
                ['key' => 'action', 'label' => 'Action'],
                ['key' => 'record_id', 'label' => 'Record ID'],
                ['key' => 'old_value', 'label' => 'Old Value'],
                ['key' => 'new_value', 'label' => 'New Value'],
                ['key' => 'ip_address', 'label' => 'IP Address'],
            ],
            'rows' => $rows->values(),
        ]);
    }
}
