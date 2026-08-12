<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('short_name')->nullable();
            $table->string('tagline')->nullable();
            $table->text('description')->nullable();
            $table->string('logo_path')->nullable();
            $table->string('favicon_path')->nullable();
            $table->string('address')->nullable();
            $table->string('phone')->nullable();
            $table->string('emergency_phone')->nullable();
            $table->string('email')->nullable();
            $table->string('website')->nullable();
            $table->string('office_hours')->nullable();
            $table->json('working_days')->nullable();
            $table->text('google_map_url')->nullable();
            $table->string('facebook_url')->nullable();
            $table->string('youtube_url')->nullable();
            $table->string('twitter_url')->nullable();
            $table->string('instagram_url')->nullable();
            $table->string('theme_color')->default('#003f8c');
            $table->string('secondary_color')->default('#07863d');
            $table->boolean('is_active')->default(true);
            $table->string('slug')->nullable()->unique();
            $table->string('municipality')->nullable();
            $table->string('district')->nullable();
            $table->string('province')->nullable();
            $table->enum('status', ['active', 'suspended', 'inactive'])->default('active');
            $table->timestamps();
        });

        Schema::create('organization_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('key');
            $table->json('value')->nullable();
            $table->timestamps();
            $table->unique(['organization_id', 'key']);
        });

        Schema::create('homepage_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('hero_title')->nullable();
            $table->string('hero_subtitle')->nullable();
            $table->text('hero_description')->nullable();
            $table->string('hero_banner_image')->nullable();
            $table->string('primary_button_text')->nullable();
            $table->string('primary_button_url')->nullable();
            $table->string('secondary_button_text')->nullable();
            $table->string('secondary_button_url')->nullable();
            $table->string('third_button_text')->nullable();
            $table->string('third_button_url')->nullable();
            $table->boolean('enable_hero_section')->default(true);
            $table->timestamps();
        });

        Schema::create('notices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('notice_type', ['Notice', 'Information', 'Maintenance', 'Emergency'])->default('Notice');
            $table->enum('priority', ['Low', 'Medium', 'High'])->default('Medium');
            $table->date('publish_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->enum('status', ['Published', 'Draft'])->default('Draft');
            $table->boolean('show_on_homepage')->default(true);
            $table->string('image')->nullable();
            $table->string('file_path')->nullable();
            $table->timestamps();
        });

        Schema::create('water_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('ward')->nullable();
            $table->string('area')->nullable();
            $table->string('day')->nullable();
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->enum('status', ['Active', 'Inactive'])->default('Active');
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('quick_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('service_name');
            $table->string('icon')->nullable();
            $table->text('description')->nullable();
            $table->string('url')->nullable();
            $table->integer('display_order')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('downloads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->enum('category', ['Form', 'Document', 'Notice', 'Report'])->default('Document');
            $table->string('file_path')->nullable();
            $table->text('description')->nullable();
            $table->boolean('published')->default(true);
            $table->timestamps();
        });

        Schema::create('payment_providers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('provider');
            $table->boolean('enabled')->default(false);
            $table->string('merchant_code')->nullable();
            $table->string('public_key')->nullable();
            $table->string('logo_path')->nullable();
            $table->integer('display_order')->default(0);
            $table->json('settings')->nullable();
            $table->timestamps();
            $table->unique(['organization_id', 'provider']);
        });

        Schema::create('contact_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->json('contact_numbers')->nullable();
            $table->json('emergency_numbers')->nullable();
            $table->json('emails')->nullable();
            $table->json('office_locations')->nullable();
            $table->string('support_desk')->nullable();
            $table->text('google_map')->nullable();
            $table->string('customer_service_hours')->nullable();
            $table->timestamps();
        });

        Schema::create('footer_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->text('footer_description')->nullable();
            $table->json('quick_links')->nullable();
            $table->json('useful_links')->nullable();
            $table->json('social_links')->nullable();
            $table->string('copyright_text')->nullable();
            $table->string('developer_credit')->nullable();
            $table->timestamps();
        });

        Schema::create('seo_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('site_title')->nullable();
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->text('meta_keywords')->nullable();
            $table->string('open_graph_image')->nullable();
            $table->string('google_analytics_id')->nullable();
            $table->string('google_tag_manager')->nullable();
            $table->timestamps();
        });

        $orgId = DB::table('organizations')->insertGetId([
            'name' => 'Soveryx Tech Pvt. Ltd.',
            'short_name' => 'SWMS',
            'tagline' => 'Clean Water, Healthy Life',
            'description' => 'Smart Water Management System for water supply management, billing, meter reading, revenue collection, and consumer services.',
            'address' => 'Kathmandu, Nepal',
            'phone' => '01-1234567',
            'emergency_phone' => '01-5353535',
            'email' => 'info@kwso.gov.np',
            'website' => 'www.kwso.gov.np',
            'office_hours' => '10:00 AM - 5:00 PM',
            'working_days' => json_encode(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
            'theme_color' => '#003f8c',
            'secondary_color' => '#07863d',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('homepage_settings')->insert([
            'organization_id' => $orgId,
            'hero_title' => 'Smart Water Management System (SWMS)',
            'hero_subtitle' => 'Welcome to',
            'hero_description' => 'Integrated digital platform for water supply management, billing, meter reading, revenue collection, and consumer services.',
            'primary_button_text' => 'Consumer Portal',
            'primary_button_url' => '/consumer/login',
            'secondary_button_text' => 'Pay Water Bill',
            'secondary_button_url' => '/consumer/login',
            'third_button_text' => 'Apply for New Connection',
            'third_button_url' => '/consumer/register',
            'enable_hero_section' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        foreach ([
            ['Water supply may be interrupted due to maintenance work.', 'Maintenance', 'High', '2026-06-18'],
            ['New online payment options are now available.', 'Information', 'Medium', '2026-06-15'],
            ['Regular meter reading will be conducted from June 20.', 'Notice', 'Medium', '2026-06-05'],
        ] as $notice) {
            DB::table('notices')->insert([
                'organization_id' => $orgId,
                'title' => $notice[0],
                'notice_type' => $notice[1],
                'priority' => $notice[2],
                'publish_date' => $notice[3],
                'status' => 'Published',
                'show_on_homepage' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        foreach (['Bill Inquiry', 'Online Payment', 'Complaint Registration', 'Track Complaint', 'Downloads', 'Water Schedule'] as $i => $service) {
            DB::table('quick_services')->insert([
                'organization_id' => $orgId,
                'service_name' => $service,
                'icon' => ['FileText', 'CreditCard', 'MessageCircle', 'FileCheck2', 'Download', 'CalendarDays'][$i],
                'url' => '#',
                'display_order' => $i + 1,
                'active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        foreach (['eSewa', 'Khalti', 'ConnectIPS', 'FonePay', 'Bank Transfer'] as $i => $provider) {
            DB::table('payment_providers')->insert([
                'organization_id' => $orgId,
                'provider' => $provider,
                'enabled' => $provider !== 'Bank Transfer',
                'display_order' => $i + 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        DB::table('contact_settings')->insert([
            'organization_id' => $orgId,
            'contact_numbers' => json_encode(['01-1234567']),
            'emergency_numbers' => json_encode(['01-5353535']),
            'emails' => json_encode(['info@kwso.gov.np']),
            'office_locations' => json_encode(['Kathmandu, Nepal']),
            'support_desk' => 'Customer Support Desk',
            'customer_service_hours' => '10:00 AM - 5:00 PM',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('footer_settings')->insert([
            'organization_id' => $orgId,
            'footer_description' => 'Providing clean, safe and continuous water supply services through a digital public service platform.',
            'quick_links' => json_encode(['Consumer Portal', 'Bill Payment', 'Tariff Rates', 'Service Areas']),
            'useful_links' => json_encode(['Download Forms', 'Annual Reports', 'News & Updates', 'FAQ']),
            'social_links' => json_encode(['Facebook', 'Youtube', 'Twitter']),
            'copyright_text' => '© 2026 Soveryx Tech Pvt. Ltd. All Rights Reserved.',
            'developer_credit' => 'Designed & Developed by SWMS Team',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('seo_settings')->insert([
            'organization_id' => $orgId,
            'site_title' => 'SWMS - Smart Water Management System',
            'meta_title' => 'Smart Water Management System',
            'meta_description' => 'Digital water utility management and consumer service portal.',
            'meta_keywords' => 'water, billing, consumer portal, SWMS',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('seo_settings');
        Schema::dropIfExists('footer_settings');
        Schema::dropIfExists('contact_settings');
        Schema::dropIfExists('payment_providers');
        Schema::dropIfExists('downloads');
        Schema::dropIfExists('quick_services');
        Schema::dropIfExists('water_schedules');
        Schema::dropIfExists('notices');
        Schema::dropIfExists('homepage_settings');
        Schema::dropIfExists('organization_settings');
        Schema::dropIfExists('organizations');
    }
};
