<?php

namespace App\Policies;

use App\Models\User;
use App\Modules\Consumer\Models\Consumer;

class ConsumerPolicy
{
    public function generateBill(User $user, Consumer $consumer): bool
    {
        return (new BillPolicy())->canViewConsumer($user, $consumer->id);
    }
}