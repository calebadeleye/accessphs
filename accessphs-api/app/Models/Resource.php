<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Resource extends Model
{
    use StoresUtc;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['published' => 'boolean'];
    }

    public function downloadRequests(): HasMany
    {
        return $this->hasMany(ResourceDownload::class);
    }
}
