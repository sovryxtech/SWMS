<?php

namespace App\Modules\Platform\Controllers;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\Platform\Models\Announcement;
use App\Modules\Platform\Models\Organization;
use App\Modules\Platform\Models\Plan;
use App\Modules\Platform\Models\PlatformPaymentGateway;
use App\Modules\Platform\Models\Subscription;
use App\Modules\Settings\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PlatformController extends Controller
{
    /**
     * Platform-wide statistics for the Super Admin dashboard.
     */
    public function stats(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $activeSubs = Subscription::where('status', 'active')->get();

        $mrr = $activeSubs->sum(function ($sub) {
            return $sub->billing_cycle === 'yearly' ? $sub->amount / 12 : $sub->amount;
        });

        return $this->success([
            'organizations'          => Organization::count(),
            'active_organizations'   => Organization::where('status', 'active')->count(),
            'suspended_organizations'=> Organization::where('status', 'suspended')->count(),
            'total_consumers'        => Consumer::count(),
            'total_users'            => User::count(),
            'active_subscriptions'   => Subscription::where('status', 'active')->count(),
            'trial_subscriptions'    => Subscription::where('status', 'trial')->count(),
            'monthly_recurring_revenue' => round($mrr, 2),
            'published_announcements'=> Announcement::where('is_published', true)->count(),
            'enabled_gateways'       => PlatformPaymentGateway::where('is_enabled', true)->count(),
            'monthly_signups'        => User::where('created_at', '>=', now()->startOfMonth())->count(),
        ]);
    }

    // ── Organizations ─────────────────────────────────────────────

    public function organizations(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $query = Organization::with('latestSubscription.plan');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('code', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%")
                  ->orWhere('municipality', 'like', "%{$s}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->paginatedSuccess(
            $query->orderBy('id', 'desc')->paginate($request->per_page ?? 10)
        );
    }

    public function showOrganization(Request $request, Organization $organization)
    {
        $this->authorizeSuperAdmin($request);

        $organization->load('latestSubscription.plan');

        return $this->success($organization);
    }

    public function storeOrganization(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'code'        => 'required|string|max:50|unique:organizations,code',
            'slug'        => 'nullable|string|max:255|unique:organizations,slug',
            'email'       => 'nullable|email|max:255',
            'phone'       => 'nullable|string|max:50',
            'address'     => 'nullable|string|max:255',
            'municipality'=> 'nullable|string|max:255',
            'district'    => 'nullable|string|max:255',
            'province'    => 'nullable|string|max:255',
            'status'      => 'nullable|in:active,suspended,inactive',
            'theme_color' => 'nullable|string|max:20',
            'logo'        => 'nullable|string',
            'payment_gateway_config' => 'nullable|array',
        ]);

        $validated['slug'] = $validated['slug']
            ?? Str::slug($validated['name'], '-') . '-' . Str::lower(Str::random(4));

        $organization = Organization::create($validated);

        $this->logAudit($request->user(), 'organization', 'created',
            "Created organization \"{$organization->name}\"", $organization->id);

        return $this->success($organization, 'Organization created successfully', 201);
    }

    public function updateOrganization(Request $request, Organization $organization)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'name'        => 'sometimes|required|string|max:255',
            'code'        => 'sometimes|required|string|max:50|unique:organizations,code,' . $organization->id,
            'slug'        => 'sometimes|nullable|string|max:255|unique:organizations,slug,' . $organization->id,
            'email'       => 'nullable|email|max:255',
            'phone'       => 'nullable|string|max:50',
            'address'     => 'nullable|string|max:255',
            'municipality'=> 'nullable|string|max:255',
            'district'    => 'nullable|string|max:255',
            'province'    => 'nullable|string|max:255',
            'status'      => 'nullable|in:active,suspended,inactive',
            'theme_color' => 'nullable|string|max:20',
            'logo'        => 'nullable|string',
            'payment_gateway_config' => 'nullable|array',
        ]);

        $organization->update($validated);

        $this->logAudit($request->user(), 'organization', 'updated',
            "Updated organization \"{$organization->name}\"", $organization->id);

        return $this->success($organization, 'Organization updated successfully');
    }

    public function destroyOrganization(Request $request, Organization $organization)
    {
        $this->authorizeSuperAdmin($request);

        $name = $organization->name;
        $organization->delete();

        $this->logAudit($request->user(), 'organization', 'deleted',
            "Deleted organization \"{$name}\"", null);

        return $this->success(null, 'Organization deleted successfully');
    }

    // ── Plans ─────────────────────────────────────────────────────

    public function plans(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(
            Plan::orderBy('id')->get()
        );
    }

    public function storePlan(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'code'          => 'required|string|max:50|unique:plans,code',
            'description'   => 'nullable|string',
            'price_monthly' => 'required|numeric|min:0',
            'price_yearly'  => 'required|numeric|min:0',
            'currency'      => 'required|string|max:8',
            'max_consumers' => 'nullable|integer|min:0',
            'max_users'     => 'nullable|integer|min:0',
            'features'      => 'nullable|array',
            'is_active'     => 'nullable|boolean',
        ]);

        $validated['features'] = $validated['features'] ?? [];
        $validated['is_active'] = $validated['is_active'] ?? true;

        $plan = Plan::create($validated);

        $this->logAudit($request->user(), 'plan', 'created',
            "Created plan \"{$plan->name}\"", $plan->id);

        return $this->success($plan, 'Plan created successfully', 201);
    }

    public function updatePlan(Request $request, Plan $plan)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'name'          => 'sometimes|required|string|max:255',
            'code'          => 'sometimes|required|string|max:50|unique:plans,code,' . $plan->id,
            'description'   => 'nullable|string',
            'price_monthly' => 'sometimes|required|numeric|min:0',
            'price_yearly'  => 'sometimes|required|numeric|min:0',
            'currency'      => 'sometimes|required|string|max:8',
            'max_consumers' => 'nullable|integer|min:0',
            'max_users'     => 'nullable|integer|min:0',
            'features'      => 'nullable|array',
            'is_active'     => 'nullable|boolean',
        ]);

        $plan->update($validated);

        $this->logAudit($request->user(), 'plan', 'updated',
            "Updated plan \"{$plan->name}\"", $plan->id);

        return $this->success($plan, 'Plan updated successfully');
    }

    public function destroyPlan(Request $request, Plan $plan)
    {
        $this->authorizeSuperAdmin($request);

        $name = $plan->name;
        $plan->delete();

        $this->logAudit($request->user(), 'plan', 'deleted',
            "Deleted plan \"{$name}\"", null);

        return $this->success(null, 'Plan deleted successfully');
    }

    // ── Subscriptions ─────────────────────────────────────────────

    public function subscriptions(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $query = Subscription::with(['organization', 'plan']);

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->whereHas('organization', fn($oq) => $oq->where('name', 'like', "%{$s}%"))
                  ->orWhereHas('plan', fn($pq) => $pq->where('name', 'like', "%{$s}%"));
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->paginatedSuccess(
            $query->orderBy('id', 'desc')->paginate($request->per_page ?? 10)
        );
    }

    public function storeSubscription(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'organization_id' => 'required|exists:organizations,id',
            'plan_id'         => 'required|exists:plans,id',
            'status'          => 'nullable|in:trial,active,past_due,expired,cancelled',
            'billing_cycle'   => 'nullable|in:monthly,yearly',
            'amount'          => 'nullable|numeric|min:0',
            'starts_on'       => 'required|date',
            'ends_on'         => 'nullable|date|after_or_equal:starts_on',
        ]);

        $plan = Plan::findOrFail($validated['plan_id']);

        $subscription = Subscription::create([
            'organization_id' => $validated['organization_id'],
            'plan_id'         => $validated['plan_id'],
            'status'          => $validated['status'] ?? 'trial',
            'billing_cycle'   => $validated['billing_cycle'] ?? 'monthly',
            'amount'          => $validated['amount'] ?? ($validated['billing_cycle'] ?? 'monthly') === 'yearly' ? $plan->price_yearly : $plan->price_monthly,
            'starts_on'       => $validated['starts_on'],
            'ends_on'         => $validated['ends_on'] ?? null,
        ]);

        $subscription->load(['organization', 'plan']);

        $this->logAudit($request->user(), 'subscription', 'created',
            "Created {$subscription->billing_cycle} subscription for \"{$subscription->organization_name}\"", $subscription->id);

        return $this->success($subscription, 'Subscription created successfully', 201);
    }

    public function updateSubscription(Request $request, Subscription $subscription)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'organization_id' => 'sometimes|exists:organizations,id',
            'plan_id'         => 'sometimes|exists:plans,id',
            'status'          => 'nullable|in:trial,active,past_due,expired,cancelled',
            'billing_cycle'   => 'nullable|in:monthly,yearly',
            'amount'          => 'nullable|numeric|min:0',
            'starts_on'       => 'sometimes|date',
            'ends_on'         => 'nullable|date|after_or_equal:starts_on',
        ]);

        $subscription->update($validated);

        $subscription->load(['organization', 'plan']);

        $this->logAudit($request->user(), 'subscription', 'updated',
            "Updated subscription for \"{$subscription->organization_name}\"", $subscription->id);

        return $this->success($subscription, 'Subscription updated successfully');
    }

    public function destroySubscription(Request $request, Subscription $subscription)
    {
        $this->authorizeSuperAdmin($request);

        $subscription->delete();

        $this->logAudit($request->user(), 'subscription', 'deleted',
            "Deleted subscription #{$subscription->id}", null);

        return $this->success(null, 'Subscription deleted successfully');
    }

    // ── Announcements ─────────────────────────────────────────────

    public function announcements(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(
            Announcement::orderBy('id', 'desc')->get()
        );
    }

    public function storeAnnouncement(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'title'        => 'required|string|max:255',
            'body'         => 'required|string',
            'audience'     => 'nullable|in:all,super_admin,tenant_staff,consumer',
            'priority'     => 'nullable|in:normal,important,critical',
            'is_published' => 'nullable|boolean',
        ]);

        $validated['is_published'] = $validated['is_published'] ?? false;
        $validated['published_at'] = $validated['is_published'] ? now() : null;
        $validated['created_by'] = $request->user()->id;

        $announcement = Announcement::create($validated);

        $this->logAudit($request->user(), 'announcement', 'created',
            "Created announcement \"{$announcement->title}\"", $announcement->id);

        return $this->success($announcement, 'Announcement created successfully', 201);
    }

    public function updateAnnouncement(Request $request, Announcement $announcement)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'title'        => 'sometimes|required|string|max:255',
            'body'         => 'sometimes|required|string',
            'audience'     => 'nullable|in:all,super_admin,tenant_staff,consumer',
            'priority'     => 'nullable|in:normal,important,critical',
            'is_published' => 'nullable|boolean',
        ]);

        if (array_key_exists('is_published', $validated)) {
            $validated['published_at'] = $validated['is_published'] ? now() : null;
        }

        $announcement->update($validated);

        $this->logAudit($request->user(), 'announcement', 'updated',
            "Updated announcement \"{$announcement->title}\"", $announcement->id);

        return $this->success($announcement, 'Announcement updated successfully');
    }

    public function destroyAnnouncement(Request $request, Announcement $announcement)
    {
        $this->authorizeSuperAdmin($request);

        $title = $announcement->title;
        $announcement->delete();

        $this->logAudit($request->user(), 'announcement', 'deleted',
            "Deleted announcement \"{$title}\"", null);

        return $this->success(null, 'Announcement deleted successfully');
    }

    // ── Platform settings ─────────────────────────────────────────

    public function settings(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(
            Setting::where('group', 'platform')
                ->orWhere('key', 'like', 'platform.%')
                ->orderBy('key')
                ->get()
        );
    }

    public function settingByKey(Request $request, $key)
    {
        $this->authorizeSuperAdmin($request);

        $setting = Setting::where('key', $key)->first();

        return $this->success($setting);
    }

    public function saveSettings(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key'   => 'required|string',
            'settings.*.value' => 'nullable',
        ]);

        $saved = [];

        foreach ($validated['settings'] as $item) {
            $setting = Setting::firstOrNew(['key' => $item['key']]);
            $setting->group = $setting->group ?? 'platform';
            $setting->value = $item['value'];
            $setting->description = $setting->description ?? null;
            $setting->save();
            $saved[] = $setting;
        }

        $this->logAudit($request->user(), 'settings', 'updated',
            "Updated " . count($saved) . " platform setting(s)", null);

        return $this->success($saved, 'Settings saved successfully');
    }

    // ── Payment gateways ──────────────────────────────────────────

    public function gateways(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(
            PlatformPaymentGateway::orderBy('id', 'desc')->get()
        );
    }

    public function storeGateway(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'name'          => 'required|string|max:255',
            'code'          => 'required|string|max:50|unique:platform_payment_gateways,code',
            'provider'      => 'nullable|string|max:255',
            'merchant_id'   => 'nullable|string',
            'merchant_code' => 'nullable|string',
            'api_key'       => 'nullable|string',
            'secret_key'    => 'nullable|string',
            'webhook_url'   => 'nullable|url',
            'callback_url'  => 'nullable|url',
            'success_url'   => 'nullable|url',
            'failure_url'   => 'nullable|url',
            'environment'   => 'nullable|in:sandbox,production',
            'is_enabled'    => 'nullable|boolean',
        ]);

        $validated['environment'] = $validated['environment'] ?? 'sandbox';
        $validated['is_enabled'] = $validated['is_enabled'] ?? false;

        $gateway = PlatformPaymentGateway::create($validated);

        $this->logAudit($request->user(), 'gateway', 'created',
            "Created payment gateway \"{$gateway->name}\"", $gateway->id);

        return $this->success($gateway, 'Gateway created successfully', 201);
    }

    public function updateGateway(Request $request, PlatformPaymentGateway $gateway)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'name'          => 'sometimes|required|string|max:255',
            'code'          => 'sometimes|required|string|max:50|unique:platform_payment_gateways,code,' . $gateway->id,
            'provider'      => 'nullable|string|max:255',
            'merchant_id'   => 'nullable|string',
            'merchant_code' => 'nullable|string',
            'api_key'       => 'nullable|string',
            'secret_key'    => 'nullable|string',
            'webhook_url'   => 'nullable|url',
            'callback_url'  => 'nullable|url',
            'success_url'   => 'nullable|url',
            'failure_url'   => 'nullable|url',
            'environment'   => 'nullable|in:sandbox,production',
            'is_enabled'    => 'nullable|boolean',
        ]);

        $gateway->update($validated);

        $this->logAudit($request->user(), 'gateway', 'updated',
            "Updated payment gateway \"{$gateway->name}\"", $gateway->id);

        return $this->success($gateway, 'Gateway updated successfully');
    }

    public function destroyGateway(Request $request, PlatformPaymentGateway $gateway)
    {
        $this->authorizeSuperAdmin($request);

        $name = $gateway->name;
        $gateway->delete();

        $this->logAudit($request->user(), 'gateway', 'deleted',
            "Deleted payment gateway \"{$name}\"", null);

        return $this->success(null, 'Gateway deleted successfully');
    }

    // ── Audit logs ────────────────────────────────────────────────

    public function auditLogs(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $query = AuditLog::with('user');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('module', 'like', "%{$s}%")
                  ->orWhere('action', 'like', "%{$s}%")
                  ->orWhere('new_value', 'like', "%{$s}%")
                  ->orWhere('old_value', 'like', "%{$s}%")
                  ->orWhereHas('user', fn($uq) => $uq->where('name', 'like', "%{$s}%"));
            });
        }

        if ($request->filled('status')) {
            $query->where('module', $request->status);
        }

        $logs = $query->orderBy('id', 'desc')->paginate($request->per_page ?? 15);

        $mapped = collect($logs->items())->map(function ($log) {
            $organizationName = null;
            if ($log->module === 'organization' && $log->record_id) {
                $organizationName = Organization::find($log->record_id)?->name;
            }

            return [
                'id'               => $log->id,
                'user_id'          => $log->user_id,
                'user_name'        => $log->user?->name,
                'organization_id'  => $log->module === 'organization' ? $log->record_id : null,
                'organization_name'=> $organizationName,
                'module'           => $log->module,
                'action'           => $log->action,
                'description'      => $log->new_value,
                'ip_address'       => $log->ip_address,
                'created_at'       => $log->created_at?->toISOString(),
            ];
        });

        return response()->json([
            'success' => true,
            'message' => 'Success',
            'data' => $mapped,
            'meta' => [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
                'from' => $logs->firstItem(),
                'to' => $logs->lastItem(),
            ],
        ]);
    }

    // ── Helpers ───────────────────────────────────────────────────

    private function authorizeSuperAdmin(Request $request): void
    {
        abort_unless($request->user()?->isSuperAdmin(), 403, 'Unauthorized');
    }

    private function logAudit($user, string $module, string $action, string $description, $recordId): void
    {
        AuditLog::create([
            'user_id'   => $user?->id,
            'module'    => $module,
            'action'    => $action,
            'record_type' => $module,
            'record_id' => $recordId,
            'new_value' => $description,
            'ip_address'=> request()->ip(),
        ]);
    }
}
