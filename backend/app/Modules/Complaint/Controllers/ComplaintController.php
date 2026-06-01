<?php

namespace App\Modules\Complaint\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ComplaintController extends Controller
{
    public function index(Request $request)
    {
        $query = Complaint::with(['consumer', 'assignedTo', 'createdBy']);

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

        $complaints = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($complaints);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'consumer_id' => 'required|exists:consumers,id',
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
            'priority' => 'nullable|string|in:low,medium,high,critical',
        ]);

        $complaint = Complaint::create([
            'ticket_number' => 'TKT-' . strtoupper(Str::random(8)),
            'consumer_id' => $validated['consumer_id'],
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'category' => $validated['category'] ?? null,
            'priority' => $validated['priority'] ?? 'medium',
            'status' => 'pending',
            'created_by' => $request->user()->id,
        ]);

        return $this->success($complaint, 'Complaint registered successfully', 201);
    }

    public function show(Complaint $complaint)
    {
        $complaint->load(['consumer', 'assignedTo', 'createdBy']);

        return $this->success($complaint);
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
