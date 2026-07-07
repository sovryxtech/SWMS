<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case Admin = 'admin';
    case BillingStaff = 'billing_staff';
    case MeterReader = 'meter_reader';
    case Technician = 'technician';
    case Accountant = 'accountant';
    case Citizen = 'citizen';
}
