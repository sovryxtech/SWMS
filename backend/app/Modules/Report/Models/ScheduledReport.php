<?php

namespace App\Modules\Report\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class ScheduledReport extends Model
{
    protected $table = 'scheduled_reports';

    protected $fillable = [
        'name',
        'report_type',
        'frequency',
        'params',
        'recipients',
        'enabled',
        'last_sent_at',
        'next_run_at',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'params' => 'array',
            'recipients' => 'array',
            'enabled' => 'boolean',
            'last_sent_at' => 'datetime',
            'next_run_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
