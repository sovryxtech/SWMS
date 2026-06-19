<?php

namespace App\Modules\Location\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ward extends Model
{
    protected $fillable = ['palika_id', 'ward_number', 'name'];

    public function palika(): BelongsTo
    {
        return $this->belongsTo(Palika::class);
    }
}
