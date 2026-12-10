<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

/** Records who did what in the back office. Never store secrets or full personal records in context. */
class Audit
{
    public static function log(string $action, ?Model $subject = null, array $context = []): void
    {
        AuditLog::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'subject_type' => $subject ? class_basename($subject) : null,
            'subject_id' => $subject?->getKey(),
            'context' => $context ?: null,
            'ip' => request()?->ip(),
        ]);
    }
}
