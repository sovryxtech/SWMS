<?php

namespace App\Modules\MeterReader\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Models\Bill;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Employee\Models\Employee;
use App\Models\Notification;
use Illuminate\Http\Request;

class MeterReaderController extends Controller
{
    private function getReaderScope(Request $request): ?int
    {
        $employee = Employee::where('user_id', $request->user()->id)->first();
        return $employee?->work_ward_no;
    }

    public function dashboard(Request $request)
    {
        $user = $request->user();
        $today = now()->format('Y-m-d');
        $wardNo = $this->getReaderScope($request);

        // Consumers scoped to reader's ward
        $consumerQuery = Consumer::query()->active();
        if ($wardNo) $consumerQuery->where('ward_number', $wardNo);

        // Today's readings by this reader
        $todayReadings = MeterReading::where('reader_id', $user->id)
            ->whereDate('reading_date', $today)
            ->get();

        $totalAssigned = (clone $consumerQuery)->count();
        $completed = $todayReadings->count();
        $pending = max(0, $totalAssigned - $completed);

        // Consumers list with today's reading status
        $consumers = (clone $consumerQuery)
            ->with('meters')
            ->limit(20)
            ->get()
            ->map(function ($consumer) use ($todayReadings) {
                $reading = $todayReadings->firstWhere('consumer_id', $consumer->id);
                $meter = $consumer->meters->first();
                return [
                    'id' => $consumer->id,
                    'consumer_code' => $consumer->consumer_code,
                    'name' => $consumer->name,
                    'phone' => $consumer->phone,
                    'address' => $consumer->address,
                    'ward_number' => $consumer->ward_number,
                    'meter_number' => $meter?->meter_number,
                    'meter_id' => $meter?->id,
                    'reading_taken' => $reading !== null,
                    'current_reading' => $reading?->current_reading,
                    'consumption' => $reading?->consumption,
                ];
            });

        // Today's payments collected by this reader
        $todayPayments = Payment::where('collected_by', $user->id)
            ->whereDate('payment_date', $today)
            ->get();
        $paymentsCollected = $todayPayments->sum('amount');

        // Today's bills from readings taken today
        $todayBills = Bill::whereIn('meter_reading_id', $todayReadings->pluck('id'))->count();

        // Today's complaints
        $todayComplaints = Complaint::where('created_by', $user->id)
            ->whereDate('created_at', $today)
            ->count();

        $complaintsResolved = Complaint::where('assigned_to', $user->id)
            ->where('status', 'resolved')
            ->whereDate('resolved_at', $today)
            ->count();

        // Pending collection
        $pendingCollection = Bill::whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->whereHas('consumer', function ($q) use ($wardNo) {
                if ($wardNo) $q->where('ward_number', $wardNo);
            })
            ->sum('due_amount');

        // Recent activities
        $recentReadings = MeterReading::where('reader_id', $user->id)
            ->with('consumer')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn($r) => [
                'type' => 'reading',
                'icon' => 'CheckCircle2',
                'text' => "Reading completed for {$r->consumer?->name}",
                'time' => $r->created_at->diffForHumans(),
                'created_at' => $r->created_at,
            ]);

        $recentPayments = Payment::where('collected_by', $user->id)
            ->with('consumer')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn($p) => [
                'type' => 'payment',
                'icon' => 'DollarSign',
                'text' => "Payment collected from {$p->consumer?->name}",
                'time' => $p->created_at->diffForHumans(),
                'created_at' => $p->created_at,
            ]);

        $recentComplaints = Complaint::where('created_by', $user->id)
            ->with('consumer')
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn($c) => [
                'type' => 'complaint',
                'icon' => 'AlertTriangle',
                'text' => "Complaint registered by {$c->consumer?->name}",
                'time' => $c->created_at->diffForHumans(),
                'created_at' => $c->created_at,
            ]);

        $activities = collect()
            ->concat($recentReadings)
            ->concat($recentPayments)
            ->concat($recentComplaints)
            ->sortByDesc('created_at')
            ->take(10)
            ->values()
            ->map(fn($a) => $a->except('created_at'));

        // Recent notices (notifications)
        $notices = \App\Models\Notification::where(function ($q) use ($user) {
                $q->where('notifiable_id', $user->id)
                  ->orWhereNull('notifiable_id');
            })
            ->latest()
            ->limit(5)
            ->get(['id', 'title', 'message', 'type', 'created_at'])
            ->map(fn($n) => [
                'id' => $n->id,
                'title' => $n->title,
                'message' => $n->message,
                'type' => $n->type,
                'time' => $n->created_at->diffForHumans(),
            ]);

        return $this->success([
            'stats' => [
                'total_assigned' => $totalAssigned,
                'completed' => $completed,
                'pending' => $pending,
            ],
            'consumers' => $consumers,
            'summary' => [
                'bills_generated' => $todayBills,
                'payments_collected' => (float) $paymentsCollected,
                'pending_collection' => (float) $pendingCollection,
                'complaints_registered' => $todayComplaints,
                'complaints_resolved' => $complaintsResolved,
            ],
            'recent_activities' => $activities,
            'notices' => $notices,
        ]);
    }

    public function consumers(Request $request)
    {
        $today = now()->format('Y-m-d');

        $query = Consumer::with('meters')
            ->with(['meterReadings' => fn($q) => $q->latest()->limit(1)])
            ->withSum(['bills as outstanding_balance' => fn($q) => $q->whereIn('status', ['unpaid', 'partial', 'overdue'])], 'due_amount')
            ->active();

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        $consumers = $query->orderBy('name')
            ->paginate($request->per_page ?? 20);

        $consumers->getCollection()->transform(function ($consumer) use ($today) {
            $latestReading = $consumer->meterReadings->first();
            $meter = $consumer->meters->first();
            return [
                'id' => $consumer->id,
                'consumer_code' => $consumer->consumer_code,
                'name' => $consumer->name,
                'phone' => $consumer->phone,
                'address' => $consumer->address,
                'ward_number' => $consumer->ward_number,
                'meter_number' => $meter?->meter_number,
                'meter_id' => $meter?->id,
                'current_reading' => $latestReading?->current_reading,
                'previous_reading' => null,
                'consumption' => $latestReading?->consumption,
                'last_reading_date' => $latestReading?->reading_date?->format('Y-m-d'),
                'outstanding_balance' => (float) ($consumer->outstanding_balance ?? 0),
                'reading_taken' => $latestReading && $latestReading->reading_date?->format('Y-m-d') === $today,
            ];
        });

        return $this->paginatedSuccess($consumers);
    }

    public function pendingCount(Request $request)
    {
        $count = MeterReading::where('reader_id', $request->user()->id)
            ->where('is_synced', false)
            ->count();

        return $this->success(['count' => $count]);
    }
}
