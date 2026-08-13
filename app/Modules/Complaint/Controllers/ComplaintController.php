<?php

namespace App\Modules\Complaint\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Complaint\Models\Complaint;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ComplaintController extends Controller
{
    use ResolvesOrganization;
    public function index(Request $request)
    {
        $query = Complaint::with(['consumer', 'assignedTo', 'createdBy']);

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('ticket_number', 'like', "%{$s}%")
                  ->orWhere('subject', 'like', "%{$s}%")
                  ->orWhereHas('consumer', fn($cq) => $cq->where('name', 'like', "%{$s}%")
                      ->orWhere('consumer_code', 'like', "%{$s}%"));
            });
        }

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }

        if ($request->filled('priority')) {
            $query->byPriority($request->priority);
        }

        if ($request->filled('assigned_to')) {
            $query->assignedTo($request->assigned_to);
        }

        if ($request->filled('consumer_id')) {
            $query->where('consumer_id', $request->consumer_id);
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

        $complaints = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($complaints);
    }

    public function stats()
    {
        $request = request();
        $baseQuery = Complaint::query();
        $this->scopeOrg($baseQuery, $request);

        return $this->success([
            'total'       => (clone $baseQuery)->count(),
            'open'        => (clone $baseQuery)->where('status', 'open')->orWhere('status', 'pending')->count(),
            'in_progress' => (clone $baseQuery)->where('status', 'in_progress')->count(),
            'resolved'    => (clone $baseQuery)->where('status', 'resolved')->count(),
            'closed'      => (clone $baseQuery)->where('status', 'closed')->count(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'consumer_id' => 'required|exists:consumers,id',
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
            'priority' => 'nullable|string|in:low,medium,high,critical',
            'province_id' => 'nullable|integer|min:1',
            'district_id' => 'nullable|integer|min:1',
            'palika_id' => 'nullable|integer|min:1',
            'ward_no' => 'nullable|integer|min:1|max:99',
            'ward_id' => 'nullable|integer|min:1',
        ]);

        $complaint = Complaint::create([
            'ticket_number' => 'TKT-' . strtoupper(Str::random(8)),
            'organization_id' => $this->orgId($request),
            'consumer_id' => $validated['consumer_id'],
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'category' => $validated['category'] ?? null,
            'priority' => $validated['priority'] ?? 'medium',
            'status' => 'pending',
            'created_by' => $request->user()->id,
            'province_id' => $validated['province_id'] ?? null,
            'district_id' => $validated['district_id'] ?? null,
            'palika_id' => $validated['palika_id'] ?? null,
            'ward_no' => $validated['ward_no'] ?? null,
            'ward_id' => $validated['ward_id'] ?? null,
        ]);

        return $this->success($complaint, 'Complaint registered successfully', 201);
    }

    public function show(Complaint $complaint)
    {
        $complaint->load(['consumer', 'assignedTo', 'createdBy']);

        return $this->success($complaint);
    }

    public function update(Request $request, Complaint $complaint)
    {
        $validated = $request->validate([
            'subject'      => 'sometimes|string|max:255',
            'description'  => 'sometimes|string',
            'category'     => 'nullable|string|max:100',
            'priority'     => 'nullable|string|in:low,medium,high,critical',
            'status'       => 'nullable|string|in:pending,open,in_progress,resolved,closed',
            'province_id'  => 'nullable|integer|min:1',
            'district_id'  => 'nullable|integer|min:1',
            'palika_id'    => 'nullable|integer|min:1',
            'ward_no'      => 'nullable|integer|min:1|max:99',
            'ward_id'      => 'nullable|integer|min:1',
        ]);

        $complaint->update($validated);

        return $this->success($complaint->fresh(['consumer', 'assignedTo']), 'Complaint updated successfully');
    }

    public function assign(Request $request, Complaint $complaint)
    {
        $validated = $request->validate([
            'assigned_to' => 'required|exists:users,id',
        ]);

        $complaint->update([
            'assigned_to' => $validated['assigned_to'],
            'assigned_at' => now(),
            'status' => 'in_progress',
        ]);

        return $this->success($complaint, 'Complaint assigned successfully');
    }

    public function resolve(Request $request, Complaint $complaint)
    {
        $validated = $request->validate([
            'resolution_notes' => 'required|string',
        ]);

        $complaint->update([
            'status' => 'resolved',
            'resolved_at' => now(),
            'resolution_notes' => $validated['resolution_notes'],
        ]);

        return $this->success($complaint, 'Complaint resolved successfully');
    }

    public function close(Complaint $complaint)
    {
        $complaint->update(['status' => 'closed']);

        return $this->success($complaint, 'Complaint closed');
    }
}
