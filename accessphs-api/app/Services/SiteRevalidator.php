<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Tells the Next.js website to refresh cached content after a CMS change, so edits show
 * within seconds instead of waiting for the cache to expire. Best effort: failures are logged.
 */
class SiteRevalidator
{
    private static array $pending = [];

    /** Queue tags; they are sent once, after the response. */
    public static function tags(string ...$tags): void
    {
        if (! config('accessphs.revalidate_secret')) {
            return;
        }
        if (! self::$pending) {
            app()->terminating(fn () => self::flush());
        }
        self::$pending = array_values(array_unique([...self::$pending, ...$tags]));
    }

    public static function flush(): void
    {
        $tags = self::$pending;
        self::$pending = [];
        if (! $tags) {
            return;
        }
        try {
            Http::timeout(5)
                ->withToken(config('accessphs.revalidate_secret'))
                ->post(config('accessphs.site_url').'/api/revalidate', ['tags' => $tags])
                ->throw();
        } catch (\Throwable $e) {
            Log::warning('Website revalidation failed', ['tags' => $tags, 'error' => $e->getMessage()]);
        }
    }
}
