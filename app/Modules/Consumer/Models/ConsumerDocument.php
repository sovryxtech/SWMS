<?php

namespace App\Modules\Consumer\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConsumerDocument extends Model
{
    protected $fillable = [
        'consumer_id', 'document_type', 'file_path', 'original_name',
    ];

    protected $appends = ['url'];

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function getUrlAttribute(): string
    {
        return '/storage/' . $this->file_path;
    }
}
