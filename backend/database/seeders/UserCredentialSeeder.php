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
                'name' => 'Admin User',
                'email' => 'hellogoog94@gmail.com',
                'phone' => '9800000000',
                'password' => 'password',
                'role' => 'super_admin',
            ],
            [
                'name' => 'Meter Reader',
                'email' => 'sitalmahato00@gmail.com',
                'phone' => '9800000002',
                'password' => 'password',
                'role' => 'meter_reader',
            ],
            [
                'name' => 'Consumer User',
                'email' => 'consumer@swms.com',
                'phone' => '9851234567',
                'password' => 'password',
                'role' => 'citizen',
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

        // Ensure the demo citizen account has a matching consumer profile
        // so the citizen portal dashboard and connection endpoints resolve correctly.
        $adminUser = User::where('role', 'super_admin')->first();

        Consumer::updateOrCreate(
            ['email' => 'consumer@swms.com'],
            [
                'name'              => 'Consumer User',
                'phone'             => '9851234567',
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
