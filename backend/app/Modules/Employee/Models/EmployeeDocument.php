<?php

namespace App\Modules\Employee\Models;

use Illuminate\Database\Eloquent\Model;

class EmployeeDocument extends Model
{
    protected $fillable = [
        'user_id', 'document_type', 'file_path', 'original_name',
    ];

    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }
}
