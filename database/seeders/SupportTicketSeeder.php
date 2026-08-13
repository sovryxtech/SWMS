<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Support\Models\SupportTicket;
use App\Modules\Support\Models\SupportTicketMessage;
use Illuminate\Database\Seeder;

class SupportTicketSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'super_admin')->first();
        $technician = User::where('role', 'technician')->first();
        $billingStaff = User::where('role', 'billing_staff')->first();
        $citizen = User::where('role', 'citizen')->first();

        if (!$admin) {
            return;
        }

        $tickets = [
            [
                'user_id'    => $citizen?->id ?? $admin->id,
                'user_role'  => 'citizen',
                'category'   => 'billing',
                'subject'    => 'Incorrect bill amount',
                'description'=> 'My water bill shows NPR 5,000 but I only used 10 units. This seems incorrect. Please review.',
                'priority'   => 'medium',
                'status'     => 'open',
                'assigned_to'=> $billingStaff?->id,
                'assigned_at'=> now()->subDays(2)->toDateTimeString(),
            ],
            [
                'user_id'    => $technician?->id ?? $admin->id,
                'user_role'  => 'technician',
                'category'   => 'technical',
                'subject'    => 'Meter replacement needed',
                'description'=> 'Consumer CON-00005 reports meter malfunction. Digital display is blank. Needs replacement.',
                'priority'   => 'high',
                'status'     => 'in_progress',
                'assigned_to'=> $technician?->id,
                'assigned_at'=> now()->subDays(3)->toDateTimeString(),
            ],
            [
                'user_id'    => $admin->id,
                'user_role'  => 'super_admin',
                'category'   => 'system',
                'subject'    => 'Report generation timeout',
                'description'=> 'Monthly revenue report times out when generating for more than 500 consumers. Need to optimize query.',
                'priority'   => 'high',
                'status'     => 'open',
                'assigned_to'=> null,
            ],
            [
                'user_id'    => $billingStaff?->id ?? $admin->id,
                'user_role'  => 'billing_staff',
                'category'   => 'billing',
                'subject'    => 'Payment not reflecting',
                'description'=> 'Consumer CON-00012 made a payment via eSewa but it is not showing in the system. Transaction ID: TXN-ABC123.',
                'priority'   => 'critical',
                'status'     => 'resolved',
                'assigned_to'=> $admin->id,
                'assigned_at'=> now()->subDays(5)->toDateTimeString(),
                'resolved_at'=> now()->subDays(4)->toDateTimeString(),
                'resolution_notes' => 'Payment was manually verified and matched. System sync issue resolved. Consumer account updated.',
            ],
        ];

        foreach ($tickets as $index => $data) {
            $ticket = SupportTicket::create([
                'ticket_number'   => 'TKT-' . str_pad($index + 1, 5, '0', STR_PAD_LEFT),
                'user_id'         => $data['user_id'],
                'user_role'       => $data['user_role'],
                'category'        => $data['category'],
                'subject'         => $data['subject'],
                'description'     => $data['description'],
                'priority'        => $data['priority'],
                'status'          => $data['status'],
                'assigned_to'     => $data['assigned_to'] ?? null,
                'assigned_at'     => $data['assigned_at'] ?? null,
                'resolved_at'     => $data['resolved_at'] ?? null,
                'resolution_notes'=> $data['resolution_notes'] ?? null,
            ]);

            // Add ticket messages
            SupportTicketMessage::create([
                'support_ticket_id' => $ticket->id,
                'user_id'           => $data['user_id'],
                'message'           => $data['description'],
                'is_staff'          => false,
            ]);

            if ($data['status'] === 'resolved') {
                SupportTicketMessage::create([
                    'support_ticket_id' => $ticket->id,
                    'user_id'           => $admin->id,
                    'message'           => $data['resolution_notes'],
                    'is_staff'          => true,
                ]);
            }
        }
    }
}
