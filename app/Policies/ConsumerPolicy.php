<?php

namespace App\Policies;

use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use App\Modules\MeterReading\Models\MeterReading;

class ConsumerPolicy
{
    public function view(User $user, Consumer $consumer): bool
    {
        return $this->canView($user, $consumer);
    }

    public function viewAny(User $user): bool
    {
        return $this->isStaff($user) || in_array($user->role, ['citizen', 'meter_reader'], true);
    }

    public function update(User $user, Consumer $consumer): bool
    {
        return $this->isAdministrator($user);
    }

    public function verify(User $user, Consumer $consumer): bool
    {
        return $this->isAdministrator($user);
    }

    public function reject(User $user, Consumer $consumer): bool
    {
        return $this->isAdministrator($user);
    }

    public function delete(User $user, Consumer $consumer): bool
    {
        return $this->isAdministrator($user);
    }

    public function generateBill(User $user, Consumer $consumer): bool
    {
        return $this->canView($user, $consumer);
    }

    public function canView(User $user, Consumer $consumer): bool
    {
        if ($this->isStaff($user)) {
            return true;
        }

        if ($user->role === 'citizen') {
            return $consumer->email === $user->email;
        }

        return $user->role === 'meter_reader'
            && MeterReading::where('reader_id', $user->id)
                ->where('consumer_id', $consumer->id)
                ->exists();
    }

    private function isStaff(User $user): bool
    {
        return in_array($user->role, [
            'super_admin', 'admin', 'billing_staff', 'accountant', 'technician',
        ], true);
    }

    private function isAdministrator(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin'], true);
    }
}