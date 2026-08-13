<?php

namespace App\Modules\Employee\Models;

use App\Modules\Location\Models\Province;
use App\Modules\Location\Models\District;
use App\Modules\Location\Models\Palika;
use App\Traits\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use SoftDeletes, TenantScope;

    protected $fillable = [
        'employee_code', 'user_id', 'designation', 'department',
        'joining_date', 'salary', 'salary_grade', 'phone', 'address', 'is_active',
        'province_id', 'district_id', 'palika_id', 'ward_no', 'ward_id', 'ward_name', 'work_ward_no',
        'employment_status', 'attendance_record', 'remarks',
        'organization_id',
    ];

    protected function casts(): array
    {
        return [
            'joining_date' => 'date',
            'is_active' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function palika(): BelongsTo
    {
        return $this->belongsTo(Palika::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function scopeByDepartment($query, $department)
    {
        return $query->where('department', $department);
    }
}
