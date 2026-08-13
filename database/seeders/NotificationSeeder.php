<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use App\Models\Notification;
use Illuminate\Database\Seeder;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first();
        $reader = User::where('role', 'meter_reader')->first();
        $consumer = Consumer::first();

        $notifications = [
            [
                'user_id'     => $admin?->id,
                'consumer_id' => null,
                'type'        => 'system',
                'channel'     => 'in_app',
                'subject'     => 'Welcome to SWMS',
                'message'     => 'Welcome to Smart Water Management System. Your account has been set up successfully.',
                'is_read'     => true,
                'read_at'     => now()->subDays(30)->toDateTimeString(),
                'sent_at'     => now()->subDays(30)->toDateTimeString(),
            ],
            [
                'user_id'     => $admin?->id,
                'consumer_id' => null,
                'type'        => 'billing',
                'channel'     => 'in_app',
                'subject'     => 'Monthly billing cycle completed',
                'message'     => 'The monthly billing cycle for June 2026 has been completed. 150 bills generated.',
                'is_read'     => true,
                'read_at'     => now()->subDays(7)->toDateTimeString(),
                'sent_at'     => now()->subDays(7)->toDateTimeString(),
            ],
            [
                'user_id'     => $reader?->id,
                'consumer_id' => null,
                'type'        => 'task',
                'channel'     => 'in_app',
                'subject'     => 'New reading assignment',
                'message'     => 'You have been assigned 25 new meters for reading in Baneshwor area.',
                'is_read'     => false,
                'read_at'     => null,
                'sent_at'     => now()->subDays(2)->toDateTimeString(),
            ],
            [
                'user_id'     => null,
                'consumer_id' => $consumer?->id,
                'type'        => 'bill',
                'channel'     => 'in_app',
                'subject'     => 'New bill generated',
                'message'     => 'Your water bill for June 2026 has been generated. Amount: NPR 1,250. Due date: July 15, 2026.',
                'is_read'     => false,
                'read_at'     => null,
                'sent_at'     => now()->subDays(5)->toDateTimeString(),
            ],
            [
                'user_id'     => null,
                'consumer_id' => $consumer?->id,
                'type'        => 'payment',
                'channel'     => 'in_app',
                'subject'     => 'Payment received',
                'message'     => 'Your payment of NPR 1,250 has been received. Receipt number: RCP-000001.',
                'is_read'     => true,
                'read_at'     => now()->subDays(3)->toDateTimeString(),
                'sent_at'     => now()->subDays(4)->toDateTimeString(),
            ],
            [
                'user_id'     => $admin?->id,
                'consumer_id' => null,
                'type'        => 'alert',
                'channel'     => 'in_app',
                'subject'     => 'Low stock alert',
                'message'     => 'Inventory item "Gate Valve 100mm" is below minimum quantity. Current stock: 8 units.',
                'is_read'     => false,
                'read_at'     => null,
                'sent_at'     => now()->subDay()->toDateTimeString(),
            ],
            [
                'user_id'     => $admin?->id,
                'consumer_id' => null,
                'type'        => 'complaint',
                'channel'     => 'in_app',
                'subject'     => 'New critical complaint',
                'message'     => 'A new critical complaint has been registered: "Burst pipe on main road" in Baneshwor area.',
                'is_read'     => false,
                'read_at'     => null,
                'sent_at'     => now()->toDateTimeString(),
            ],
        ];

        foreach ($notifications as $data) {
            Notification::create($data);
        }
    }
}
