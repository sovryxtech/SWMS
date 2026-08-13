<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Platform\Models\Announcement;
use Illuminate\Database\Seeder;

class AnnouncementSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first();

        $announcements = [
            [
                'title'        => 'System Maintenance Notice',
                'body'         => 'The SWMS platform will undergo scheduled maintenance on Saturday, August 20, 2026 from 2:00 AM to 6:00 AM NPT. During this time, the system will be temporarily unavailable. We apologize for any inconvenience.',
                'audience'     => 'all',
                'priority'     => 'important',
                'is_published' => true,
                'published_at' => now()->subDays(3)->toDateTimeString(),
                'created_by'   => $admin?->id,
            ],
            [
                'title'        => 'New Tariff Rates Effective August 1',
                'body'         => 'Updated water tariff rates have been approved and are effective from August 1, 2026. Domestic rates remain unchanged. Commercial and industrial rates have been adjusted by 5%. Please review the updated tariff schedule.',
                'audience'     => 'tenant_staff',
                'priority'     => 'important',
                'is_published' => true,
                'published_at' => now()->subDays(10)->toDateTimeString(),
                'created_by'   => $admin?->id,
            ],
            [
                'title'        => 'Welcome to SWMS',
                'body'         => 'Welcome to the Smart Water Management System. This platform helps manage water distribution, billing, and consumer services efficiently. Please check your assigned tasks and familiarize yourself with the system.',
                'audience'     => 'tenant_staff',
                'priority'     => 'normal',
                'is_published' => true,
                'published_at' => now()->subDays(30)->toDateTimeString(),
                'created_by'   => $admin?->id,
            ],
            [
                'title'        => 'Water Conservation Tips',
                'body'         => 'As part of our ongoing water conservation initiative, we encourage all consumers to adopt water-saving practices. Fix leaking taps promptly, use water-efficient fixtures, and avoid wasteful usage. Every drop counts!',
                'audience'     => 'consumer',
                'priority'     => 'normal',
                'is_published' => true,
                'published_at' => now()->subDays(15)->toDateTimeString(),
                'created_by'   => $admin?->id,
            ],
            [
                'title'        => 'Critical: Pipeline Repair in Baneshwor',
                'body'         => 'Emergency pipeline repair work is underway in the Baneshwor area. Water supply may be intermittent in wards 3, 4, and 5 of Kathmandu for the next 48 hours. We are working to restore full service as quickly as possible.',
                'audience'     => 'consumer',
                'priority'     => 'critical',
                'is_published' => true,
                'published_at' => now()->toDateTimeString(),
                'created_by'   => $admin?->id,
            ],
        ];

        foreach ($announcements as $data) {
            Announcement::create($data);
        }
    }
}
