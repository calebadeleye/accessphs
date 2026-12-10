<?php

namespace App\Support;

use App\Models\Invoice;
use Illuminate\Database\Eloquent\Model;

/** Short human-readable references, e.g. ENQ-7K2Q9F, quoted to visitors in emails and on screen. */
class Reference
{
    /** @param class-string<Model> $model */
    public static function make(string $prefix, string $model, string $column = 'reference'): string
    {
        do {
            // No 0/O/1/I so references read back clearly over the phone.
            $code = $prefix.'-'.collect(range(1, 6))->map(fn () => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[random_int(0, 31)])->join('');
        } while ($model::where($column, $code)->exists());

        return $code;
    }

    public static function invoice(): string
    {
        $year = now()->year;
        $last = Invoice::where('reference', 'like', "INV-{$year}-%")->orderByDesc('reference')->value('reference');
        $next = $last ? ((int) explode('-', $last)[2]) + 1 : 1;

        // Sequential for accounting, plus a random suffix so invoice numbers can't be guessed on the
        // public "Make a payment" page (lookup by number alone is allowed for emailed pay links).
        $suffix = collect(range(1, 4))->map(fn () => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[random_int(0, 31)])->join('');

        return sprintf('INV-%d-%04d-%s', $year, $next, $suffix);
    }
}
