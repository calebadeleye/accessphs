<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Route guard: `area:billing` lets only roles that manage billing through (config/access.php). */
class EnsureArea
{
    public function handle(Request $request, Closure $next, string $area): Response
    {
        if (! $request->user()?->canManage($area)) {
            return response()->json(['message' => 'You do not have access to this area.'], 403);
        }

        return $next($request);
    }
}
