<?php

namespace App\Models\Concerns;

use DateTimeInterface;

/**
 * Eloquent formats a datetime for the database without converting its offset, so
 * "12:00+01:00" would be saved as 12:00 UTC. This converts instants (datetime casts and
 * timestamps) to the app timezone first. Date-only casts keep their calendar date.
 */
trait StoresUtc
{
    public function setAttribute($key, $value)
    {
        if (($value instanceof DateTimeInterface || (is_string($value) && $value !== '')) && $this->storesInstant($key)) {
            $value = $this->asDateTime($value)->setTimezone(config('app.timezone'));
        }

        return parent::setAttribute($key, $value);
    }

    private function storesInstant(string $key): bool
    {
        return $this->hasCast($key, ['datetime', 'immutable_datetime', 'custom_datetime', 'immutable_custom_datetime'])
            || in_array($key, $this->getDates(), true);
    }
}
