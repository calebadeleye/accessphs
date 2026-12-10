<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Suspended or not-yet-activated staff lose access immediately, even with a valid token. */
class EnsureActiveUser
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user || ! $user->isActive()) {
            $user?->currentAccessToken()?->delete();

            return response()->json(['message' => 'Your account is not active.'], 401);
        }

        return $next($request);
    }
}
