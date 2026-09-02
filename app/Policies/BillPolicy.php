<?php

namespace App\Policies;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;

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
        $consumer = Consumer::find($consumerId);

        return $consumer !== null && (new ConsumerPolicy())->canView($user, $consumer);
    }
}