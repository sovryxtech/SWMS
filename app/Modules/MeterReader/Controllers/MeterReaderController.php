<?php

namespace App\Modules\MeterReader\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;
use App\Modules\MeterReading\Models\Meter;
use App\Modules\Billing\Models\Payment;
use App\Modules\Billing\Models\Bill;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Employee\Models\Employee;
use App\Modules\Settings\Models\Setting;
use App\Models\Notification;
use App\Traits\MaskEmail;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MeterReaderController extends Controller
{
    use MaskEmail, ResolvesOrganization;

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
        $this->scopeOrg($consumerQuery, $request);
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
            ->map(function ($a) {
                unset($a['created_at']);
                return $a;
            });

        // Recent notices (notifications)
        $notices = \App\Models\Notification::where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhereNull('user_id');
            })
            ->latest()
            ->limit(5)
            ->get(['id', 'subject', 'message', 'type', 'created_at'])
            ->map(fn($n) => [
                'id' => $n->id,
                'title' => $n->subject,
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

        $this->scopeOrg($query, $request);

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
                'municipality' => $consumer->municipality,
                'district' => $consumer->district,
                'province' => $consumer->province,
                'meter_number' => $meter?->meter_number,
                'meter_id' => $meter?->id,
                'meters' => $consumer->meters->map(function ($m) {
                    return [
                        'id' => $m->id,
                        'meter_number' => $m->meter_number,
                        'meter_type' => $m->meter_type,
                        'initial_reading' => (float) $m->initial_reading,
                        'current_reading' => (float) $m->current_reading,
                        'installation_date' => $m->installation_date,
                        'last_reading_date' => $m->last_reading_date,
                        'status' => $m->status,
                        'location_description' => $m->location_description,
                    ];
                }),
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

    public function tasks(Request $request)
    {
        $user = $request->user();
        $wardNo = $this->getReaderScope($request);

        $tasks = collect();

        // 1. Assigned complaints
        $complaintQuery = Complaint::where(function ($q) use ($user, $wardNo) {
                $q->where('assigned_to', $user->id);
                if ($wardNo) $q->orWhere('ward_no', $wardNo);
            })
            ->whereIn('status', ['pending', 'in_progress']);
        $this->scopeOrg($complaintQuery, $request);
        $complaintQuery->with('consumer')
            ->latest()
            ->limit(10)
            ->get()
            ->each(function ($c) use ($tasks) {
                $tasks->push([
                    'id' => $c->ticket_number,
                    'task_type' => 'Complaint',
                    'consumer_code' => $c->consumer?->consumer_code ?? 'N/A',
                    'consumer_name' => $c->consumer?->name ?? 'N/A',
                    'priority' => $c->priority ?? 'medium',
                    'status' => $c->status === 'in_progress' ? 'in_progress' : 'pending',
                    'assigned_date' => $c->created_at->toISOString(),
                    'due_date' => $c->created_at->addDays(3)->format('Y-m-d'),
                    'description' => $c->subject . ': ' . $c->description,
                    'address' => $c->consumer?->address,
                    'assigned_by' => 'System',
                ]);
            });

        // 2. Consumers needing meter reading (no reading today)
        $today = now()->format('Y-m-d');
        $todayReadings = MeterReading::where('reader_id', $user->id)
            ->whereDate('reading_date', $today)
            ->pluck('consumer_id');

        $readingTaskQuery = Consumer::query()->active()
            ->when($wardNo, fn($q) => $q->where('ward_number', $wardNo))
            ->whereNotIn('id', $todayReadings);
        $this->scopeOrg($readingTaskQuery, $request);
        $readingTaskQuery->limit(15)
            ->get()
            ->each(function ($c) use ($tasks, $user) {
                $tasks->push([
                    'id' => 'RD-' . $c->consumer_code,
                    'task_type' => 'Meter Reading',
                    'consumer_code' => $c->consumer_code,
                    'consumer_name' => $c->name,
                    'priority' => 'medium',
                    'status' => 'pending',
                    'assigned_date' => $user->created_at->toISOString(),
                    'due_date' => now()->format('Y-m-d'),
                    'description' => "Take monthly meter reading for {$c->name}",
                    'address' => $c->address,
                    'assigned_by' => 'System',
                ]);
            });

        // 3. Overdue bills needing collection
        $billTaskQuery = Bill::whereIn('status', ['unpaid', 'partial', 'overdue'])
            ->whereHas('consumer', function ($q) use ($wardNo) {
                if ($wardNo) $q->where('ward_number', $wardNo);
            });
        $this->scopeOrg($billTaskQuery, $request);
        $billTaskQuery->with('consumer')
            ->latest('due_date')
            ->limit(10)
            ->get()
            ->each(function ($b) use ($tasks) {
                $tasks->push([
                    'id' => 'COL-' . $b->consumer->consumer_code,
                    'task_type' => 'Collection Visit',
                    'consumer_code' => $b->consumer->consumer_code,
                    'consumer_name' => $b->consumer->name,
                    'priority' => $b->due_amount > 5000 ? 'high' : 'medium',
                    'status' => 'pending',
                    'assigned_date' => $b->created_at->toISOString(),
                    'due_date' => $b->due_date?->format('Y-m-d') ?? now()->format('Y-m-d'),
                    'description' => "Collect outstanding payment of Rs. " . number_format($b->due_amount, 2),
                    'address' => $b->consumer->address,
                    'assigned_by' => 'System',
                ]);
            });

        $tasks = $tasks->sortByDesc('assigned_date')->values();

        return $this->success($tasks);
    }

    public function syncStatus(Request $request)
    {
        $user = $request->user();
        $wardNo = $this->getReaderScope($request);

        $pendingReadings = MeterReading::where('reader_id', $user->id)
            ->where('is_synced', false)
            ->count();

        $lastSyncReading = MeterReading::where('reader_id', $user->id)
            ->where('is_synced', true)
            ->latest('synced_at')
            ->first();

        $totalReadings = MeterReading::where('reader_id', $user->id)->count();
        $syncedReadings = MeterReading::where('reader_id', $user->id)->where('is_synced', true)->count();

        $recentSyncs = MeterReading::where('reader_id', $user->id)
            ->where('is_synced', true)
            ->with('consumer')
            ->latest('synced_at')
            ->limit(10)
            ->get()
            ->map(fn($r) => [
                'id' => (string) $r->id,
                'type' => 'Reading Synced',
                'consumer' => $r->consumer?->name ?? 'N/A',
                'detail' => 'Reading: ' . ($r->current_reading ?? 0),
                'time' => $r->synced_at?->format('h:i A') ?? '',
                'synced' => true,
            ]);

        return $this->success([
            'total' => $totalReadings,
            'synced' => $syncedReadings,
            'pending' => $pendingReadings,
            'failed' => 0,
            'pending_items' => [
                'readings' => $pendingReadings,
                'payments' => 0,
                'complaints' => 0,
            ],
            'last_sync' => $lastSyncReading?->synced_at?->format('d-M-Y h:i A') ?? 'Never',
            'recent_syncs' => $recentSyncs,
        ]);
    }

    public function syncReadings(Request $request)
    {
        $user = $request->user();
        $count = MeterReading::where('reader_id', $user->id)
            ->where('is_synced', false)
            ->update([
                'is_synced' => true,
                'synced_at' => now(),
            ]);

        return $this->success(['synced' => $count], "$count readings synced successfully");
    }

    /**
     * Download all consumers assigned to the meter reader for offline use.
     * If system setting offline.download_all_consumers is true, returns all consumers.
     */
    public function offlineConsumers(Request $request)
    {
        $user = $request->user();
        $wardNo = $this->getReaderScope($request);

        $downloadAll = Setting::where('key', 'offline.download_all_consumers')->value('value');

        $query = Consumer::with(['meters' => function ($q) {
                $q->where('status', 'active');
            }])
            ->with(['meterReadings' => function ($q) {
                $q->latest()->limit(1);
            }])
            ->withSum(['bills as outstanding_balance' => fn($q) => $q->whereIn('status', ['unpaid', 'partial', 'overdue'])], 'due_amount');

        $this->scopeOrg($query, $request);

        if ($downloadAll !== '1' && $wardNo) {
            $query->where('ward_number', $wardNo);
        }

        $consumers = $query->active()
            ->orderBy('name')
            ->get()
            ->map(function ($consumer) {
                $latestReading = $consumer->meterReadings->first();
                $meter = $consumer->meters->first();
                return [
                    'id' => $consumer->id,
                    'consumer_code' => $consumer->consumer_code,
                    'name' => $consumer->name,
                    'phone' => $consumer->phone,
                    'email' => $this->maskEmail($consumer->email),
                    'address' => $consumer->address,
                    'ward_number' => $consumer->ward_number,
                    'municipality' => $consumer->municipality,
                    'district' => $consumer->district,
                    'province' => $consumer->province,
                    'connection_type' => $consumer->connection_type,
                    'connection_status' => $consumer->connection_status,
                    'latitude' => $consumer->latitude,
                    'longitude' => $consumer->longitude,
                    'area_name' => $consumer->area_name,
                    'province_id' => $consumer->province_id,
                    'district_id' => $consumer->district_id,
                    'palika_id' => $consumer->palika_id,
                    'ward_no' => $consumer->ward_no,
                    'ward_name' => $consumer->ward_name,
                    'outstanding_balance' => (float) ($consumer->outstanding_balance ?? 0),
                    'meters' => $consumer->meters->map(function ($m) {
                        return [
                            'id' => $m->id,
                            'meter_number' => $m->meter_number,
                            'meter_type' => $m->meter_type,
                            'initial_reading' => (float) $m->initial_reading,
                            'current_reading' => (float) $m->current_reading,
                            'installation_date' => $m->installation_date,
                            'last_reading_date' => $m->last_reading_date,
                            'status' => $m->status,
                            'location_description' => $m->location_description,
                        ];
                    }),
                    'last_reading' => $latestReading ? [
                        'id' => $latestReading->id,
                        'previous_reading' => (float) $latestReading->previous_reading,
                        'current_reading' => (float) $latestReading->current_reading,
                        'consumption' => (float) $latestReading->consumption,
                        'reading_date' => $latestReading->reading_date,
                        'notes' => $latestReading->notes,
                    ] : null,
                    'updated_at' => $consumer->updated_at,
                ];
            });

        // Track last download time
        DB::table('meter_reader_sync_log')->updateOrInsert(
            ['user_id' => $user->id],
            [
                'last_download_at' => now(),
                'updated_at' => now(),
            ]
        );

        return $this->success([
            'consumers' => $consumers,
            'downloaded_at' => now()->toIso8601String(),
            'total' => $consumers->count(),
        ]);
    }

    /**
     * Get the last download/sync timestamp for incremental sync.
     */
    public function lastOfflineSync(Request $request)
    {
        $user = $request->user();

        $log = DB::table('meter_reader_sync_log')
            ->where('user_id', $user->id)
            ->first();

        $pendingReadings = MeterReading::where('reader_id', $user->id)
            ->where('source', 'pos')
            ->where('is_synced', false)
            ->count();

        $lastServerSync = MeterReading::where('reader_id', $user->id)
            ->where('is_synced', true)
            ->latest('synced_at')
            ->value('synced_at');

        return $this->success([
            'last_download_at' => $log?->last_download_at,
            'last_upload_at' => $log?->last_upload_at,
            'last_server_sync' => $lastServerSync,
            'pending_readings' => $pendingReadings,
        ]);
    }

    /**
     * Upload offline readings in bulk. Prevents duplicate readings
     * by checking consumer_id + reading_date + reader_id combination.
     */
    public function offlineSyncReadings(Request $request)
    {
        $validated = $request->validate([
            'readings' => 'required|array|min:1',
            'readings.*.consumer_id' => 'required|integer|exists:consumers,id',
            'readings.*.meter_id' => 'required|integer|exists:meters,id',
            'readings.*.previous_reading' => 'required|numeric|min:0',
            'readings.*.current_reading' => 'required|numeric|min:0',
            'readings.*.reading_date' => 'required|date',
            'readings.*.latitude' => 'nullable|numeric',
            'readings.*.longitude' => 'nullable|numeric',
            'readings.*.notes' => 'nullable|string|max:500',
            'readings.*.meter_image' => 'nullable|string',
            'readings.*.local_id' => 'nullable|string',
            'readings.*.meter_status' => 'nullable|string|max:50',
        ]);

        $user = $request->user();
        $synced = [];
        $duplicates = [];
        $errors = [];

        foreach ($validated['readings'] as $readingData) {
            // Duplicate check: same consumer + same date + same reader
            $existing = MeterReading::where('consumer_id', $readingData['consumer_id'])
                ->where('reader_id', $user->id)
                ->whereDate('reading_date', $readingData['reading_date'])
                ->exists();

            if ($existing) {
                $duplicates[] = [
                    'consumer_id' => $readingData['consumer_id'],
                    'reading_date' => $readingData['reading_date'],
                    'local_id' => $readingData['local_id'] ?? null,
                ];
                continue;
            }

            // Validate current reading >= previous reading
            if ($readingData['current_reading'] < $readingData['previous_reading']) {
                $errors[] = [
                    'consumer_id' => $readingData['consumer_id'],
                    'message' => 'Current reading cannot be less than previous reading',
                    'local_id' => $readingData['local_id'] ?? null,
                ];
                continue;
            }

            try {
                DB::beginTransaction();

                $reading = MeterReading::create([
                    'meter_id' => $readingData['meter_id'],
                    'consumer_id' => $readingData['consumer_id'],
                    'reader_id' => $user->id,
                    'previous_reading' => $readingData['previous_reading'],
                    'current_reading' => $readingData['current_reading'],
                    'consumption' => max(0, $readingData['current_reading'] - $readingData['previous_reading']),
                    'reading_date' => $readingData['reading_date'],
                    'meter_image' => $readingData['meter_image'] ?? null,
                    'latitude' => $readingData['latitude'] ?? null,
                    'longitude' => $readingData['longitude'] ?? null,
                    'is_synced' => true,
                    'synced_at' => now(),
                    'source' => 'pos',
                    'notes' => $readingData['notes'] ?? null,
                ]);

                // Update meter current reading
                Meter::where('id', $readingData['meter_id'])
                    ->update([
                        'current_reading' => $readingData['current_reading'],
                        'last_reading_date' => $readingData['reading_date'],
                    ]);

                DB::commit();

                $synced[] = [
                    'local_id' => $readingData['local_id'] ?? null,
                    'server_id' => $reading->id,
                    'consumer_id' => $readingData['consumer_id'],
                    'reading_date' => $readingData['reading_date'],
                ];
            } catch (\Exception $e) {
                DB::rollBack();
                $errors[] = [
                    'consumer_id' => $readingData['consumer_id'],
                    'message' => $e->getMessage(),
                    'local_id' => $readingData['local_id'] ?? null,
                ];
            }
        }

        // Update sync log
        DB::table('meter_reader_sync_log')->updateOrInsert(
            ['user_id' => $user->id],
            [
                'last_upload_at' => now(),
                'updated_at' => now(),
            ]
        );

        return $this->success([
            'synced' => $synced,
            'duplicates' => $duplicates,
            'errors' => $errors,
            'synced_count' => count($synced),
            'duplicate_count' => count($duplicates),
            'error_count' => count($errors),
        ], count($synced) . ' readings synced successfully');
    }

    /**
     * Get offline status for dashboard indicators.
     */
    public function offlineStatus(Request $request)
    {
        $user = $request->user();

        $log = DB::table('meter_reader_sync_log')
            ->where('user_id', $user->id)
            ->first();

        $pendingReadings = MeterReading::where('reader_id', $user->id)
            ->where('source', 'pos')
            ->where('is_synced', false)
            ->count();

        $totalConsumers = Consumer::query()->active()
            ->when(
                $wardNo = $this->getReaderScope($request),
                fn($q) => $q->where('ward_number', $wardNo)
            )->count();

        $todayReadings = MeterReading::where('reader_id', $user->id)
            ->whereDate('reading_date', now()->format('Y-m-d'))
            ->count();

        return $this->success([
            'total_consumers' => $totalConsumers,
            'read_today' => $todayReadings,
            'pending_sync' => $pendingReadings,
            'last_download_at' => $log?->last_download_at,
            'last_upload_at' => $log?->last_upload_at,
        ]);
    }
}
