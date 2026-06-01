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
            ->with(['collector', 'consumer'])
            ->get();

        $summary = [
            'date' => $date,
            'total_collections' => $payments->sum('amount'),
            'transaction_count' => $payments->count(),
            'cash' => $payments->where('payment_method', 'cash')->sum('amount'),
            'online' => $payments->whereIn('payment_method', ['esewa', 'khalti', 'fonepay'])->sum('amount'),
            'qr' => $payments->where('payment_method', 'qr')->sum('amount'),
        ];

        return $this->success([
            'summary' => $summary,
            'transactions' => $payments,
        ]);
    }

    public function monthlyRevenue(Request $request)
    {
        $year = $request->get('year', now()->year);

        $monthly = Payment::select(
            DB::raw("strftime('%m', payment_date) as month"),
            DB::raw('SUM(amount) as total'),
            DB::raw('COUNT(*) as count')
        )
            ->whereYear('payment_date', $year)
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return $this->success($monthly);
    }

    public function outstandingReport()
    {
        $bills = Bill::unpaid()
            ->with('consumer')
            ->orderBy('due_date')
            ->get()
            ->groupBy(fn($bill) => $bill->due_date->format('Y-m'));

        $summary = [
            'total_outstanding' => Bill::unpaid()->sum('due_amount'),
            'overdue_count' => Bill::overdue()->count(),
            'total_overdue_amount' => Bill::overdue()->sum('due_amount'),
        ];

        return $this->success([
            'summary' => $summary,
            'by_month' => $bills,
        ]);
    }

    public function consumerReport()
    {
        $consumers = Consumer::withCount(['bills', 'payments', 'complaints'])
            ->withBillsSummary()
            ->orderBy('name')
            ->paginate(15);

        return $this->paginatedSuccess($consumers);
    }

    public function complaintReport(Request $request)
    {
        $query = Complaint::with(['consumer', 'assignedTo']);

        if ($request->filled('date_from')) {
            $query->where('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->where('created_at', '<=', $request->date_to);
        }

        $complaints = $query->orderBy('created_at', 'desc')->paginate(15);

        return $this->paginatedSuccess($complaints);
    }
}
