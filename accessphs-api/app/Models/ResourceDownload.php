<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ResourceDownload extends Model
{
    use StoresUtc;

    protected $guarded = [];

    public function resource(): BelongsTo
    {
        return $this->belongsTo(Resource::class);
    }
}
