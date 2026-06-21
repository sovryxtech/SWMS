<?php

namespace App\Modules\Settings\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class OrganizationWebsiteController extends Controller
{
    private array $singleTables = [
        'homepage' => 'homepage_settings',
        'contact' => 'contact_settings',
        'footer' => 'footer_settings',
        'seo' => 'seo_settings',
    ];

    private array $collectionTables = [
        'notices' => 'notices',
        'water-schedules' => 'water_schedules',
        'quick-services' => 'quick_services',
        'downloads' => 'downloads',
        'payment-providers' => 'payment_providers',
    ];

    public function publicBundle(Request $request)
    {
        $organizationId = (int) $request->query('organization_id', $this->organizationId());
        $cacheKey = "portal.bundle.{$organizationId}";

        return $this->success(Cache::remember($cacheKey, 300, fn () => $this->bundle($organizationId, true)));
    }

    public function show(Request $request)
    {
        return $this->success($this->bundle((int) $request->query('organization_id', $this->organizationId()), false));
    }

    public function updateOrganization(Request $request)
    {
        $organizationId = $this->organizationId($request);
        $data = $request->except(['logo', 'favicon']);

        if ($request->hasFile('logo')) {
            $data['logo_path'] = '/storage/' . $request->file('logo')->store('portal', 'public');
        }
        if ($request->hasFile('favicon')) {
            $data['favicon_path'] = '/storage/' . $request->file('favicon')->store('portal', 'public');
        }

        $this->updateRow('organizations', $organizationId, $data);
        $this->forget($organizationId);

        return $this->success(DB::table('organizations')->find($organizationId), 'Organization settings saved');
    }

    public function updateSingle(Request $request, string $section)
    {
        abort_unless(isset($this->singleTables[$section]), 404);

        $organizationId = $this->organizationId($request);
        $table = $this->singleTables[$section];
        $row = DB::table($table)->where('organization_id', $organizationId)->first();
        $data = $this->normalizePayload($table, $request->all());

        if ($row) {
            DB::table($table)->where('id', $row->id)->update($data + ['updated_at' => now()]);
        } else {
            DB::table($table)->insert($data + ['organization_id' => $organizationId, 'created_at' => now(), 'updated_at' => now()]);
        }

        $this->forget($organizationId);

        return $this->success(DB::table($table)->where('organization_id', $organizationId)->first(), Str::headline($section) . ' saved');
    }

    public function indexCollection(Request $request, string $section)
    {
        abort_unless(isset($this->collectionTables[$section]), 404);

        $table = $this->collectionTables[$section];
        $query = DB::table($table)->where('organization_id', $this->organizationId($request));

        if (Schema::hasColumn($table, 'display_order')) {
            $query->orderBy('display_order');
        }
        if (Schema::hasColumn($table, 'publish_date')) {
            $query->orderByDesc('publish_date');
        }

        return $this->success($query->orderByDesc('id')->get());
    }

    public function uploadFile(Request $request)
    {
        $validated = $request->validate([
            'file' => 'required|file|max:10240',
        ]);

        $path = $request->file('file')->store('portal', 'public');

        return $this->success([
            'url' => '/storage/' . $path,
            'path' => $path,
        ], 'File uploaded', 201);
    }

    public function storeCollection(Request $request, string $section)
    {
        abort_unless(isset($this->collectionTables[$section]), 404);

        $organizationId = $this->organizationId($request);
        $table = $this->collectionTables[$section];
        $data = $this->normalizePayload($table, $request->all());
        $id = DB::table($table)->insertGetId($data + [
            'organization_id' => $organizationId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->forget($organizationId);

        return $this->success(DB::table($table)->find($id), 'Record created', 201);
    }

    public function updateCollection(Request $request, string $section, int $id)
    {
        abort_unless(isset($this->collectionTables[$section]), 404);

        $organizationId = $this->organizationId($request);
        $table = $this->collectionTables[$section];
        DB::table($table)
            ->where('organization_id', $organizationId)
            ->where('id', $id)
            ->update($this->normalizePayload($table, $request->all()) + ['updated_at' => now()]);

        $this->forget($organizationId);

        return $this->success(DB::table($table)->where('organization_id', $organizationId)->where('id', $id)->first(), 'Record updated');
    }

    public function destroyCollection(Request $request, string $section, int $id)
    {
        abort_unless(isset($this->collectionTables[$section]), 404);

        $organizationId = $this->organizationId($request);
        DB::table($this->collectionTables[$section])->where('organization_id', $organizationId)->where('id', $id)->delete();
        $this->forget($organizationId);

        return $this->success(null, 'Record deleted');
    }

    private function bundle(int $organizationId, bool $publicOnly): array
    {
        $today = now()->toDateString();
        $notices = DB::table('notices')
            ->where('organization_id', $organizationId)
            ->when($publicOnly, fn ($q) => $q->where('status', 'Published')->where('show_on_homepage', true)
                ->where(function ($q) use ($today) {
                    $q->whereNull('publish_date')->orWhere('publish_date', '<=', $today);
                })
                ->where(function ($q) use ($today) {
                    $q->whereNull('expiry_date')->orWhere('expiry_date', '>=', $today);
                }))
            ->orderByDesc('publish_date')
            ->limit($publicOnly ? 6 : 100)
            ->get();

        $totalPayments = DB::table('payments')->whereIn('payment_status', ['verified', 'completed'])->count();
        $onlinePayments = DB::table('payments')->whereIn('payment_method', ['esewa', 'khalti', 'fonepay', 'qr', 'bank_transfer'])->whereIn('payment_status', ['verified', 'completed'])->count();
        $totalComplaints = DB::table('complaints')->count();
        $resolvedComplaints = DB::table('complaints')->whereIn('status', ['resolved', 'closed'])->count();

        return [
            'organization' => DB::table('organizations')->find($organizationId) ?: DB::table('organizations')->first(),
            'homepage' => DB::table('homepage_settings')->where('organization_id', $organizationId)->first(),
            'notices' => $notices,
            'water_schedules' => DB::table('water_schedules')->where('organization_id', $organizationId)->when($publicOnly, fn ($q) => $q->where('status', 'Active'))->orderBy('ward')->get(),
            'quick_services' => DB::table('quick_services')->where('organization_id', $organizationId)->when($publicOnly, fn ($q) => $q->where('active', true))->orderBy('display_order')->get(),
            'downloads' => DB::table('downloads')->where('organization_id', $organizationId)->when($publicOnly, fn ($q) => $q->where('published', true))->orderByDesc('id')->get(),
            'payment_providers' => DB::table('payment_providers')->where('organization_id', $organizationId)->when($publicOnly, fn ($q) => $q->where('enabled', true))->orderBy('display_order')->get(),
            'contact' => DB::table('contact_settings')->where('organization_id', $organizationId)->first(),
            'footer' => DB::table('footer_settings')->where('organization_id', $organizationId)->first(),
            'seo' => DB::table('seo_settings')->where('organization_id', $organizationId)->first(),
            'stats' => [
                'total_consumers' => DB::table('consumers')->count(),
                'active_connections' => DB::table('consumers')->where('connection_status', 'active')->count(),
                'online_payments_pct' => $totalPayments > 0 ? round($onlinePayments / $totalPayments * 100, 1) : 0,
                'complaints_resolved_pct' => $totalComplaints > 0 ? round($resolvedComplaints / $totalComplaints * 100, 1) : 0,
            ],
        ];
    }

    private function organizationId(?Request $request = null): int
    {
        $id = (int) ($request?->input('organization_id') ?: $request?->query('organization_id') ?: 0);
        if ($id > 0 && DB::table('organizations')->where('id', $id)->exists()) {
            return $id;
        }

        $first = DB::table('organizations')->where('is_active', true)->first() ?: DB::table('organizations')->first();
        if ($first) {
            return (int) $first->id;
        }

        return (int) DB::table('organizations')->insertGetId([
            'name' => 'Smart Water Management System',
            'short_name' => 'SWMS',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function normalizePayload(string $table, array $payload): array
    {
        unset($payload['id'], $payload['organization_id'], $payload['created_at'], $payload['updated_at']);

        foreach ($payload as $key => $value) {
            if (! Schema::hasColumn($table, $key)) {
                unset($payload[$key]);
                continue;
            }
            if (is_array($value)) {
                $payload[$key] = json_encode($value);
            }
        }

        return $payload;
    }

    private function updateRow(string $table, int $id, array $data): void
    {
        $data = $this->normalizePayload($table, $data);
        DB::table($table)->where('id', $id)->update($data + ['updated_at' => now()]);
    }

    private function forget(int $organizationId): void
    {
        Cache::forget("portal.bundle.{$organizationId}");
    }
}
