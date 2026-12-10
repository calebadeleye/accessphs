<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use HasUlids, StoresUtc;

    protected $guarded = [];

    protected $hidden = ['raw'];

    protected function casts(): array
    {
        return ['raw' => 'array', 'paid_at' => 'datetime', 'verified_at' => 'datetime', 'amount_minor' => 'integer'];
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
