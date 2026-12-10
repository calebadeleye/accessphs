<?php

namespace App\Http\Controllers\Admin;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Admin list responses: `{ data, meta: { page, perPage, total, lastPage } }`. */
trait Paginates
{
    protected function paged(Builder $query, Request $request, ?callable $map = null): JsonResponse
    {
        $per = min(100, max(1, (int) $request->query('perPage', 25)));
        $page = $query->paginate($per)->withQueryString();
        $items = $map ? collect($page->items())->map($map) : $page->items();

        return response()->json([
            'data' => $items,
            'meta' => ['page' => $page->currentPage(), 'perPage' => $page->perPage(), 'total' => $page->total(), 'lastPage' => $page->lastPage()],
        ]);
    }

    /** Case-insensitive search across columns: ?q=... */
    protected function search(Builder $query, Request $request, array $columns): Builder
    {
        if ($q = trim((string) $request->query('q'))) {
            $query->where(function ($w) use ($q, $columns) {
                foreach ($columns as $c) {
                    $w->orWhere($c, 'like', '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%');
                }
            });
        }

        return $query;
    }
}
