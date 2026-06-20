<?php

namespace App\Modules\Report\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Bill;
use App\Modules\Billing\Models\Payment;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function dailyCollection(Request $request)
    {
        $date = $request->get('date', now()->toDateString());

        $payments = Payment::whereDate('payment_date', $date)
            ->with('consumer')
            ->get();

        $items = $payments->groupBy(fn($p) => $p->payment_date->format('Y-m-d H:i'))->map(function ($group, $period) {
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

        $collected = Payment::select(
            DB::raw("CAST(strftime('%m', payment_date) AS INTEGER) as m"),
            DB::raw('SUM(amount) as total')
        )
            ->whereYear('payment_date', $year)
            ->groupBy('m')
            ->pluck('total', 'm');

        $billed = Bill::select(
            DB::raw("CAST(strftime('%m', billing_period_start) AS INTEGER) as m"),
            DB::raw('SUM(total_amount) as total')
        )
            ->whereYear('billing_period_start', $year)
            ->groupBy('m')
            ->pluck('total', 'm');

        $items = [];
        foreach ($months as $m) {
            $c = (int)($collected[$m] ?? 0);
            $b = (int)($billed[$m] ?? 0);
            $items[] = [
                'month' => $monthNames[$m - 1],
                'year' => (int)$year,
                'billed' => $b,
                'collected' => $c,
                'outstanding' => $b - $c,
            ];
        }

        return $this->success($items);
    }

    public function outstandingReport()
    {
        $bills = Bill::unpaid()->with('consumer')->get();

        $items = $bills->groupBy(fn($b) => $b->consumer_id)->map(function ($group, $consumerId) {
            $first = $group->first();
            return [
                'consumer_name' => $first->consumer?->name ?? 'Unknown',
                'consumer_id' => (int)$consumerId,
                'ward' => (string)($first->consumer?->ward_id ?? ''),
                'total_billed' => (int)$group->sum('total_amount'),
                'total_paid' => 0,
                'balance' => (int)$group->sum('due_amount'),
            ];
        })->values();

        return $this->success($items);
    }

    public function consumerReport()
    {
        $consumers = Consumer::withCount(['bills', 'payments'])->get();

        $items = $consumers->map(function ($c) {
            return [
                'consumer_name' => $c->name,
                'consumer_id' => $c->id,
                'ward' => (string)($c->ward_id ?? ''),
                'connection_type' => $c->connection_type ?? 'domestic',
                'status' => $c->connection_status ?? 'active',
                'total_billed' => (int)$c->bills_count,
                'total_paid' => (int)$c->payments_count,
                'balance' => 0,
            ];
        });

        return $this->success($items);
    }

    public function complaintReport(Request $request)
    {
        $query = Complaint::with('consumer');

        if ($request->filled('date_from')) {
            $query->where('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->where('created_at', '<=', $request->date_to);
        }

        $complaints = $query->orderBy('created_at', 'desc')->get();

        $items = $complaints->map(function ($c) {
            return [
                'ticket' => $c->ticket_number ?? '#' . $c->id,
                'consumer_name' => $c->consumer?->name ?? 'Unknown',
                'ward' => (string)($c->consumer?->ward_id ?? ''),
                'category' => $c->category ?? 'General',
                'status' => $c->status ?? 'open',
                'created_at' => $c->created_at?->toDateString() ?? '',
                'resolved_at' => $c->resolved_at?->toDateString() ?? null,
            ];
        });

        return $this->success($items);
    }
}
