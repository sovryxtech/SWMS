<?php

namespace App\Modules\Consumer\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Consumer\Requests\ConsumerRequest;
use App\Modules\Consumer\Resources\ConsumerResource;
use Illuminate\Http\Request;

class ConsumerController extends Controller
{
    public function index(Request $request)
    {
        $query = Consumer::withCount('bills', 'meters')
            ->withBillsSummary();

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

        // Filter by payment status: paid = has no unpaid bills, due = has unpaid bills
        if ($request->filled('payment_status')) {
            if ($request->payment_status === 'paid') {
                $query->whereDoesntHave('bills', fn($q) => $q->whereIn('status', ['unpaid', 'partial', 'overdue']));
            } elseif ($request->payment_status === 'due') {
                $query->whereHas('bills', fn($q) => $q->whereIn('status', ['unpaid', 'partial', 'overdue']));
            }
        }

        $consumers = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return $this->paginatedSuccess($consumers);
    }

    public function store(ConsumerRequest $request)
    {
        $data = $request->validated();
        if ($request->hasFile('profile_photo')) {
            $data['profile_photo_path'] = $request->file('profile_photo')->store('profile-photos', 'public');
        }
        $consumer = Consumer::create([
            ...$data,
            'created_by' => $request->user()->id,
        ]);

        return $this->success(
            new ConsumerResource($consumer),
            'Consumer created successfully',
            201
        );
    }

    public function show(Consumer $consumer)
    {
        $consumer->load([
            'meters',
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
        $data['payments']    = $consumer->payments;
        $data['complaints']  = $consumer->complaints;
        $data['bills']       = $consumer->bills;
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

        return $this->success(
            new ConsumerResource($consumer),
            'Consumer updated successfully'
        );
    }

    public function destroy(Consumer $consumer)
    {
        $consumer->delete();

        return $this->success(null, 'Consumer deleted successfully');
    }

    public function search(Request $request)
    {
        $term = $request->get('q', '');

        $consumers = Consumer::search($term)
            ->active()
            ->select('id', 'consumer_code', 'name', 'phone', 'address', 'ward_number')
            ->limit(20)
            ->get();

        return $this->success($consumers);
    }

    public function stats()
    {
        $total      = Consumer::count();
        $active     = Consumer::where('connection_status', 'active')->count();
        $inactive   = Consumer::where('connection_status', 'inactive')->count();
        $residential = Consumer::where('connection_type', 'domestic')->count();
        $commercial  = Consumer::where('connection_type', 'commercial')->count();

        // New this month
        $newThisMonth = Consumer::where('created_at', '>=', now()->startOfMonth())->count();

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
