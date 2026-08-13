<?php

namespace App\Modules\Platform\Models;

use Illuminate\Database\Eloquent\Model;

class LandingPageSection extends Model
{
    protected $fillable = [
        'section_key',
        'title',
        'subtitle',
        'content',
        'is_enabled',
        'display_order',
    ];

    protected $casts = [
        'content'      => 'array',
        'is_enabled'   => 'boolean',
        'display_order'=> 'integer',
    ];

    public function scopeEnabled($query)
    {
        return $query->where('is_enabled', true);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('display_order')->orderBy('id');
    }
}
