<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Report\Models\ReportHistory;
use App\Modules\Report\Models\SavedReport;
use App\Modules\Report\Models\ScheduledReport;
use Illuminate\Database\Seeder;

class ReportSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first();
        if (!$admin) {
            return;
        }

        // Report History
        $histories = [
            [
                'report_type'  => 'revenue',
                'report_label' => 'Monthly Revenue - June 2026',
                'params'       => ['month' => 6, 'year' => 2026],
                'generated_by' => $admin->id,
                'generated_at' => now()->subDays(5)->toDateTimeString(),
                'exported_at'  => now()->subDays(5)->toDateTimeString(),
                'format'       => 'pdf',
            ],
            [
                'report_type'  => 'consumption',
                'report_label' => 'Water Consumption Report - June 2026',
                'params'       => ['month' => 6, 'year' => 2026],
                'generated_by' => $admin->id,
                'generated_at' => now()->subDays(4)->toDateTimeString(),
                'exported_at'  => null,
                'format'       => null,
            ],
            [
                'report_type'  => 'billing',
                'report_label' => 'Billing Summary - June 2026',
                'params'       => ['month' => 6, 'year' => 2026, 'status' => 'all'],
                'generated_by' => $admin->id,
                'generated_at' => now()->subDays(3)->toDateTimeString(),
                'exported_at'  => now()->subDays(3)->toDateTimeString(),
                'format'       => 'excel',
            ],
            [
                'report_type'  => 'collection',
                'report_label' => 'Collection Efficiency Report - Q2 2026',
                'params'       => ['quarter' => 2, 'year' => 2026],
                'generated_by' => $admin->id,
                'generated_at' => now()->subDays(2)->toDateTimeString(),
                'exported_at'  => null,
                'format'       => null,
            ],
        ];

        foreach ($histories as $history) {
            ReportHistory::create($history);
        }

        // Saved Reports
        $savedReports = [
            [
                'name'        => 'Monthly Revenue Overview',
                'report_type' => 'revenue',
                'category'    => 'finance',
                'params'      => ['group_by' => 'month'],
                'pinned'      => true,
                'user_id'     => $admin->id,
            ],
            [
                'name'        => 'Consumer Connection Status',
                'report_type' => 'consumer',
                'category'    => 'operations',
                'params'      => ['status' => 'active'],
                'pinned'      => false,
                'user_id'     => $admin->id,
            ],
            [
                'name'        => 'Meter Reading Compliance',
                'report_type' => 'meter_reading',
                'category'    => 'operations',
                'params'      => ['compliance' => true],
                'pinned'      => true,
                'user_id'     => $admin->id,
            ],
        ];

        foreach ($savedReports as $report) {
            SavedReport::create($report);
        }

        // Scheduled Reports
        $scheduled = [
            [
                'name'         => 'Weekly Revenue Report',
                'report_type'  => 'revenue',
                'frequency'    => 'weekly',
                'params'       => ['group_by' => 'week'],
                'recipients'   => [$admin->email, 'accountant@swms.gov.np'],
                'enabled'      => true,
                'last_sent_at' => now()->subWeek()->toDateTimeString(),
                'next_run_at'  => now()->addWeek()->toDateTimeString(),
                'user_id'      => $admin->id,
            ],
            [
                'name'         => 'Monthly Collection Report',
                'report_type'  => 'collection',
                'frequency'    => 'monthly',
                'params'       => ['group_by' => 'month'],
                'recipients'   => [$admin->email],
                'enabled'      => true,
                'last_sent_at' => now()->subMonth()->toDateTimeString(),
                'next_run_at'  => now()->addMonth()->toDateTimeString(),
                'user_id'      => $admin->id,
            ],
        ];

        foreach ($scheduled as $sched) {
            ScheduledReport::create($sched);
        }
    }
}
