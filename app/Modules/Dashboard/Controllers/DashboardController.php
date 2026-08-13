<?php

namespace App\Modules\Dashboard\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;
use App\Models\User;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    use ResolvesOrganization;
    /**
     * Resolve date range from request params.
     * Supports: period (this_month, last_month, last_3_months, last_6_months, this_year, all_time)
     * Or explicit: date_from + date_to
     * Returns [Carbon|null $from, Carbon|null $to]
     */
    private function resolveDateRange(Request $request): array
    {
        if ($request->filled('date_from') || $request->filled('date_to')) {
            $from = $request->filled('date_from') ? Carbon::parse($request->date_from)->startOfDay() : null;
            $to   = $request->filled('date_to')   ? Carbon::parse($request->date_to)->endOfDay()     : null;
            return [$from, $to];
        }

        $period = $request->get('period', 'this_month');

        return match ($period) {
            'this_month'    => [now()->startOfMonth(), now()->endOfMonth()],
            'last_month'    => [now()->subMonth()->startOfMonth(), now()->subMonth()->endOfMonth()],
            'last_3_months' => [now()->subMonths(3)->startOfMonth(), now()->endOfMonth()],
            'last_6_months' => [now()->subMonths(6)->startOfMonth(), now()->endOfMonth()],
            'this_year'     => [now()->startOfYear(), now()->endOfYear()],
            'all_time'      => [null, null],
            default         => [now()->startOfMonth(), now()->endOfMonth()],
        };
    }

    public function summary(Request $request)
    {
        [$from, $to] = $this->resolveDateRange($request);

        // Consumers — counts are cumulative (not period-filtered) but new_consumers is period-scoped
        $newConsumersQuery = Consumer::query();
        $this->scopeOrg($newConsumersQuery, $request);
        if ($from) $newConsumersQuery->where('created_at', '>=', $from);
        if ($to)   $newConsumersQuery->where('created_at', '<=', $to);

        // Payments in period
        $paymentsQuery = Payment::query();
        $this->scopeOrg($paymentsQuery, $request);
        if ($from) $paymentsQuery->where('payment_date', '>=', $from);
        if ($to)   $paymentsQuery->where('payment_date', '<=', $to);

        // Bills generated in period
        $billsQuery = Bill::query();
        $this->scopeOrg($billsQuery, $request);
        if ($from) $billsQuery->where('created_at', '>=', $from);
        if ($to)   $billsQuery->where('created_at', '<=', $to);

        // Meter readings in period
        $meterQuery = MeterReading::query();
        $this->scopeOrg($meterQuery, $request);
        if ($from) $meterQuery->where('reading_date', '>=', $from);
        if ($to)   $meterQuery->where('reading_date', '<=', $to);

        // Complaints in period
        $complaintsQuery = Complaint::pending();
        $this->scopeOrg($complaintsQuery, $request);
        if ($from) $complaintsQuery->where('created_at', '>=', $from);
        if ($to)   $complaintsQuery->where('created_at', '<=', $to);

        $data = [
            // All-time totals (not period-filtered — structural counts)
            'total_consumers'      => Consumer::where(fn($q) => $this->scopeOrg($q, $request))->count(),
            'active_consumers'     => Consumer::active()->where(fn($q) => $this->scopeOrg($q, $request))->count(),
            'total_users'          => User::count(),
            'outstanding'          => Bill::unpaid()->where(fn($q) => $this->scopeOrg($q, $request))->sum('due_amount'),
            'overdue_bills_count'  => Bill::overdue()->where(fn($q) => $this->scopeOrg($q, $request))->count(),

            // Period-scoped metrics
            'new_consumers'        => $newConsumersQuery->count(),
            'total_bills'          => $billsQuery->count(),
            'total_collected'      => (float) $paymentsQuery->sum('amount'),
            'payments_count'       => $paymentsQuery->count(),
            'meter_readings_count' => $meterQuery->count(),
            'pending_complaints'   => $complaintsQuery->count(),

            // Period info
            'period'               => $request->get('period', 'this_month'),
            'date_from'            => $from?->toDateString(),
            'date_to'              => $to?->toDateString(),
        ];

        return $this->success($data);
    }

    public function monthlyRevenue(Request $request)
    {
        [$from, $to] = $this->resolveDateRange($request);

        // For "all_time" fall back to last 12 months so the chart isn't empty
        if (!$from) {
            $from = now()->subMonths(11)->startOfMonth();
            $to   = now()->endOfMonth();
        }

        $driver = DB::getDriverName();

        $monthSql = $driver === 'mysql'
            ? "DATE_FORMAT(payment_date, '%Y-%m')"
            : "strftime('%Y-%m', payment_date)";

        $revenue = Payment::select(
            DB::raw("{$monthSql} as month"),
            DB::raw('SUM(amount) as total'),
            DB::raw('COUNT(*) as count')
        )
            ->where(fn($q) => $this->scopeOrg($q, $request))
            ->where('payment_date', '>=', $from)
            ->where('payment_date', '<=', $to)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return $this->success($revenue);
    }

    public function recentBills(Request $request)
    {
        [$from, $to] = $this->resolveDateRange($request);

        $perPage = (int) $request->get('per_page', 6);
        $page    = (int) $request->get('page', 1);

        $query = Bill::with('consumer')->orderBy('created_at', 'desc');

        $this->scopeOrg($query, $request);

        if ($from) $query->where('created_at', '>=', $from);
        if ($to)   $query->where('created_at', '<=', $to);

        $bills = $query->paginate($perPage, ['*'], 'page', $page);

        return $this->success($bills);
    }

    public function collectionEfficiency(Request $request)
    {
        [$from, $to] = $this->resolveDateRange($request);

        $billsQuery    = Bill::where('status', '!=', 'cancelled');
        $paymentsQuery = Payment::query();

        $this->scopeOrg($billsQuery, $request);
        $this->scopeOrg($paymentsQuery, $request);

        if ($from) {
            $billsQuery->where('billing_period_end', '>=', $from->startOfMonth());
            $paymentsQuery->where('payment_date', '>=', $from);
        }
        if ($to) {
            $billsQuery->where('billing_period_end', '<=', $to->endOfMonth());
            $paymentsQuery->where('payment_date', '<=', $to);
        }

        $totalBilled    = (float) $billsQuery->sum('total_amount');
        $totalCollected = (float) $paymentsQuery->sum('amount');

        $efficiency = $totalBilled > 0
            ? min(100, round(($totalCollected / $totalBilled) * 100, 2))
            : 0;

        // Breakdown for collection summary pie
        $currentCollection = (float) $paymentsQuery->clone()
            ->whereHas('bill', fn($q) => $q->where('status', 'paid'))
            ->sum('amount');

        $arrearsCollection = (float) $paymentsQuery->clone()
            ->whereHas('bill', fn($q) => $q->where('status', 'partial'))
            ->sum('amount');

        $otherCollection = max(0, $totalCollected - $currentCollection - $arrearsCollection);

        return $this->success([
            'total_billed'       => $totalBilled,
            'total_collected'    => $totalCollected,
            'efficiency'         => $efficiency,
            'current_collection' => $currentCollection,
            'arrears_collection' => $arrearsCollection,
            'other_collection'   => $otherCollection,
        ]);
    }

    /**
     * Dashboard: payment verification list.
     * Returns recent pending payments + recently verified payments for the selected period.
     */
    public function paymentVerification(Request $request)
    {
        [$from, $to] = $this->resolveDateRange($request);
        $perPage = (int) $request->get('per_page', 5);

        $query = Payment::with('consumer')
            ->where('payment_status', 'pending');

        $this->scopeOrg($query, $request);

        if ($from) $query->where('payment_date', '>=', $from);
        if ($to)   $query->where('payment_date', '<=', $to);

        $pending = $query->orderBy('payment_date', 'desc')->limit($perPage)->get();

        // If few pending, backfill with recently verified in the period
        $remaining = $perPage - $pending->count();
        $verified = collect();
        if ($remaining > 0) {
            $vq = Payment::with('consumer')
                ->where('payment_status', 'verified')
                ->orderBy('payment_date', 'desc');
            if ($from) $vq->where('payment_date', '>=', $from);
            if ($to)   $vq->where('payment_date', '<=', $to);
            $verified = $vq->limit($remaining)->get();
        }

        return $this->success($pending->concat($verified)->values());
    }

    /**
     * Dashboard: recent new consumers for the selected period.
     */
    public function newConsumers(Request $request)
    {
        [$from, $to] = $this->resolveDateRange($request);
        $perPage = (int) $request->get('per_page', 5);

        $query = Consumer::query()->orderBy('created_at', 'desc');

        $this->scopeOrg($query, $request);

        if ($from) $query->where('created_at', '>=', $from);
        if ($to)   $query->where('created_at', '<=', $to);

        $consumers = $query->limit($perPage)->get(['id', 'consumer_code', 'name', 'connection_status', 'created_at']);

        return $this->success($consumers);
    }

    /**
     * Dashboard: recent notifications for the current user.
     */
    public function notifications(Request $request)
    {
        $perPage = (int) $request->get('per_page', 8);
        $user = $request->user();

        $query = \App\Models\Notification::query()
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc');

        $notifications = $query->limit($perPage)->get();

        return $this->success($notifications);
    }
}
