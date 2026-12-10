<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks the back office for accounts whose role requires two-factor sign-in until they set it up.
 * Routes for signing out, reading the profile and setting up two-factor sit outside this middleware.
 */
class EnsureTwoFactor
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->mustSetUpTwoFactor()) {
            return response()->json([
                'message' => 'Turn on two-factor sign-in to continue.',
                'code' => 'two_factor_setup_required',
            ], 403);
        }

        return $next($request);
    }
}
