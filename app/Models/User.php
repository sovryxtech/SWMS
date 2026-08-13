<?php

namespace App\Models;

use App\Traits\TenantScope;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, TenantScope;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'password',
        'role',
        'is_active',
        'profile_photo_path',
        'two_factor_enabled',
        'two_factor_secret',
        'two_factor_confirmed_at',
        'organization_id',
    ];

    protected $appends = ['profile_photo'];

    protected $hidden = [
        'password',
        'remember_token',
        'email',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'two_factor_enabled' => 'boolean',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByRole($query, $role)
    {
        return $query->where('role', $role);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isMeterReader(): bool
    {
        return $this->role === 'meter_reader';
    }

    public function isTechnician(): bool
    {
        return $this->role === 'technician';
    }

    public function isBillingStaff(): bool
    {
        return $this->role === 'billing_staff';
    }

    public function isAccountant(): bool
    {
        return $this->role === 'accountant';
    }

    public function employee()
    {
        return $this->hasOne(\App\Modules\Employee\Models\Employee::class);
    }

    public function employeeDocuments()
    {
        return $this->hasMany(\App\Modules\Employee\Models\EmployeeDocument::class, 'user_id');
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(\App\Modules\Platform\Models\Organization::class);
    }

    public function getProfilePhotoAttribute(): ?string
    {
        return $this->profile_photo_path
            ? asset('storage/' . $this->profile_photo_path)
            : null;
    }
}
