<?php

namespace Database\Seeders;

use App\Models\User;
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
                'email' => 'itstudentsital@gmail.com',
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
    }
}
