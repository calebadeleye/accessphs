<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        // The website calls the API from its own server, so it forwards the visitor's IP in
        // X-Visitor-IP with a shared secret; otherwise every visitor would share one limit.
        $visitor = function (Request $request): string {
            $secret = config('accessphs.revalidate_secret');
            if ($secret && hash_equals($secret, (string) $request->header('X-Site-Key')) && $request->header('X-Visitor-IP')) {
                return 'v:'.$request->header('X-Visitor-IP');
            }

            return 'ip:'.$request->ip();
        };

        RateLimiter::for('content', fn (Request $r) => Limit::perMinute(600)->by($r->ip()));
        RateLimiter::for('forms', fn (Request $r) => [Limit::perMinute(6)->by($visitor($r)), Limit::perDay(60)->by($visitor($r))]);
        RateLimiter::for('payments', fn (Request $r) => Limit::perMinute(15)->by($visitor($r)));
        RateLimiter::for('login', fn (Request $r) => [
            Limit::perMinute(5)->by(strtolower((string) $r->input('email')).'|'.$r->ip()),
            Limit::perMinute(20)->by($r->ip()),
        ]);
        // The challenge carries no email; each challenge also allows only 5 wrong codes (TwoFactorController).
        RateLimiter::for('campaign-mail', fn () => Limit::perMinute(max(1, (int) config('accessphs.campaigns.per_minute'))));
        RateLimiter::for('two-factor', fn (Request $r) => Limit::perMinute(10)->by($r->ip()));
        RateLimiter::for('admin', fn (Request $r) => Limit::perMinute(240)->by($r->user()?->id ?: $r->ip()));
    }
}
