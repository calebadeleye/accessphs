<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Application extends Model
{
    use HasUlids, StoresUtc;

    public const STAGES = ['applied', 'screening', 'interview', 'offer', 'hired'];

    protected $guarded = [];

    protected $hidden = ['cv_path'];

    protected function casts(): array
    {
        return ['interview_at' => 'datetime', 'consent_at' => 'datetime'];
    }

    public function career(): BelongsTo
    {
        return $this->belongsTo(Career::class);
    }
}
