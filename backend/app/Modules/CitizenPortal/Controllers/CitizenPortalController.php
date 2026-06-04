<?php

namespace App\Modules\CitizenPortal\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Billing\Models\Bill;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Http\Request;

class CitizenPortalController extends Controller
{
    public function getConsumerByCode(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])
            ->first();

        if (!$consumer) {
            return $this->error('Consumer not found', 404);
        }

        return $this->success($consumer);
    }

    public function getBills(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string|exists:consumers,consumer_code',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])->first();

        $bills = Bill::where('consumer_id', $consumer->id)
            ->orderBy('billing_period_end', 'desc')
            ->get();

        return $this->success($bills);
    }

    public function submitComplaint(Request $request)
    {
        $validated = $request->validate([
            'consumer_code' => 'required|string|exists:consumers,consumer_code',
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'category' => 'nullable|string|max:100',
        ]);

        $consumer = Consumer::where('consumer_code', $validated['consumer_code'])->first();

        $complaint = Complaint::create([
            'ticket_number' => 'TKT-' . \Illuminate\Support\Str::random(8),
            'consumer_id' => $consumer->id,
            'subject' => $validated['subject'],
            'description' => $validated['description'],
            'category' => $validated['category'] ?? null,
            'priority' => 'medium',
            'status' => 'pending',
            'created_by' => $consumer->id,
        ]);

        return $this->success($complaint, 'Complaint submitted successfully', 201);
    }
}
