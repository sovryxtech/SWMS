<?php

namespace App\Modules\Report\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class SavedReport extends Model
{
    protected $table = 'saved_reports';

    protected $fillable = [
        'name',
        'report_type',
        'category',
        'params',
        'pinned',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'params' => 'array',
            'pinned' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
