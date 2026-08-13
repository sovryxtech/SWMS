<?php

namespace Database\Seeders;

use App\Modules\Platform\Models\Organization;
use App\Modules\Platform\Models\Plan;
use App\Modules\Platform\Models\PlatformPaymentGateway;
use App\Modules\Platform\Models\Subscription;
use App\Modules\Settings\Models\Setting;
use Illuminate\Database\Seeder;

class PlatformSeeder extends Seeder
{
    public function run(): void
    {
        $organization = Organization::first();

        if (!$organization) {
            $organization = Organization::create([
                'name'        => 'Soveryx Tech Pvt. Ltd. / SWMS',
                'slug'        => 'swms',
                'email'       => 'admin@swms.gov.np',
                'phone'       => '014567890',
                'address'     => 'Kathmandu Metropolitan City',
                'municipality'=> 'Kathmandu',
                'district'    => 'Kathmandu',
                'province'    => 'Bagmati',
                'status'      => 'active',
                'theme_color' => '#2563eb',
            ]);
        }

        $organization->update([
            'slug'   => $organization->slug   ?: 'swms',
            'status' => $organization->status ?: 'active',
        ]);

        Setting::updateOrCreate(
            ['key' => 'platform.current_organization_id'],
            [
                'group'       => 'platform',
                'value'       => $organization->id,
                'description' => 'ID of the organization currently served by this instance',
            ],
        );

        $plans = [
            [
                'name' => 'Starter', 'code' => 'STARTER',
                'description' => 'For small municipalities getting started with digital water billing.',
                'price_monthly' => 1500, 'price_yearly' => 16200,
                'max_consumers' => 1000, 'max_users' => 5,
                'features' => ['Up to 1,000 consumers', 'Up to 5 users', 'Monthly billing', 'Email support'],
            ],
            [
                'name' => 'Growth', 'code' => 'GROWTH',
                'description' => 'For growing water utilities that need more capacity and reporting.',
                'price_monthly' => 3500, 'price_yearly' => 37800,
                'max_consumers' => 5000, 'max_users' => 15,
                'features' => ['Up to 5,000 consumers', 'Up to 15 users', 'Advanced reporting', 'Priority support'],
            ],
            [
                'name' => 'Enterprise', 'code' => 'ENTERPRISE',
                'description' => 'For large utilities with unlimited capacity and dedicated support.',
                'price_monthly' => 7500, 'price_yearly' => 81000,
                'max_consumers' => null, 'max_users' => null,
                'features' => ['Unlimited consumers', 'Unlimited users', 'Custom integrations', 'Dedicated support'],
            ],
        ];

        $enterpriseId = null;
        foreach ($plans as $plan) {
            $created = Plan::updateOrCreate(
                ['code' => $plan['code']],
                array_merge($plan, ['is_active' => true, 'currency' => 'NPR', 'features' => $plan['features']]),
            );
            if ($created->code === 'ENTERPRISE') {
                $enterpriseId = $created->id;
            }
        }

        if ($enterpriseId && !Subscription::where('organization_id', $organization->id)->exists()) {
            Subscription::create([
                'organization_id' => $organization->id,
                'plan_id'         => $enterpriseId,
                'status'          => 'active',
                'billing_cycle'   => 'yearly',
                'amount'          => 81000,
                'starts_on'       => now()->startOfYear()->toDateString(),
                'ends_on'         => now()->endOfYear()->toDateString(),
            ]);
        }

        $defaultSettings = [
            ['platform.app_name' => 'SWMS'],
            ['platform.app_url' => 'http://localhost'],
            ['platform.support_email' => 'support@swms.gov.np'],
            ['platform.default_locale' => 'en'],
            ['platform.timezone' => 'Asia/Kathmandu'],
            ['platform.maintenance_mode' => false],
            ['platform.registration_open' => true],
        ];

        foreach ($defaultSettings as $pair) {
            $key = array_key_first($pair);
            Setting::updateOrCreate(
                ['key' => $key],
                ['group' => 'platform', 'value' => $pair[$key]],
            );
        }

        $gateways = [
            [
                'name' => 'eSewa', 'code' => 'esewa', 'provider' => 'eSewa Pvt. Ltd.',
                'environment' => 'sandbox', 'is_enabled' => true,
            ],
            [
                'name' => 'Khalti', 'code' => 'khalti', 'provider' => 'Khalti Pvt. Ltd.',
                'environment' => 'sandbox', 'is_enabled' => true,
            ],
        ];

        foreach ($gateways as $gateway) {
            PlatformPaymentGateway::updateOrCreate(
                ['code' => $gateway['code']],
                $gateway,
            );
        }

        // Global SaaS Website Settings
        $globalSettings = [
            'platform.company_name'     => 'Soveryx Tech Pvt. Ltd.',
            'platform.product_name'     => 'SWMS',
            'platform.tagline'          => 'Smart Water Management System',
            'platform.primary_color'    => '#2563eb',
            'platform.secondary_color'  => '#0ea5e9',
            'platform.hero_badge'       => 'SMART WATER MANAGEMENT',
            'platform.hero_title'       => 'Digitize Your Water Utility. Manage Everything in One Platform.',
            'platform.hero_description' => 'Simplify consumer management, meter readings, billing, payments and water supply operations with a powerful cloud-based platform built for modern water utilities.',
            'platform.hero_cta_text'    => 'Request a Demo',
            'platform.hero_cta_url'     => '/super-admin/login',
            'platform.hero_secondary_cta_text' => 'Explore Features',
            'platform.hero_secondary_cta_url'  => '#features',
            'platform.announcement_bar_enabled' => true,
            'platform.announcement_bar_text'   => 'Modernize your water utility operations with SWMS — Request a free demo today.',
            'platform.announcement_bar_cta'    => 'Learn More',
            'platform.announcement_bar_link'   => '#features',
            'platform.footer_copyright' => '© 2026 Soveryx Tech Pvt. Ltd. All rights reserved.',
            'platform.footer_description' => 'A complete digital platform for modern water supply management. Helping water utilities serve their communities better.',
            'platform.contact_email'    => 'info@soveryxtech.com',
            'platform.contact_phone'    => '+977-1-4567890',
            'platform.contact_address'  => 'Kathmandu, Nepal',
            'platform.seo_title'        => 'SWMS — Smart Water Management System | SaaS Platform',
            'platform.seo_description'  => 'A complete cloud-based platform for water supply management, billing, meter reading, and consumer services.',
            'platform.seo_keywords'     => 'water management, SaaS, billing, meter reading, SWMS, water utility',
        ];

        foreach ($globalSettings as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['group' => 'global_saaS', 'value' => $value, 'description' => "Global SaaS: {$key}"],
            );
        }
    }
}
