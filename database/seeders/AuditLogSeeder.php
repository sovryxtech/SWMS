<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Seeder;

class AuditLogSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first();
        $reader = User::where('role', 'meter_reader')->first();

        $logs = [
            [
                'user_id'     => $admin?->id,
                'module'      => 'platform',
                'action'      => 'create',
                'record_type' => 'Organization',
                'record_id'   => '1',
                'old_value'   => null,
                'new_value'   => '{"name": "Soveryx Tech Pvt. Ltd. / SWMS"}',
                'ip_address'  => '127.0.0.1',
            ],
            [
                'user_id'     => $admin?->id,
                'module'      => 'billing',
                'action'      => 'generate',
                'record_type' => 'Bill',
                'record_id'   => null,
                'old_value'   => null,
                'new_value'   => '{"count": 150, "period": "2026-06"}',
                'ip_address'  => '127.0.0.1',
            ],
            [
                'user_id'     => $reader?->id,
                'module'      => 'meter_reading',
                'action'      => 'create',
                'record_type' => 'MeterReading',
                'record_id'   => null,
                'old_value'   => null,
                'new_value'   => '{"meter_number": "MTR-00001", "consumption": 12.5}',
                'ip_address'  => '192.168.1.100',
            ],
            [
                'user_id'     => $admin?->id,
                'module'      => 'settings',
                'action'      => 'update',
                'record_type' => 'Setting',
                'record_id'   => '1',
                'old_value'   => '{"value": "SWMS"}',
                'new_value'   => '{"value": "SWMS Pro"}',
                'ip_address'  => '127.0.0.1',
            ],
            [
                'user_id'     => $admin?->id,
                'module'      => 'consumer',
                'action'      => 'create',
                'record_type' => 'Consumer',
                'record_id'   => null,
                'old_value'   => null,
                'new_value'   => '{"consumer_code": "CON-00001", "name": "Ram Bahadur Thapa"}',
                'ip_address'  => '127.0.0.1',
            ],
            [
                'user_id'     => $admin?->id,
                'module'      => 'auth',
                'action'      => 'login',
                'record_type' => 'User',
                'record_id'   => '1',
                'old_value'   => null,
                'new_value'   => '{"email": "sitalmahato077@gmail.com"}',
                'ip_address'  => '127.0.0.1',
            ],
            [
                'user_id'     => $reader?->id,
                'module'      => 'auth',
                'action'      => 'login',
                'record_type' => 'User',
                'record_id'   => '4',
                'old_value'   => null,
                'new_value'   => '{"email": "developer@gmail.com"}',
                'ip_address'  => '192.168.1.100',
            ],
            [
                'user_id'     => $admin?->id,
                'module'      => 'inventory',
                'action'      => 'stock_out',
                'record_type' => 'InventoryTransaction',
                'record_id'   => null,
                'old_value'   => null,
                'new_value'   => '{"item": "HDPE Pipe 110mm", "quantity": -10}',
                'ip_address'  => '127.0.0.1',
            ],
        ];

        foreach ($logs as $log) {
            AuditLog::create($log);
        }
    }
}
