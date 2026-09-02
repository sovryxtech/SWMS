<?php

namespace App\Modules\Consumer\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConsumerDocument extends Model
{
    protected $fillable = [
        'consumer_id', 'document_type', 'file_path', 'original_name',
    ];

    public function consumer(): BelongsTo
    {
        return $this->belongsTo(Consumer::class);
    }

    public function getUrlAttribute(): string
    {
        return route('consumers.documents.download', [
            'consumer' => $this->consumer_id,
            'document' => $this->id,
        ]);
    }
}
