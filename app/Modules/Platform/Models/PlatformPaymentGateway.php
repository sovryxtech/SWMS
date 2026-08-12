<?php

namespace App\Modules\Platform\Models;

use Illuminate\Database\Eloquent\Model;

class PlatformPaymentGateway extends Model
{
    protected $table = 'platform_payment_gateways';

    protected $fillable = [
        'name', 'code', 'provider', 'merchant_id', 'merchant_code',
        'api_key', 'secret_key', 'webhook_url', 'callback_url',
        'success_url', 'failure_url', 'environment', 'is_enabled',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
    ];
}
