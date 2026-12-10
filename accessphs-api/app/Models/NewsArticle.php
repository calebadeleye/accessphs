<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;

class NewsArticle extends Model
{
    use StoresUtc;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['tags' => 'array', 'published_at' => 'datetime'];
    }

    /** Published and not scheduled for later. */
    public function scopeLive($query)
    {
        return $query->where('status', 'PUBLISHED')->where('published_at', '<=', now());
    }
}
