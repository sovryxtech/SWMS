<?php

namespace App\Modules\Report\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class ReportHistory extends Model
{
    protected $table = 'report_history';

    protected $fillable = [
        'report_type',
        'report_label',
        'params',
        'generated_by',
        'generated_at',
        'exported_at',
        'format',
    ];

    protected function casts(): array
    {
        return [
            'params' => 'array',
            'generated_at' => 'datetime',
            'exported_at' => 'datetime',
        ];
    }

    public function generator()
    {
        return $this->belongsTo(User::class, 'generated_by');
    }
}
