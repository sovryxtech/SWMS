<?php

namespace App\Modules\Support\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Support\Models\SupportTicket;
use App\Modules\Support\Models\SupportTicketMessage;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SupportTicketController extends Controller
{
    use ResolvesOrganization;
    /**
     * List the authenticated user's own support tickets.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $query = SupportTicket::with('user')
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc');

        $this->scopeOrg($query, $request);

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }

        $tickets = $query->paginate($request->per_page ?? 20);

        return $this->paginatedSuccess($tickets);
    }

    /**
     * Super Admin: list all support tickets across portals.
     */
    public function all(Request $request)
    {
        if (!$request->user()->isSuperAdmin()) {
            return $this->error('Unauthorized', 403);
        }

        $query = SupportTicket::with(['user', 'assignedTo']);

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('ticket_number', 'like', "%{$s}%")
                  ->orWhere('subject', 'like', "%{$s}%")
                  ->orWhere('description', 'like', "%{$s}%")
                  ->orWhereHas('user', fn($uq) => $uq->where('name', 'like', "%{$s}%")
                      ->orWhere('email', 'like', "%{$s}%"));
            });
        }

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }

        if ($request->filled('priority')) {
            $query->byPriority($request->priority);
        }

        if ($request->filled('role')) {
            $query->byRole($request->role);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $tickets = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return $this->paginatedSuccess($tickets);
    }

    /**
     * Ticket stats. Super Admin receives platform-wide stats.
     */
    public function stats(Request $request)
    {
        $user = $request->user();

        if ($user->isSuperAdmin()) {
            $baseQuery = SupportTicket::query();
            $this->scopeOrg($baseQuery, $request);
            return $this->success([
                'total'     => (clone $baseQuery)->count(),
                'open'      => (clone $baseQuery)->where('status', 'open')->count(),
                'in_progress' => (clone $baseQuery)->where('status', 'in_progress')->count(),
                'resolved'  => (clone $baseQuery)->where('status', 'resolved')->count(),
                'closed'    => (clone $baseQuery)->where('status', 'closed')->count(),
                'unassigned' => (clone $baseQuery)->whereNull('assigned_to')->whereNotIn('status', ['resolved', 'closed'])->count(),
            ]);
        }

        $query = SupportTicket::where('user_id', $user->id);

        return $this->success([
            'total'     => (clone $query)->count(),
            'open'      => (clone $query)->where('status', 'open')->count(),
            'in_progress' => (clone $query)->where('status', 'in_progress')->count(),
            'resolved'  => (clone $query)->where('status', 'resolved')->count(),
            'closed'    => (clone $query)->where('status', 'closed')->count(),
        ]);
    }

    /**
     * Create a support ticket for the authenticated user.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject'     => 'required|string|max:255',
            'description' => 'required|string',
            'category'    => 'nullable|string|max:100',
            'priority'    => 'nullable|string|in:low,medium,high,critical',
        ]);

        $user = $request->user();

        $ticket = SupportTicket::create([
            'ticket_number' => 'SUP-' . strtoupper(Str::random(8)),
            'user_id'       => $user->id,
            'user_role'     => $user->role,
            'category'      => $validated['category'] ?? 'general',
            'subject'       => $validated['subject'],
            'description'   => $validated['description'],
            'priority'      => $validated['priority'] ?? 'medium',
            'status'        => 'open',
            'organization_id' => $this->orgId($request),
        ]);

        $ticket->load('user');

        return $this->success($ticket, 'Support ticket created successfully', 201);
    }

    /**
     * Show a ticket (owner or super admin).
     */
    public function show(Request $request, SupportTicket $ticket)
    {
        if (!$this->canAccess($request->user(), $ticket)) {
            return $this->error('Unauthorized', 403);
        }

        $ticket->load(['user', 'assignedTo', 'messages.user']);

        return $this->success($ticket);
    }

    /**
     * List messages for a ticket (owner or super admin).
     */
    public function messages(Request $request, SupportTicket $ticket)
    {
        if (!$this->canAccess($request->user(), $ticket)) {
            return $this->error('Unauthorized', 403);
        }

        return $this->success(
            $ticket->messages()->with('user')->orderBy('created_at', 'asc')->get()
        );
    }

    /**
     * Reply to a support ticket (owner or super admin).
     */
    public function reply(Request $request, SupportTicket $ticket)
    {
        if (!$this->canAccess($request->user(), $ticket)) {
            return $this->error('Unauthorized', 403);
        }

        $validated = $request->validate([
            'message' => 'required|string',
        ]);

        $user = $request->user();

        $message = SupportTicketMessage::create([
            'support_ticket_id' => $ticket->id,
            'user_id'           => $user->id,
            'message'           => $validated['message'],
            'is_staff'          => $user->isSuperAdmin(),
        ]);

        // Reopen ticket when the requester replies to a resolved/closed ticket.
        if (!$user->isSuperAdmin() && in_array($ticket->status, ['resolved', 'closed'])) {
            $ticket->update(['status' => 'open']);
        }

        $message->load('user');

        return $this->success($message, 'Reply added successfully', 201);
    }

    /**
     * Super Admin: update a ticket's status.
     */
    public function updateStatus(Request $request, SupportTicket $ticket)
    {
        if (!$request->user()->isSuperAdmin()) {
            return $this->error('Unauthorized', 403);
        }

        $validated = $request->validate([
            'status'           => 'required|string|in:open,in_progress,resolved,closed',
            'resolution_notes' => 'nullable|string',
        ]);

        $data = ['status' => $validated['status']];

        if ($validated['status'] === 'resolved') {
            $data['resolved_at'] = now();
            if (isset($validated['resolution_notes'])) {
                $data['resolution_notes'] = $validated['resolution_notes'];
            }
        }

        if (in_array($validated['status'], ['open', 'in_progress'])) {
            $data['resolved_at'] = null;
        }

        $ticket->update($data);

        $ticket->load(['user', 'assignedTo']);

        return $this->success($ticket, 'Ticket status updated successfully');
    }

    /**
     * Super Admin: assign a support ticket to a staff member.
     */
    public function assign(Request $request, SupportTicket $ticket)
    {
        if (!$request->user()->isSuperAdmin()) {
            return $this->error('Unauthorized', 403);
        }

        $validated = $request->validate([
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $ticket->update([
            'assigned_to' => $validated['assigned_to'] ?? null,
            'assigned_at' => $validated['assigned_to'] ? now() : null,
        ]);

        $ticket->load(['user', 'assignedTo']);

        return $this->success($ticket, 'Ticket assigned successfully');
    }

    private function canAccess($user, SupportTicket $ticket): bool
    {
        return $user->isSuperAdmin() || $ticket->user_id === $user->id;
    }
}
