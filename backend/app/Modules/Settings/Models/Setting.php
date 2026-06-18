<?php

namespace App\Modules\Settings\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $table = 'settings';

    protected $fillable = [
        'key',
        'group',
        'value',
        'description',
    ];

    protected $casts = [
        'value' => 'array',
    ];
}
