<?php

namespace App\Modules\GIS\Models;

use Illuminate\Database\Eloquent\Model;

class GISLocation extends Model
{
    protected $fillable = [
        'locatable_id', 'locatable_type', 'type',
        'latitude', 'longitude', 'properties',
    ];

    protected function casts(): array
    {
        return [
            'properties' => 'json',
        ];
    }

    public function locatable()
    {
        return $this->morphTo();
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    public function scopeInBounds($query, $southWest, $northEast)
    {
        return $query->whereBetween('latitude', [$southWest['lat'], $northEast['lat']])
            ->whereBetween('longitude', [$southWest['lng'], $northEast['lng']]);
    }
}
