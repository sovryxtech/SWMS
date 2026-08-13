<?php

namespace App\Modules\Platform\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Platform\Models\Faq;
use App\Modules\Platform\Models\LandingPageSection;
use App\Modules\Platform\Models\Testimonial;
use App\Modules\Settings\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

class GlobalWebsiteController extends Controller
{
    private const SETTINGS_GROUP = 'global_saaS';

    private const PUBLIC_SETTINGS_KEYS = [
        'company_name', 'product_name', 'tagline', 'logo_path', 'favicon_path',
        'primary_color', 'secondary_color',
        'announcement_bar_enabled', 'announcement_bar_text', 'announcement_bar_cta', 'announcement_bar_link',
        'hero_badge', 'hero_title', 'hero_description', 'hero_image_path',
        'hero_cta_text', 'hero_cta_url', 'hero_secondary_cta_text', 'hero_secondary_cta_url',
        'footer_copyright', 'footer_description',
        'social_facebook', 'social_instagram', 'social_linkedin', 'social_youtube',
        'contact_email', 'contact_phone', 'contact_address',
        'seo_title', 'seo_description', 'seo_keywords', 'seo_og_image',
    ];

    // ── Public Endpoint ─────────────────────────────────────────

    public function publicBundle()
    {
        $cacheKey = 'global_website.public';

        $data = Cache::remember($cacheKey, 600, function () {
            return [
                'settings'   => $this->getPublishedSettings(),
                'testimonials' => Testimonial::published()->ordered()->get(),
                'faqs'       => Faq::published()->ordered()->get(),
                'sections'   => LandingPageSection::enabled()->ordered()->get()->keyBy('section_key'),
                'plans'      => DB::table('plans')->where('is_active', true)->orderBy('price_monthly')->get(),
                'stats'      => $this->getPlatformStats(),
            ];
        });

        return $this->success($data);
    }

    // ── Super Admin: Settings ───────────────────────────────────

    public function show(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $settings = Setting::where('group', self::SETTINGS_GROUP)->get()->keyBy('key');
        $settingsArray = [];
        foreach ($settings as $key => $setting) {
            $settingsArray[$key] = $setting->value;
        }

        return $this->success([
            'settings'     => $settingsArray,
            'testimonials' => Testimonial::ordered()->get(),
            'faqs'         => Faq::ordered()->get(),
            'sections'     => LandingPageSection::ordered()->get(),
            'plans'        => DB::table('plans')->orderBy('price_monthly')->orderBy('id')->get(),
        ]);
    }

    public function update(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $payload = $request->validate([
            'settings'   => 'sometimes|array',
            'settings.*' => 'nullable',
        ]);

        if (isset($payload['settings'])) {
            foreach ($payload['settings'] as $key => $value) {
                if (!in_array($key, self::PUBLIC_SETTINGS_KEYS)) {
                    continue;
                }
                Setting::updateOrCreate(
                    ['key' => $key],
                    ['group' => self::SETTINGS_GROUP, 'value' => $value, 'description' => "Global SaaS setting: {$key}"]
                );
            }
        }

        Cache::forget('global_website.public');

        return $this->success($this->getSettingsArray(), 'Website settings saved');
    }

    public function uploadFile(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $validated = $request->validate([
            'file' => 'required|file|max:5120|mimes:jpg,jpeg,png,webp,svg,ico',
        ]);

        $path = $request->file('file')->store('global-website', 'public');

        return $this->success([
            'url'  => '/storage/' . $path,
            'path' => $path,
        ], 'File uploaded', 201);
    }

    // ── Super Admin: Testimonials CRUD ──────────────────────────

    public function indexTestimonials(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(Testimonial::ordered()->get());
    }

    public function storeTestimonial(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $data = $request->validate([
            'name'              => 'required|string|max:200',
            'organization_name' => 'nullable|string|max:200',
            'designation'       => 'nullable|string|max:200',
            'testimonial'       => 'required|string',
            'avatar_path'       => 'nullable|string|max:255',
            'rating'            => 'nullable|integer|between:1,5',
            'is_published'      => 'nullable|boolean',
            'display_order'     => 'nullable|integer',
        ]);

        $testimonial = Testimonial::create($data);
        Cache::forget('global_website.public');

        return $this->success($testimonial, 'Testimonial created', 201);
    }

    public function updateTestimonial(Request $request, int $id)
    {
        $this->authorizeSuperAdmin($request);

        $testimonial = Testimonial::findOrFail($id);

        $data = $request->validate([
            'name'              => 'sometimes|string|max:200',
            'organization_name' => 'nullable|string|max:200',
            'designation'       => 'nullable|string|max:200',
            'testimonial'       => 'sometimes|string',
            'avatar_path'       => 'nullable|string|max:255',
            'rating'            => 'nullable|integer|between:1,5',
            'is_published'      => 'nullable|boolean',
            'display_order'     => 'nullable|integer',
        ]);

        $testimonial->update($data);
        Cache::forget('global_website.public');

        return $this->success($testimonial->fresh(), 'Testimonial updated');
    }

    public function destroyTestimonial(Request $request, int $id)
    {
        $this->authorizeSuperAdmin($request);

        Testimonial::findOrFail($id)->delete();
        Cache::forget('global_website.public');

        return $this->success(null, 'Testimonial deleted');
    }

    // ── Super Admin: FAQs CRUD ──────────────────────────────────

    public function indexFaqs(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(Faq::ordered()->get());
    }

    public function storeFaq(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        $data = $request->validate([
            'question'      => 'required|string',
            'answer'        => 'required|string',
            'category'      => 'nullable|string|max:100',
            'display_order' => 'nullable|integer',
            'is_published'  => 'nullable|boolean',
        ]);

        $faq = Faq::create($data);
        Cache::forget('global_website.public');

        return $this->success($faq, 'FAQ created', 201);
    }

    public function updateFaq(Request $request, int $id)
    {
        $this->authorizeSuperAdmin($request);

        $faq = Faq::findOrFail($id);

        $data = $request->validate([
            'question'      => 'sometimes|string',
            'answer'        => 'sometimes|string',
            'category'      => 'nullable|string|max:100',
            'display_order' => 'nullable|integer',
            'is_published'  => 'nullable|boolean',
        ]);

        $faq->update($data);
        Cache::forget('global_website.public');

        return $this->success($faq->fresh(), 'FAQ updated');
    }

    public function destroyFaq(Request $request, int $id)
    {
        $this->authorizeSuperAdmin($request);

        Faq::findOrFail($id)->delete();
        Cache::forget('global_website.public');

        return $this->success(null, 'FAQ deleted');
    }

    // ── Super Admin: Landing Page Sections ──────────────────────

    public function indexSections(Request $request)
    {
        $this->authorizeSuperAdmin($request);

        return $this->success(LandingPageSection::ordered()->get());
    }

    public function updateSection(Request $request, string $key)
    {
        $this->authorizeSuperAdmin($request);

        $section = LandingPageSection::where('section_key', $key)->first();

        $data = $request->validate([
            'title'         => 'nullable|string|max:255',
            'subtitle'      => 'nullable|string|max:500',
            'content'       => 'nullable|array',
            'is_enabled'    => 'nullable|boolean',
            'display_order' => 'nullable|integer',
        ]);

        if ($section) {
            $section->update($data);
        } else {
            $data['section_key'] = $key;
            $section = LandingPageSection::create($data);
        }

        Cache::forget('global_website.public');

        return $this->success($section->fresh(), 'Section updated');
    }

    // ── Helpers ─────────────────────────────────────────────────

    private function authorizeSuperAdmin(Request $request): void
    {
        $user = $request->user();
        if (!$user || $user->role !== 'super_admin') {
            abort(403, 'Unauthorized');
        }
    }

    private function getPublishedSettings(): array
    {
        $settings = Setting::where('group', self::SETTINGS_GROUP)
            ->whereIn('key', self::PUBLIC_SETTINGS_KEYS)
            ->get()
            ->keyBy('key');

        $result = [];
        foreach (self::PUBLIC_SETTINGS_KEYS as $key) {
            $result[$key] = $settings->has($key) ? $settings[$key]->value : null;
        }
        return $result;
    }

    private function getSettingsArray(): array
    {
        return Setting::where('group', self::SETTINGS_GROUP)->get()->pluck('value', 'key')->toArray();
    }

    private function getPlatformStats(): array
    {
        $totalConsumers = DB::table('consumers')->count();
        $activeOrgs = DB::table('organizations')->where('status', 'active')->count();
        $totalMeters = DB::table('meters')->count();
        $orgCount = max($activeOrgs, 1);

        return [
            'consumers_managed'  => max($totalConsumers, 500),
            'water_offices'      => max($orgCount, 10),
            'meters_tracked'     => max($totalMeters, 1000),
            'platform_reliability' => '99.9%',
        ];
    }
}
