<?php

namespace App\Modules\Report\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Report\Models\ReportHistory;
use App\Modules\Report\Models\SavedReport;
use App\Modules\Report\Models\ScheduledReport;
use App\Traits\ResolvesOrganization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReportManageController extends Controller
{
    use ResolvesOrganization;
    // ─── Report History ─────────────────────────────────────────────

    public function indexHistory(Request $request)
    {
        $query = ReportHistory::with('generator')->orderBy('generated_at', 'desc');

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $query->where('report_label', 'like', '%' . $request->search . '%');
        }

        $items = $query->paginate($request->get('per_page', 50));

        return $this->success($items);
    }

    public function storeHistory(Request $request)
    {
        $validated = $request->validate([
            'report_type' => 'required|string',
            'report_label' => 'required|string',
            'params' => 'nullable|array',
            'format' => 'nullable|string',
        ]);

        $history = ReportHistory::create([
            'report_type' => $validated['report_type'],
            'report_label' => $validated['report_label'],
            'params' => $validated['params'] ?? null,
            'format' => $validated['format'] ?? null,
            'organization_id' => $this->orgId($request),
            'generated_by' => $request->user()->id,
            'generated_at' => now(),
        ]);

        return $this->success($history->load('generator'), 'Report history recorded');
    }

    public function markExported(Request $request, $id)
    {
        $history = ReportHistory::findOrFail($id);
        $history->update([
            'exported_at' => now(),
            'format' => $request->get('format', $history->format),
        ]);

        return $this->success($history, 'Export recorded');
    }

    public function destroyHistory($id)
    {
        ReportHistory::findOrFail($id)->delete();
        return $this->success(null, 'Report history deleted');
    }

    // ─── Saved Reports ─────────────────────────────────────────────

    public function indexSaved(Request $request)
    {
        $query = SavedReport::where('user_id', $request->user()->id)
            ->orderBy('pinned', 'desc')
            ->orderBy('updated_at', 'desc');

        $this->scopeOrg($query, $request);

        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        return $this->success($query->get());
    }

    public function storeSaved(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'report_type' => 'required|string',
            'category' => 'required|string',
            'params' => 'nullable|array',
        ]);

        $saved = SavedReport::create([
            'name' => $validated['name'],
            'report_type' => $validated['report_type'],
            'category' => $validated['category'],
            'params' => $validated['params'] ?? null,
            'organization_id' => $this->orgId($request),
            'user_id' => $request->user()->id,
        ]);

        return $this->success($saved, 'Report saved');
    }

    public function togglePin($id)
    {
        $saved = SavedReport::where('user_id', request()->user()->id)->findOrFail($id);
        $saved->update(['pinned' => !$saved->pinned]);
        return $this->success($saved, $saved->pinned ? 'Report pinned' : 'Report unpinned');
    }

    public function destroySaved($id)
    {
        $saved = SavedReport::where('user_id', request()->user()->id)->findOrFail($id);
        $saved->delete();
        return $this->success(null, 'Saved report removed');
    }

    // ─── Scheduled Reports ─────────────────────────────────────────

    public function indexScheduled(Request $request)
    {
        $query = ScheduledReport::where('user_id', $request->user()->id)
            ->orderBy('next_run_at', 'asc');

        $this->scopeOrg($query, $request);

        return $this->success($query->get());
    }

    public function storeScheduled(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'report_type' => 'required|string',
            'frequency' => 'required|in:daily,weekly,monthly',
            'params' => 'nullable|array',
            'recipients' => 'nullable|array',
            'recipients.*' => 'email',
        ]);

        $nextRun = match ($validated['frequency']) {
            'daily' => now()->addDay(),
            'weekly' => now()->addWeek(),
            'monthly' => now()->addMonth(),
        };

        $scheduled = ScheduledReport::create([
            'name' => $validated['name'],
            'report_type' => $validated['report_type'],
            'frequency' => $validated['frequency'],
            'params' => $validated['params'] ?? null,
            'recipients' => $validated['recipients'] ?? [],
            'next_run_at' => $nextRun,
            'enabled' => true,
            'organization_id' => $this->orgId($request),
            'user_id' => $request->user()->id,
        ]);

        return $this->success($scheduled, 'Report scheduled');
    }

    public function toggleScheduled($id)
    {
        $scheduled = ScheduledReport::where('user_id', request()->user()->id)->findOrFail($id);
        $scheduled->update(['enabled' => !$scheduled->enabled]);
        return $this->success($scheduled, $scheduled->enabled ? 'Schedule enabled' : 'Schedule disabled');
    }

    public function destroyScheduled($id)
    {
        $scheduled = ScheduledReport::where('user_id', request()->user()->id)->findOrFail($id);
        $scheduled->delete();
        return $this->success(null, 'Schedule removed');
    }
}
