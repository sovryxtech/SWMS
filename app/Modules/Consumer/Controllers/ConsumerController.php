<?php

namespace App\Modules\Consumer\Controllers;

use App\Http\Controllers\Controller;
use App\Mail\SetPasswordMail;
use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Consumer\Requests\ConsumerRequest;
use App\Modules\Consumer\Resources\ConsumerResource;
use App\Traits\MaskEmail;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class ConsumerController extends Controller
{
    use MaskEmail, ResolvesOrganization;

    public function index(Request $request)
    {
        $query = Consumer::with(['province', 'district', 'palika'])
            ->withCount('bills', 'meters')
            ->withBillsSummary();

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $query->search($request->search);
        }

        if ($request->filled('ward')) {
            $query->byWard($request->ward);
        }

        if ($request->filled('connection_type')) {
            $query->byConnectionType($request->connection_type);
        }

        if ($request->filled('connection_status')) {
            $query->where('connection_status', $request->connection_status);
        }

        if ($request->filled('province_id')) {
            $query->where('province_id', $request->province_id);
        }

        if ($request->filled('district_id')) {
            $query->where('district_id', $request->district_id);
        }

        if ($request->filled('palika_id')) {
            $query->where('palika_id', $request->palika_id);
        }

        if ($request->filled('ward_no')) {
            $query->where('ward_no', $request->ward_no);
        }

        // Filter by payment status: paid = has no unpaid bills, due = has unpaid bills
        if ($request->filled('payment_status')) {
            if ($request->payment_status === 'paid') {
                $query->whereDoesntHave('bills', fn($q) => $q->whereIn('status', ['unpaid', 'partial', 'overdue']));
            } elseif ($request->payment_status === 'due') {
                $query->whereHas('bills', fn($q) => $q->whereIn('status', ['unpaid', 'partial', 'overdue']));
            }
        }

        $consumers = $query->orderBy('updated_at', 'desc')
            ->paginate($request->per_page ?? 10);

        $consumers->getCollection()->transform(fn($c) => (new ConsumerResource($c))->toArray(request()));

        return $this->paginatedSuccess($consumers);
    }

    private function handleDocuments(Consumer $consumer, ConsumerRequest $request): void
    {
        if ($request->hasFile('documents')) {
            $types = $request->input('document_types', []);
            foreach ($request->file('documents') as $i => $file) {
                $type = $types[$i] ?? 'other';
                $path = $file->store('consumer-documents', 'public');
                $consumer->documents()->create([
                    'document_type' => $type,
                    'file_path' => $path,
                    'original_name' => $file->getClientOriginalName(),
                ]);
            }
        }
    }

    public function store(ConsumerRequest $request)
    {
        $data = $request->validated();
        if ($request->hasFile('profile_photo')) {
            $data['profile_photo_path'] = $request->file('profile_photo')->store('profile-photos', 'public');
        }
        $consumer = Consumer::create([
            ...$data,
            'organization_id' => $this->orgId($request),
            'created_by' => $request->user()->id,
        ]);

        $this->handleDocuments($consumer, $request);

        return $this->success(
            new ConsumerResource($consumer),
            'Consumer created successfully',
            201
        );
    }

    public function show(Consumer $consumer)
    {
        $user = request()->user();
        if ($user->role === 'citizen') {
            $ownConsumer = Consumer::where('email', $user->email)->first();
            if (!$ownConsumer || $ownConsumer->id !== $consumer->id) {
                return $this->error('Forbidden: you can only view your own consumer record', 403);
            }
        }

        $consumer->load([
            'province', 'district', 'palika', 'ward',
            'meters',
            'documents',
            'bills' => function ($q) {
                $q->latest()->limit(12);
            },
            'payments' => function ($q) {
                $q->latest()->limit(10);
            },
            'complaints' => function ($q) {
                $q->latest()->limit(10);
            },
        ]);

        // Consumption summary for last 6 months
        $consumption = \App\Modules\Billing\Models\Bill::where('consumer_id', $consumer->id)
            ->where('created_at', '>=', now()->subMonths(6))
            ->orderBy('created_at')
            ->get(['billing_period_start', 'consumption'])
            ->map(fn($b) => [
                'month'       => \Carbon\Carbon::parse($b->billing_period_start)->format('M'),
                'consumption' => (float) $b->consumption,
            ]);

        $data = (new \App\Modules\Consumer\Resources\ConsumerResource($consumer))->toArray(request());

        // Resolve location names from loaded relationships when not already on resource
        // Note: use getRelation() not ->province to avoid the legacy text column shadowing the relationship
        $province = $consumer->relationLoaded('province') ? $consumer->getRelation('province') : null;
        $district = $consumer->relationLoaded('district') ? $consumer->getRelation('district') : null;
        $palika   = $consumer->relationLoaded('palika')   ? $consumer->getRelation('palika')   : null;
        $ward     = $consumer->relationLoaded('ward')     ? $consumer->getRelation('ward')     : null;

        if (empty($data['province_name']) && $province) {
            $data['province_name'] = $province->name;
        }
        if (empty($data['district_name']) && $district) {
            $data['district_name'] = $district->name;
        }
        if (empty($data['palika_name']) && $palika) {
            $data['palika_name'] = $palika->name;
        }
        if (empty($data['ward_name']) && $ward) {
            $data['ward_name'] = $ward->name ?? ('Ward ' . $ward->ward_number);
        }

        // Calculate billing summary since withBillsSummary() is not used on show()
        $data['total_billed'] = (float) \App\Modules\Billing\Models\Bill::where('consumer_id', $consumer->id)
            ->where('status', '!=', 'cancelled')
            ->sum('total_amount');
        $data['total_paid'] = (float) \App\Modules\Billing\Models\Bill::where('consumer_id', $consumer->id)
            ->where('status', 'paid')
            ->sum('total_amount');

        // Serialize to arrays so accessors (e.g. url) are included
        $data['payments']            = $consumer->payments->toArray();
        $data['complaints']          = $consumer->complaints->toArray();
        $data['bills']               = $consumer->bills->toArray();
        $data['documents']           = $consumer->documents->map(fn($d) => $d->toArray())->values()->toArray();
        $data['consumption_summary'] = $consumption;

        return $this->success($data);
    }

    public function update(ConsumerRequest $request, Consumer $consumer)
    {
        $data = $request->validated();
        if ($request->hasFile('profile_photo')) {
            $data['profile_photo_path'] = $request->file('profile_photo')->store('profile-photos', 'public');
        }
        $consumer->update($data);

        $this->handleDocuments($consumer, $request);

        return $this->success(
            new ConsumerResource($consumer),
            'Consumer updated successfully'
        );
    }

    public function verify(Consumer $consumer)
    {
        $consumer->update([
            'connection_status' => 'active',
            'connection_date'   => $consumer->connection_date ?? now()->toDateString(),
        ]);

        $user = User::where('email', $consumer->email)->first();

        if (!$user) {
            try {
                $user = User::create([
                    'name'     => $consumer->name,
                    'email'    => $consumer->email,
                    'phone'    => $consumer->phone,
                    'password' => Hash::make(Str::random(40)),
                    'role'     => 'citizen',
                ]);
            } catch (\Illuminate\Database\QueryException $e) {
                if (str_contains($e->getMessage(), 'Duplicate entry')) {
                    $user = User::where('email', $consumer->email)->first();
                } else {
                    throw $e;
                }
            }
        }

        if (!$user) {
            return $this->error('Could not create or find user account for this consumer', 500);
        }

        $token = Str::random(64);
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['email' => $user->email, 'token' => Hash::make($token), 'created_at' => now()],
        );

        Mail::to($user->email)->queue(new SetPasswordMail($user, $token));

        return $this->success(new ConsumerResource($consumer), 'Consumer verified successfully');
    }

    public function reject(Consumer $consumer)
    {
        $consumer->update(['connection_status' => 'rejected']);

        return $this->success(new ConsumerResource($consumer), 'Consumer registration rejected');
    }

    public function verificationStats()
    {
        $request = request();
        $baseQuery = Consumer::query();
        $this->scopeOrg($baseQuery, $request);

        $pending  = (clone $baseQuery)->where('connection_status', 'pending')->count();
        $approved = (clone $baseQuery)->where('connection_status', 'active')->count();
        $rejected = (clone $baseQuery)->where('connection_status', 'rejected')->count();
        $today    = (clone $baseQuery)->where('connection_status', 'pending')
                        ->whereDate('created_at', today())->count();
        $missingDocs = (clone $baseQuery)->where('connection_status', 'pending')
                        ->whereDoesntHave('documents')->count();
        $total = (clone $baseQuery)->count();

        return $this->success(compact('pending', 'approved', 'rejected', 'today', 'missingDocs', 'total'));
    }

    public function destroy(Consumer $consumer)
    {
        $consumer->delete();

        return $this->success(null, 'Consumer deleted successfully');
    }

    public function search(Request $request)
    {
        $term = $request->get('q', '');

        if (empty($term)) {
            return $this->error('Search term is required', 422);
        }

        $query = Consumer::search($term)
            ->active()
            ->select('id', 'consumer_code', 'name', 'phone', 'email', 'address', 'ward_number');

        $this->scopeOrg($query, $request);

        $consumers = $query->limit(20)
            ->get();

        return $this->success($consumers);
    }

    public function verifyLink(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string|exists:consumers,consumer_code',
            'phone'         => 'required|string|max:20',
            'meter_number'  => 'required|string|max:50',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])
            ->active()
            ->first();

        if (!$consumer) {
            return $this->error('Consumer not found or not active', 404);
        }

        if ($consumer->phone !== $validated['phone']) {
            return $this->error('Phone number does not match the consumer record', 422);
        }

        $meter = $consumer->meters()->where('meter_number', $validated['meter_number'])->first();
        if (!$meter) {
            return $this->error('Meter number does not match the consumer record', 422);
        }

        return $this->success([
            'id' => $consumer->id,
            'consumer_code' => $consumer->consumer_code,
            'name' => $consumer->name,
            'email' => $this->maskEmail($consumer->email),
        ], 'Consumer details verified successfully');
    }

    public function stats()
    {
        $request = request();
        $baseQuery = Consumer::query();
        $this->scopeOrg($baseQuery, $request);

        $total      = (clone $baseQuery)->count();
        $active     = (clone $baseQuery)->where('connection_status', 'active')->count();
        $inactive   = (clone $baseQuery)->where('connection_status', 'inactive')->count();
        $residential = (clone $baseQuery)->where('connection_type', 'domestic')->count();
        $commercial  = (clone $baseQuery)->where('connection_type', 'commercial')->count();

        // New this month
        $newThisMonth = (clone $baseQuery)->where('created_at', '>=', now()->startOfMonth())->count();

        return $this->success([
            'total'          => $total,
            'active'         => $active,
            'inactive'       => $inactive,
            'residential'    => $residential,
            'commercial'     => $commercial,
            'new_this_month' => $newThisMonth,
        ]);
    }
}
