<?php

namespace App\Enums;

enum BillingStatus: string
{
    case Unpaid = 'unpaid';
    case Paid = 'paid';
    case Overdue = 'overdue';
    case Partial = 'partial';
    case Cancelled = 'cancelled';
}
