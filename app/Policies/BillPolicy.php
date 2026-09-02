<?php

namespace App\Policies;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;

class BillPolicy
{
    public function view(User $user, Bill $bill): bool
    {
        return $this->canViewConsumer($user, $bill->consumer_id);
    }

    public function delete(User $user, Bill $bill): bool
    {
        return in_array($user->role, ['super_admin', 'admin'], true);
    }

    public function canViewConsumer(User $user, int $consumerId): bool
    {
        if (in_array($user->role, ['super_admin', 'admin', 'billing_staff', 'accountant', 'technician'], true)) {
            return true;
        }

        if ($user->role === 'citizen') {
            return Consumer::where('email', $user->email)->whereKey($consumerId)->exists();
        }

        return $user->role === 'meter_reader'
            && MeterReading::where('reader_id', $user->id)
                ->where('consumer_id', $consumerId)
                ->exists();
    }
}