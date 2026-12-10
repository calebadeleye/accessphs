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

    /**
     * Reads an invoice number the way people type it: any case, with or without "INV", dashes or
     * spaces, leading zeros or the year. Returns exact references to try, or a LIKE pattern when the
     * year was left out. The random 4-character ending is always required, so numbers can't be guessed.
     *
     * @return array{exact: string[], like: ?string}
     */
    public static function parseInvoice(string $input): array
    {
        $s = strtoupper(trim($input));
        $s = preg_replace('/^INV/', '', preg_replace('/[^A-Z0-9]+/', ' ', $s));
        $s = trim($s);
        if (! preg_match('/^(?:(\d{4})\s*)?(\d{1,4})\s*([2-9A-HJ-NP-Z]{4})$/', $s, $m) && ! preg_match('/^(?:(\d{4}))?(\d{1,4})([2-9A-HJ-NP-Z]{4})$/', str_replace(' ', '', $s), $m)) {
            return ['exact' => [], 'like' => null];
        }
        [, $year, $number, $suffix] = $m;
        $number = str_pad($number, 4, '0', STR_PAD_LEFT);

        return $year !== ''
            ? ['exact' => ["INV-{$year}-{$number}-{$suffix}"], 'like' => null]
            : ['exact' => [], 'like' => "INV-____-{$number}-{$suffix}"];
    }
}
