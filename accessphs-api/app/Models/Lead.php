<?php

namespace App\Models;

use App\Models\Concerns\StoresUtc;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Lead extends Model
{
    use HasUlids, StoresUtc;

    /** Allowed pipeline moves: status => statuses it may move to. */
    public const TRANSITIONS = [
        'new' => ['contacted', 'closed'],
        'contacted' => ['qualified', 'closed'],
        'qualified' => ['adopted', 'closed'],
        'adopted' => [],
        'closed' => ['contacted'],
    ];

    protected $guarded = [];

    protected function casts(): array
    {
        return ['consent_at' => 'datetime', 'status_changed_at' => 'datetime'];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function canMoveTo(string $status): bool
    {
        return in_array($status, self::TRANSITIONS[$this->status] ?? [], true);
    }
}
