<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserCredentialSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name'     => 'Super Admin',
                'email'    => 'sitalmahato077@gmail.com',
                'phone'    => '9800000000',
                'password' => 'password',
                'role'     => 'super_admin',
            ],
            [
                'name'     => 'Admin User',
                'email'    => 'hellogoog94@gmail.com',
                'phone'    => '9800000001',
                'password' => 'password',
                'role'     => 'admin',
            ],
            [
                'name'     => 'Billing Staff',
                'email'    => 'billing@swms.gov.np',
                'phone'    => '9800000002',
                'password' => 'password',
                'role'     => 'billing_staff',
            ],
            [
                'name'     => 'Meter Reader',
                'email'    => 'developer@gmail.com',
                'phone'    => '9800000003',
                'password' => 'password',
                'role'     => 'meter_reader',
            ],
            [
                'name'     => 'Technician',
                'email'    => 'technician@swms.gov.np',
                'phone'    => '9800000004',
                'password' => 'password',
                'role'     => 'technician',
            ],
            [
                'name'     => 'Accountant',
                'email'    => 'accountant@swms.gov.np',
                'phone'    => '9800000005',
                'password' => 'password',
                'role'     => 'accountant',
            ],
            [
                'name'     => 'Consumer User',
                'email'    => 'anita.bhandari@gmail.com',
                'phone'    => '9841000009',
                'password' => 'password',
                'role'     => 'citizen',
            ],
            // Additional citizen test accounts
            [
                'name'     => 'Ram Bahadur Thapa',
                'email'    => 'ram.thapa@gmail.com',
                'phone'    => '9841000001',
                'password' => 'password',
                'role'     => 'citizen',
            ],
            [
                'name'     => 'Sita Devi Sharma',
                'email'    => 'sita.sharma@gmail.com',
                'phone'    => '9841000002',
                'password' => 'password',
                'role'     => 'citizen',
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'phone' => $user['phone'],
                    'password' => Hash::make($user['password']),
                    'role' => $user['role'],
                    'is_active' => true,
                ],
            );
        }

        $adminUser = User::where('role', 'super_admin')->first();

        // Consumer profile for consumer@swms.gov.np
        Consumer::updateOrCreate(
            ['email' => 'consumer@swms.gov.np'],
            [
                'name'              => 'Consumer User',
                'phone'             => '9800000003',
                'address'           => 'Demo Address, Ward 5',
                'ward_number'       => '5',
                'municipality'      => 'Demo Municipality',
                'district'          => 'Demo District',
                'province'          => 'Province 3',
                'connection_type'   => 'domestic',
                'connection_status' => 'active',
                'connection_date'   => now()->subYear()->toDateString(),
                'created_by'        => $adminUser?->id ?? 1,
            ],
        );
    }
}
