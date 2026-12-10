<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Career extends Model
{
    use StoresUtc;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['requirements' => 'array', 'closes_at' => 'datetime'];
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    /** Open, not past its closing date, and under its application cap. */
    public function isAcceptingApplications(): bool
    {
        if ($this->status !== 'OPEN') {
            return false;
        }
        if ($this->closes_at && $this->closes_at->isPast()) {
            return false;
        }

        return ! $this->max_applications || $this->applications()->count() < $this->max_applications;
    }
}
