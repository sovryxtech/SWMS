<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Employee\Models\Employee;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\Ward;
use Illuminate\Database\Seeder;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $bagmati = Province::where('name', 'Bagmati')->first();
        $kathmandu = District::where('name', 'Kathmandu')->first();
        $palika = Palika::where('district_id', $kathmandu?->id)->first();
        $ward = Ward::where('palika_id', $palika?->id)->first();

        $users = [
            ['email' => 'hellogoog94@gmail.com',   'code' => 'EMP-001', 'designation' => 'Administrator', 'department' => 'Administration', 'salary' => 50000, 'grade' => 'A'],
            ['email' => 'billing@swms.gov.np',     'code' => 'EMP-002', 'designation' => 'Billing Officer', 'department' => 'Finance', 'salary' => 35000, 'grade' => 'B'],
            ['email' => 'developer@gmail.com',      'code' => 'EMP-003', 'designation' => 'Meter Reader', 'department' => 'Operations', 'salary' => 28000, 'grade' => 'C'],
            ['email' => 'technician@swms.gov.np',   'code' => 'EMP-004', 'designation' => 'Technician', 'department' => 'Maintenance', 'salary' => 32000, 'grade' => 'B'],
            ['email' => 'accountant@swms.gov.np',   'code' => 'EMP-005', 'designation' => 'Accountant', 'department' => 'Finance', 'salary' => 38000, 'grade' => 'B'],
        ];

        foreach ($users as $data) {
            $user = User::where('email', $data['email'])->first();
            if (!$user) {
                continue;
            }

            Employee::updateOrCreate(
                ['employee_code' => $data['code']],
                [
                    'user_id'           => $user->id,
                    'designation'       => $data['designation'],
                    'department'        => $data['department'],
                    'joining_date'      => now()->subMonths(rand(6, 36))->toDateString(),
                    'salary'            => $data['salary'],
                    'salary_grade'      => $data['grade'],
                    'employment_status' => 'active',
                    'phone'             => $user->phone,
                    'address'           => 'Kathmandu, Nepal',
                    'province_id'       => $bagmati?->id,
                    'district_id'       => $kathmandu?->id,
                    'palika_id'         => $palika?->id,
                    'ward_no'           => $ward?->ward_number,
                    'ward_id'           => $ward?->id,
                    'ward_name'         => $ward?->name,
                    'is_active'         => true,
                ],
            );
        }
    }
}
