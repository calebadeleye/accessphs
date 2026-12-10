<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;

/** One row of a small CMS-managed list (stats, how-it-works, values, pillars, leadership, milestones). */
class CollectionItem extends Model
{
    use StoresUtc;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['fields' => 'array', 'published' => 'boolean'];
    }

    public function scopeOf($query, string $collection)
    {
        return $query->where('collection', $collection)->orderBy('sort')->orderBy('id');
    }

    /** Public shape: the stored fields plus a string id, as the website expects. */
    public function toPublic(): array
    {
        return ['id' => (string) $this->id, ...$this->fields];
    }
}
